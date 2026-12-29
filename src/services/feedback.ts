import { DomainError } from "@/domain/errors";
import { feedbackProblem } from "@/domain/feedback";
import { requireCapability } from "@/domain/permissions";
import { ms } from "@/domain/time";
import type { Feedback, Id } from "@/domain/types";
import { sessionsOf } from "./catalog";
import { audit, find, nowIso, type Context } from "./context";
import { enrollmentOf } from "./enrollment";

/** A workshop is finished for its learners once its last class has ended. */
export function hasFinished(ctx: Context, courseId: Id) {
  const last = sessionsOf(ctx, courseId).at(-1);
  return last !== undefined && ms(last.endsAt) <= ctx.now;
}

export const feedbackOf = (ctx: Context, userId: Id, courseId: Id) =>
  ctx.db.feedback.find((row) => row.userId === userId && row.courseId === courseId) ?? null;

/** What the course room and the dashboard need: whether to ask, and what was said already. */
export function feedbackState(ctx: Context, userId: Id, courseId: Id) {
  const mine = feedbackOf(ctx, userId, courseId);
  return {
    open: Boolean(enrollmentOf(ctx, userId, courseId)) && hasFinished(ctx, courseId),
    mine: mine && { stars: mine.stars, text: mine.text, mayPublish: mine.mayPublish, published: mine.publishedAt !== null },
  };
}

/** One answer per person and workshop. Changing it takes it off the site until an admin publishes it again. */
export function sendFeedback(ctx: Context, input: { courseId: Id; stars: number; text: string; mayPublish: boolean }) {
  const user = requireCapability(ctx.actor, "learn");
  find(ctx.db.courses, input.courseId, "course");
  if (!enrollmentOf(ctx, user.id, input.courseId)) throw new DomainError("forbidden", "Only people who took this workshop can give feedback.");
  if (!hasFinished(ctx, input.courseId)) throw new DomainError("not_open", "You can give feedback once the last class has ended.");
  const problem = feedbackProblem(input);
  if (problem) throw new DomainError("invalid", problem);
  const values = { name: user.name, stars: input.stars, text: input.text.trim(), mayPublish: input.mayPublish, publishedAt: null, createdAt: nowIso(ctx) };
  const existing = feedbackOf(ctx, user.id, input.courseId);
  if (existing) Object.assign(existing, values);
  else ctx.db.feedback.push({ id: ctx.newId("fbk"), userId: user.id, courseId: input.courseId, ...values });
}

const courseTitle = (ctx: Context, row: Feedback) => ctx.db.courses.find((course) => course.id === row.courseId)?.title ?? null;

/** What visitors may read. Never an email address, an id of a person or anything still waiting. */
export function listPublicFeedback(ctx: Context, input: { courseId?: Id }) {
  const live = ctx.db.feedback.filter((row) => row.publishedAt !== null && row.mayPublish).toSorted((a, b) => b.publishedAt!.localeCompare(a.publishedAt!));
  // On a workshop's page its own learners come first.
  const own = live.filter((row) => input.courseId && row.courseId === input.courseId);
  return [...own, ...live.filter((row) => !own.includes(row))].slice(0, 6).map((row) => ({ id: row.id, name: row.name, stars: row.stars, text: row.text, course: courseTitle(ctx, row) }));
}
export type PublicFeedback = ReturnType<typeof listPublicFeedback>[number];

export function listFeedback(ctx: Context) {
  requireCapability(ctx.actor, "manage_promotions");
  return ctx.db.feedback
    .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((row) => ({ ...row, course: courseTitle(ctx, row), email: ctx.db.users.find((user) => user.id === row.userId)?.email ?? null }));
}
export type FeedbackRow = ReturnType<typeof listFeedback>[number];

/** The one button: on the site, or off it. */
export function setFeedbackPublished(ctx: Context, input: { id: Id; published: boolean }) {
  requireCapability(ctx.actor, "manage_promotions");
  const row = find(ctx.db.feedback, input.id, "feedback");
  if (input.published && !row.mayPublish) throw new DomainError("invalid", "This person asked us not to show their feedback.");
  row.publishedAt = input.published ? nowIso(ctx) : null;
  audit(ctx, input.published ? "Published feedback" : "Took feedback off the site", row.name, courseTitle(ctx, row) ?? "");
}
