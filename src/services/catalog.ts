import { DomainError } from "@/domain/errors";
import { ratingOf } from "@/domain/feedback";
import { referralRewards } from "@/domain/referrals";
import { can } from "@/domain/permissions";
import { PUBLIC_STATUSES } from "@/domain/course-review";
import { byStart, totalHours } from "@/domain/schedule";
import { istDate, ms } from "@/domain/time";
import type { Course, Session } from "@/domain/types";
import type { CatalogFilters } from "./catalog-filters";
import type { Context } from "./context";
import { publicOffer } from "./coupons";
import { enrollmentOf, seatsLeft } from "./enrollment";

export const sessionsOf = (ctx: Context, courseId: string): Session[] =>
  ctx.db.sessions.filter((row) => row.courseId === courseId).sort(byStart);

export const instructorNames = (ctx: Context, course: Course) =>
  course.instructorIds.map((id) => ctx.db.users.find((user) => user.id === id)?.name ?? "").filter(Boolean);

/** What a course looks like in a list. */
export function toSummary(ctx: Context, course: Course) {
  const sessions = sessionsOf(ctx, course.id);
  const current = sessions.find((session) => ms(session.endsAt) > ctx.now);
  return {
    id: course.id,
    slug: course.slug,
    title: course.title,
    summary: course.summary,
    category: course.category,
    coverUrl: course.coverUrl ?? null,
    /** From learners' own feedback; null until someone has given any. */
    rating: ratingOf(ctx.db.feedback.filter((row) => row.courseId === course.id)),
    level: course.level,
    language: course.language,
    status: course.status,
    /** The usual price. `offer` has the lower one while a coupon is shown on the site. */
    priceCoins: course.priceCoins,
    offer: publicOffer(ctx, course),
    cpeCredits: course.cpeCredits,
    startsAt: sessions[0]?.startsAt ?? null,
    endsAt: sessions.at(-1)?.endsAt ?? null,
    firstEndsAt: sessions[0]?.endsAt ?? null,
    /** The class on now, or else the next one; null once every class has ended. */
    currentStartsAt: current?.startsAt ?? null,
    /** When that class ends, so a screen can tell "on now" from "next class". */
    currentEndsAt: current?.endsAt ?? null,
    /** When every class starts and ends, for the home page's timetable. */
    classTimes: sessions.map(({ startsAt, endsAt }) => ({ startsAt, endsAt })),
    /** The first few things it teaches, for the details that open beside a card. */
    highlights: course.modules.slice(0, 3).map((module) => module.title),
    sessionCount: sessions.length,
    totalHours: totalHours(sessions),
    instructors: instructorNames(ctx, course),
    seatsLeft: seatsLeft(ctx, course),
    enrolled: ctx.actor ? Boolean(enrollmentOf(ctx, ctx.actor.id, course.id)) : false,
  };
}
export type CourseSummary = ReturnType<typeof toSummary>;

/** What someone without a code of their own pays today. */
export const priceNow = (course: Pick<CourseSummary, "priceCoins" | "offer">) => course.offer?.price ?? course.priceCoins;

export function listCatalog(ctx: Context, filters: CatalogFilters) {
  const all = ctx.db.courses.filter((course) => course.status === "approved").map((course) => toSummary(ctx, course));
  const needle = filters.search.trim().toLowerCase();
  const monthOf = (course: CourseSummary) => (course.startsAt ? istDate(course.startsAt).slice(0, 7) : "");
  const courses = all
    .filter((course) => !needle || [course.title, course.summary, ...course.instructors].join(" ").toLowerCase().includes(needle))
    .filter((course) => !filters.category || course.category === filters.category)
    .filter((course) => !filters.month || monthOf(course) === filters.month)
    .filter((course) => filters.maxPrice === null || priceNow(course) <= filters.maxPrice)
    .sort((a, b) => (a.startsAt ?? "").localeCompare(b.startsAt ?? ""));
  return { courses, months: [...new Set(all.map(monthOf).filter(Boolean))].sort() };
}

export function getCoursePage(ctx: Context, input: { slug: string }) {
  const course = ctx.db.courses.find((row) => row.slug === input.slug);
  const visible = course && (PUBLIC_STATUSES.includes(course.status) || can(ctx.actor, "review_courses") || course.createdBy === ctx.actor?.id);
  if (!course || !visible) throw new DomainError("not_found", "We couldn't find that workshop.");
  return {
    ...toSummary(ctx, course),
    description: course.description,
    seo: { title: course.seoTitle?.trim() || course.title, description: course.seoDescription?.trim() || course.summary },
    prerequisites: course.prerequisites,
    modules: course.modules,
    publicLinks: course.links.filter((link) => link.visibility === "public"),
    // Meet links are left out here on purpose. Learners join through a personal link.
    sessions: sessionsOf(ctx, course.id).map(({ id, title, startsAt, endsAt }) => ({ id, title, startsAt, endsAt })),
  };
}
export type CoursePage = ReturnType<typeof getCoursePage>;

/** Settings that visitors may see, so pages never repeat a number that Jai can change. */
export function getSiteInfo(ctx: Context) {
  const { settings } = ctx.db;
  return {
    organisation: {
      name: settings.organisationName,
      address: settings.organisationAddress,
      contact: settings.organisationContact,
    },
    recharge: { amountInr: settings.rechargeAmountInr, coins: settings.coinsPerRecharge },
    recordingDays: settings.recordingRetentionDays,
    thresholdPercent: settings.participationThresholdPercent,
    certificateDelayHours: settings.certificateDelayHours,
    joinWindowMinutes: settings.joinWindowMinutesBefore,
    partnerCodeMemoryDays: settings.partnerCodeMemoryDays,
    referral: referralRewards(settings),
    reminderHours: settings.reminderHoursBefore,
  };
}
export type SiteInfo = ReturnType<typeof getSiteInfo>;
