import { canMove, completenessChecklist, isComplete } from "@/domain/course-review";
import { DomainError } from "@/domain/errors";
import { generatePartnerCode } from "@/domain/partners";
import { requireCapability } from "@/domain/permissions";
import { promotionStatus } from "@/domain/promotions";
import { byStart } from "@/domain/schedule";
import { DAY, istDate, ms } from "@/domain/time";
import type { EmailTemplate, EmailTemplateId, Id, Settings } from "@/domain/types";
import { balanceOf } from "@/domain/wallet";
import { instructorNames, sessionsOf, toSummary } from "./catalog";
import { audit, find, nowIso, type Context } from "./context";
import { sendEmail } from "./email";
import { activeEnrollments } from "./enrollment";
import { bannerOf, setCourseBanner } from "./promotions";
import { openErrors } from "./system";
import { submitCourse } from "./teaching";
import { postToLedger, withPayment } from "./wallet";

export function getOverview(ctx: Context) {
  requireCapability(ctx.actor, "view_admin");
  const { db } = ctx;
  const captured = db.payments.filter((row) => row.status === "captured");
  const today = istDate(nowIso(ctx));
  const revenue = (from: string) =>
    captured.filter((row) => istDate(row.createdAt).startsWith(from)).reduce((sum, row) => sum + row.amountInr, 0);
  const sum = (rows: { coins: number }[]) => rows.reduce((total, row) => total + row.coins, 0);
  const courseById = new Map(db.courses.map((course) => [course.id, course]));

  return {
    revenueToday: revenue(today),
    revenueMonth: revenue(today.slice(0, 7)),
    coinsSold: sum(db.walletTransactions.filter((row) => row.type === "recharge")),
    coinsSpent: -sum(db.walletTransactions.filter((row) => row.type === "purchase")),
    coinsHeld: balanceOf(db.walletTransactions),
    learners: db.users.filter((user) => user.roles.includes("learner")).length,
    enrollments: db.enrollments.filter((row) => row.status === "active").length,
    openErrors: openErrors(ctx),
    newFeedback: db.feedback.filter((row) => row.mayPublish && !row.publishedAt).length,
    waiting: db.courses.filter((course) => course.status === "submitted").map((course) => ({
      ...toSummary(ctx, course),
      submittedAt: course.submittedAt,
    })),
    upcoming: db.sessions
      .filter((session) => ms(session.endsAt) > ctx.now && courseById.get(session.courseId)?.status === "approved")
      .sort(byStart)
      .slice(0, 6)
      .map((session) => ({
        id: session.id,
        title: session.title,
        startsAt: session.startsAt,
        course: courseById.get(session.courseId)?.title ?? "",
        learners: activeEnrollments(ctx, session.courseId).length,
      })),
    byCourse: getReport(ctx),
    activity: recentActivity(ctx),
  };
}

/** The last things that happened on the site, newest first. */
function recentActivity(ctx: Context) {
  const { db } = ctx;
  const name = (id: Id | null) => db.users.find((user) => user.id === id)?.name ?? "Someone";
  const title = (id: Id | null) => db.courses.find((course) => course.id === id)?.title ?? "a workshop";
  const rows = [
    ...db.users.filter((row) => row.roles.includes("learner")).map((row) => ({ id: row.id, at: row.createdAt, who: row.name, what: "created an account" })),
    ...db.enrollments.map((row) => ({ id: row.id, at: row.createdAt, who: name(row.userId), what: `joined ${title(row.courseId)} for ${row.coinsCharged} coins` })),
    ...db.payments.filter((row) => row.status !== "created").map((row) => ({ id: row.id, at: row.createdAt, who: name(row.userId), what: row.status === "captured" ? `recharged ₹${row.amountInr}` : `had a ₹${row.amountInr} recharge fail` })),
    ...db.certificates.map((row) => ({ id: row.id, at: row.issuedAt, who: row.namePrinted, what: `got a certificate for ${title(row.courseId)}` })),
    ...db.feedback.filter((row) => row.userId).map((row) => ({ id: row.id, at: row.createdAt, who: row.name, what: `gave ${row.stars} stars to ${title(row.courseId)}` })),
    ...db.referrals.filter((row) => row.rewardedAt).map((row) => ({ id: row.id, at: row.rewardedAt!, who: name(row.referrerId), what: `earned ${row.referrerCoins} coins for inviting ${name(row.friendId)}` })),
  ];
  return rows.toSorted((a, b) => b.at.localeCompare(a.at)).slice(0, 12);
}

/** One row per course: who enrolled and how, coins earned and certificates issued. */
export function getReport(ctx: Context) {
  requireCapability(ctx.actor, "view_admin");
  return ctx.db.courses
    .filter((course) => ["approved", "completed", "archived"].includes(course.status))
    .map((course) => {
      const enrollments = activeEnrollments(ctx, course.id);
      const from = (source: string) => enrollments.filter((row) => row.source === source).length;
      const past = sessionsOf(ctx, course.id).filter((session) => ms(session.endsAt) <= ctx.now);
      const ids = new Set(past.map((session) => session.id));
      const joins = ctx.db.attendance.filter((row) => ids.has(row.sessionId)).length;
      const possible = past.length * enrollments.length;
      return {
        id: course.id,
        title: course.title,
        status: course.status,
        paid: from("paid"),
        partner: from("partner"),
        complimentary: from("complimentary"),
        total: enrollments.length,
        coins: enrollments.reduce((total, row) => total + row.coinsCharged, 0),
        attendancePercent: possible ? Math.round((joins / possible) * 100) : null,
        certificates: ctx.db.certificates.filter((row) => row.courseId === course.id && row.status === "valid").length,
      };
    });
}

export function listCourses(ctx: Context) {
  requireCapability(ctx.actor, "view_admin");
  return ctx.db.courses.map((course) => {
    const banner = bannerOf(ctx, course.id);
    return {
      ...toSummary(ctx, course),
      submittedAt: course.submittedAt,
      learners: activeEnrollments(ctx, course.id).length,
      onBanner: banner !== undefined && promotionStatus(banner, ctx.now) === "live",
    };
  });
}

export function getReview(ctx: Context, input: { id: Id }) {
  requireCapability(ctx.actor, "review_courses");
  const course = find(ctx.db.courses, input.id, "course");
  const sessions = sessionsOf(ctx, course.id);
  return {
    course,
    sessions,
    summary: toSummary(ctx, course),
    instructors: instructorNames(ctx, course),
    checklist: completenessChecklist(course, sessions),
  };
}

export type Decision = "approved" | "rejected" | "changes_requested";

const DECISION_TEXT: Record<Decision, string> = {
  approved: "Approved and published",
  rejected: "Rejected",
  changes_requested: "Changes requested",
};

export async function decideCourse(ctx: Context, input: { id: Id; decision: Decision; comment: string; cpeCredits: number }) {
  requireCapability(ctx.actor, "review_courses");
  const course = find(ctx.db.courses, input.id, "course");
  if (!canMove(course.status, input.decision)) throw new DomainError("invalid", "This workshop isn't waiting for a decision.");

  if (input.decision === "approved") {
    course.cpeCredits = input.cpeCredits;
    const sessions = sessionsOf(ctx, course.id);
    if (!isComplete(completenessChecklist(course, sessions))) {
      throw new DomainError("invalid", "Some required fields are still missing.");
    }
    if (ctx.db.settings.meetLinkMode === "google_calendar") {
      for (const session of sessions) session.meetLink ||= await ctx.ports.meet.createLink(session);
    }
    course.approvedAt = nowIso(ctx);
  } else if (!input.comment.trim()) {
    throw new DomainError("invalid", "Tell the instructor why.");
  }

  course.status = input.decision;
  course.reviewComment = input.comment;
  if (input.decision === "approved") {
    for (const announcer of ctx.ports.announcers) await announcer.announce(course);
  }
  const author = find(ctx.db.users, course.createdBy, "account");
  // An admin who publishes their own workshop needs no email about it.
  if (author.id !== ctx.actor?.id) {
    sendEmail(ctx, {
      to: author.email,
      template: "course_decision",
      values: { name: author.name, course: course.title, decision: DECISION_TEXT[input.decision], comment: input.comment },
    });
  }
  audit(ctx, DECISION_TEXT[input.decision], course.title, input.comment);
}

/** An admin's shortcut from the workshop form: the same checks as sending and approving, in one step. */
export async function publishCourse(ctx: Context, input: { id: Id; onBanner: boolean }) {
  requireCapability(ctx.actor, "review_courses");
  submitCourse(ctx, { id: input.id });
  const { cpeCredits } = find(ctx.db.courses, input.id, "course");
  await decideCourse(ctx, { id: input.id, decision: "approved", comment: "", cpeCredits });
  if (input.onBanner) setCourseBanner(ctx, { courseId: input.id, on: true });
}

/** Cancelling gives every learner back exactly what they paid. */
export function cancelCourse(ctx: Context, input: { id: Id; reason: string }) {
  requireCapability(ctx.actor, "manage_money");
  if (!input.reason.trim()) throw new DomainError("invalid", "Give a reason for cancelling.");
  const course = find(ctx.db.courses, input.id, "course");
  if (course.status !== "approved") throw new DomainError("invalid", "Only a published workshop can be cancelled.");
  const enrollments = activeEnrollments(ctx, course.id);
  for (const enrollment of enrollments) {
    enrollment.status = "cancelled";
    if (enrollment.coinsCharged > 0) {
      postToLedger(ctx, {
        userId: enrollment.userId,
        type: "refund",
        coins: enrollment.coinsCharged,
        referenceId: enrollment.id,
        note: `${course.title} was cancelled`,
      });
    }
  }
  course.status = "archived";
  audit(ctx, "Cancelled workshop", course.title, input.reason);
  return { refunded: enrollments.length };
}

export function listSessions(ctx: Context) {
  requireCapability(ctx.actor, "view_admin");
  return ctx.db.sessions
    .toSorted(byStart)
    .flatMap((session) => {
      const course = find(ctx.db.courses, session.courseId, "course");
      if (course.status !== "approved") return [];
      const recording = ctx.db.recordings.find((row) => row.sessionId === session.id);
      return [{ ...session, course: course.title, ended: ms(session.endsAt) <= ctx.now, recording: recording ?? null }];
    });
}

export function setMeetLink(ctx: Context, input: { sessionId: Id; meetLink: string }) {
  requireCapability(ctx.actor, "manage_settings");
  if (!URL.canParse(input.meetLink)) throw new DomainError("invalid", "Paste the full link, starting with https://");
  const session = find(ctx.db.sessions, input.sessionId, "class");
  session.meetLink = input.meetLink;
  audit(ctx, "Changed Meet link", session.title, input.meetLink);
}

const personName = (ctx: Context, id: Id) => ctx.db.users.find((user) => user.id === id)?.name ?? "System";

export function listLedger(ctx: Context) {
  requireCapability(ctx.actor, "manage_money");
  return ctx.db.walletTransactions
    .toReversed()
    .map((row) => ({ ...row, person: personName(ctx, row.userId), by: personName(ctx, row.createdBy) }));
}

export function listPayments(ctx: Context) {
  requireCapability(ctx.actor, "manage_money");
  const { organisationName: name, organisationAddress: address, organisationContact: contact } = ctx.db.settings;
  return {
    organisation: { name, address, contact },
    payments: ctx.db.payments.toReversed().map((payment) => {
      const invoice = ctx.db.invoices.find((row) => row.paymentId === payment.id);
      return { ...payment, person: personName(ctx, payment.userId), invoice: invoice ? withPayment(ctx, invoice.id) : null };
    }),
  };
}

export function listPartners(ctx: Context) {
  requireCapability(ctx.actor, "manage_partners");
  return ctx.db.partners.map((partner) => {
    const links = ctx.db.partnerLinks
      .filter((link) => link.partnerId === partner.id)
      .map((link) => {
        const course = find(ctx.db.courses, link.courseId, "course");
        const enrollments = ctx.db.enrollments.filter((row) => row.partnerLinkId === link.id);
        return {
          ...link,
          course: course.title,
          url: `${ctx.appUrl}/courses/${course.slug}?code=${link.code}`,
          coins: enrollments.reduce((total, row) => total + row.coinsCharged, 0),
        };
      });
    return { ...partner, links };
  });
}

export function addPartner(ctx: Context, input: { name: string; email: string }) {
  requireCapability(ctx.actor, "manage_partners");
  if (!input.name.trim() || !/^\S+@\S+\.\S+$/.test(input.email)) {
    throw new DomainError("invalid", "Enter the partner's name and a valid email address.");
  }
  ctx.db.partners.push({ id: ctx.newId("ptn"), name: input.name.trim(), email: input.email.trim().toLowerCase(), createdAt: nowIso(ctx) });
  audit(ctx, "Added partner", input.name, input.email);
}

export function addPartnerLink(
  ctx: Context,
  input: { partnerId: Id; courseId: Id; discountPercent: number; validDays: number | null; maxUses: number | null },
) {
  requireCapability(ctx.actor, "manage_partners");
  const partner = find(ctx.db.partners, input.partnerId, "partner");
  const course = find(ctx.db.courses, input.courseId, "course");
  if (input.discountPercent <= 0 || input.discountPercent > 100) throw new DomainError("invalid", "The discount has to be between 1 and 100.");
  const taken = new Set(ctx.db.partnerLinks.map((link) => link.code));
  let code = generatePartnerCode();
  while (taken.has(code)) code = generatePartnerCode();
  ctx.db.partnerLinks.push({
    id: ctx.newId("lnk"),
    partnerId: partner.id,
    courseId: course.id,
    code,
    discountPercent: input.discountPercent,
    expiresAt: input.validDays ? new Date(ctx.now + input.validDays * DAY).toISOString() : null,
    maxUses: input.maxUses,
    usesCount: 0,
    active: true,
    createdAt: nowIso(ctx),
  });
  audit(ctx, "Generated partner link", partner.name, `${course.title}, ${code}`);
  return { code };
}

export function setPartnerLinkActive(ctx: Context, input: { id: Id; active: boolean }) {
  requireCapability(ctx.actor, "manage_partners");
  const link = find(ctx.db.partnerLinks, input.id, "link");
  link.active = input.active;
  audit(ctx, input.active ? "Turned on partner link" : "Turned off partner link", link.code, "");
}

export function listGrants(ctx: Context) {
  requireCapability(ctx.actor, "manage_partners");
  return ctx.db.complimentaryGrants
    .toReversed()
    .map((row) => ({ ...row, course: find(ctx.db.courses, row.courseId, "course").title, by: personName(ctx, row.grantedBy) }));
}

export function listEmails(ctx: Context) {
  requireCapability(ctx.actor, "support_learners");
  return { log: ctx.db.emailLog, templates: ctx.db.emailTemplates };
}

export function saveEmailTemplate(ctx: Context, input: { id: EmailTemplateId; template: EmailTemplate }) {
  requireCapability(ctx.actor, "manage_settings");
  if (!input.template.subject.trim() || !input.template.body.trim()) throw new DomainError("invalid", "The subject and message can't be empty.");
  ctx.db.emailTemplates[input.id] = input.template;
  audit(ctx, "Edited email template", input.id, input.template.subject);
}

export function resendEmail(ctx: Context, input: { id: Id }) {
  requireCapability(ctx.actor, "support_learners");
  const original = find(ctx.db.emailLog, input.id, "email");
  ctx.db.emailLog.unshift({ ...original, id: ctx.newId("eml"), dedupeKey: null, sentAt: nowIso(ctx) });
}

export function getSettings(ctx: Context) {
  requireCapability(ctx.actor, "manage_settings");
  return ctx.db.settings;
}

export function saveSettings(ctx: Context, input: Settings) {
  requireCapability(ctx.actor, "manage_settings");
  const before = ctx.db.settings;
  const changed = (Object.keys(input) as (keyof Settings)[]).filter(
    (key) => JSON.stringify(before[key]) !== JSON.stringify(input[key]),
  );
  if (input.participationThresholdPercent < 1 || input.participationThresholdPercent > 100) {
    throw new DomainError("invalid", "The participation threshold has to be between 1 and 100.");
  }
  if (![input.referralReferrerCoins, input.referralFriendCoins].every((coins) => Number.isInteger(coins) && coins >= 0)) {
    throw new DomainError("invalid", "Referral coins have to be whole numbers, zero or more.");
  }
  ctx.db.settings = input;
  for (const key of changed) audit(ctx, "Changed setting", key, `${before[key]} to ${input[key]}`);
}

export function listAudit(ctx: Context) {
  requireCapability(ctx.actor, "view_admin");
  return ctx.db.auditLog.map((row) => ({ ...row, by: personName(ctx, row.actorId) }));
}
