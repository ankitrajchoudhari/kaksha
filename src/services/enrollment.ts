import { DomainError } from "@/domain/errors";
import { checkPartnerCode } from "@/domain/partners";
import { requireCapability } from "@/domain/permissions";
import { byStart } from "@/domain/schedule";
import type { Course, EnrollmentSource, Id, PartnerLink, User } from "@/domain/types";
import { checkAffordability, quotePrice } from "@/domain/wallet";
import { formatDate, formatDateTime } from "@/lib/format";
import { audit, find, nowIso, type Context } from "./context";
import { sendEmail } from "./email";
import { balanceFor, postToLedger } from "./wallet";

export const activeEnrollments = (ctx: Context, courseId: Id) =>
  ctx.db.enrollments.filter((row) => row.courseId === courseId && row.status === "active");

export const enrollmentOf = (ctx: Context, userId: Id, courseId: Id) =>
  activeEnrollments(ctx, courseId).find((row) => row.userId === userId);

export const seatsLeft = (ctx: Context, course: Course) =>
  course.maxSeats === null ? null : Math.max(0, course.maxSeats - activeEnrollments(ctx, course.id).length);

const findLink = (ctx: Context, code: string) =>
  ctx.db.partnerLinks.find((link) => link.code === code.trim().toUpperCase());

/** The price this person would pay right now, with a partner code if it is valid. */
export function getQuote(ctx: Context, input: { courseId: Id; code: string }) {
  const course = find(ctx.db.courses, input.courseId, "course");
  const check = input.code ? checkPartnerCode(findLink(ctx, input.code), course.id, ctx.now) : null;
  const quote = quotePrice(course.priceCoins, check?.ok ? check.link.discountPercent : 0);
  const balance = ctx.actor ? balanceFor(ctx, ctx.actor.id) : 0;
  return {
    ...quote,
    ...checkAffordability(balance, quote.price),
    balance,
    codeNote: check && !check.ok ? check.reason : "",
    codeApplied: check?.ok ?? false,
  };
}

/** Takes the coins and creates the enrollment together. If either fails, neither happens. */
export function enroll(ctx: Context, input: { courseId: Id; code: string; certificateName: string }) {
  const user = find(ctx.db.users, requireCapability(ctx.actor, "learn").id, "account");
  const course = find(ctx.db.courses, input.courseId, "course");
  if (!input.certificateName.trim()) throw new DomainError("invalid", "Enter the name for your certificate.");

  const check = input.code ? checkPartnerCode(findLink(ctx, input.code), course.id, ctx.now) : null;
  const partnerLink = check?.ok ? check.link : null;
  const { price } = quotePrice(course.priceCoins, partnerLink?.discountPercent ?? 0);

  user.certificateName = input.certificateName.trim();
  const enrollment = createEnrollment(ctx, {
    user,
    courseId: course.id,
    source: partnerLink ? "partner" : "paid",
    price,
    partnerLink,
  });
  if (price > 0) {
    postToLedger(ctx, { userId: user.id, type: "purchase", coins: -price, referenceId: enrollment.id, note: course.title });
  }
  if (partnerLink) recordPartnerUse(ctx, partnerLink, course);
  return { slug: course.slug, balance: balanceFor(ctx, user.id) };
}

interface NewEnrollment {
  user: User;
  courseId: Id;
  source: EnrollmentSource;
  price: number;
  partnerLink?: PartnerLink | null;
}

export function createEnrollment(ctx: Context, { user, courseId, source, price, partnerLink }: NewEnrollment) {
  const course = find(ctx.db.courses, courseId, "course");
  if (course.status !== "approved") throw new DomainError("not_open", "This course isn't open for enrolment.");
  if (enrollmentOf(ctx, user.id, courseId)) throw new DomainError("already_enrolled", "You're already enrolled in this course.");
  if (seatsLeft(ctx, course) === 0) throw new DomainError("course_full", "This course is full.");

  const enrollment = {
    id: ctx.newId("enr"),
    userId: user.id,
    courseId,
    source,
    listPriceCoins: course.priceCoins,
    coinsCharged: price,
    partnerLinkId: partnerLink?.id ?? null,
    status: "active" as const,
    createdAt: nowIso(ctx),
  };
  ctx.db.enrollments.push(enrollment);

  const sessions = ctx.db.sessions.filter((row) => row.courseId === courseId).sort(byStart);
  for (const session of sessions) {
    ctx.db.joinPasses.push({ token: ctx.newId("join"), sessionId: session.id, userId: user.id });
  }
  sendEmail(ctx, {
    to: user.email,
    template: "enrolled",
    values: {
      name: user.name,
      course: course.title,
      url: `${ctx.appUrl}/learn/${course.slug}`,
      dates: sessions.map((row) => formatDateTime(row.startsAt)).join("; "),
      whatsapp: course.whatsappGroupLink ? `WhatsApp group: ${course.whatsappGroupLink}` : "",
    },
  });
  return enrollment;
}

function recordPartnerUse(ctx: Context, link: PartnerLink, course: Course) {
  link.usesCount += 1;
  const partner = find(ctx.db.partners, link.partnerId, "partner");
  // The learner's name is left out on purpose. The partner only needs the count.
  sendEmail(ctx, {
    to: partner.email,
    template: "partner_link_used",
    values: { name: partner.name, course: course.title, date: formatDate(nowIso(ctx)), total: link.usesCount },
  });
}

export function grantComplimentary(ctx: Context, input: { emails: string[]; courseId: Id; reason: string }) {
  const admin = requireCapability(ctx.actor, "manage_partners");
  const course = find(ctx.db.courses, input.courseId, "course");
  const emails = [...new Set(input.emails.map((email) => email.trim().toLowerCase()).filter(Boolean))];
  if (emails.length === 0) throw new DomainError("invalid", "Add at least one email address.");
  const invalid = emails.find((email) => !/^\S+@\S+\.\S+$/.test(email));
  if (invalid) throw new DomainError("invalid", `${invalid} is not an email address.`);
  if (!input.reason.trim()) throw new DomainError("invalid", "Give a reason for the free place.");

  const result = { enrolled: 0, invited: 0, skipped: 0 };
  for (const email of emails) {
    const user = ctx.db.users.find((row) => row.email === email);
    const invited = ctx.db.complimentaryGrants.some((row) => row.email === email && row.courseId === course.id);
    if (invited || (user && enrollmentOf(ctx, user.id, course.id))) {
      result.skipped += 1;
      continue;
    }
    if (user) {
      createEnrollment(ctx, { user, courseId: course.id, source: "complimentary", price: 0 });
      result.enrolled += 1;
    } else {
      sendEmail(ctx, {
        to: email,
        template: "complimentary_invite",
        values: { course: course.title, url: `${ctx.appUrl}/signup?email=${encodeURIComponent(email)}` },
      });
      result.invited += 1;
    }
    ctx.db.complimentaryGrants.push({
      id: ctx.newId("grt"),
      email,
      courseId: course.id,
      reason: input.reason,
      grantedBy: admin.id,
      claimedAt: user ? nowIso(ctx) : null,
      createdAt: nowIso(ctx),
    });
    audit(ctx, "Gave free place", email, `${course.title}: ${input.reason}`);
  }
  return result;
}
