import { DomainError } from "@/domain/errors";
import { requireCapability } from "@/domain/permissions";
import { byPriority, LIMITS, promotionProblems, promotionStatus, type PromotionInput } from "@/domain/promotions";
import type { Id, Promotion, PromotionPlacement } from "@/domain/types";
import { toSummary } from "./catalog";
import { audit, find, nowIso, type Context } from "./context";

/** A promotion ready to draw: the course it points at is filled in, and so is its link. */
function toView(ctx: Context, promotion: Promotion) {
  const course = promotion.courseId ? ctx.db.courses.find((row) => row.id === promotion.courseId) : undefined;
  const summary = course ? toSummary(ctx, course) : null;
  return {
    ...promotion,
    href: promotion.href || (summary ? `/courses/${summary.slug}` : ""),
    course: summary,
    status: promotionStatus(promotion, ctx.now),
  };
}
export type PromotionView = ReturnType<typeof toView>;

/** What visitors see in one place: live promotions, best first. Anyone may ask. */
export function listLivePromotions(ctx: Context, input: { placement: PromotionPlacement }) {
  return ctx.db.promotions
    .filter((row) => row.placement === input.placement && promotionStatus(row, ctx.now) === "live")
    // A course promotion for a course that is no longer on sale would lead nowhere.
    .filter((row) => !row.courseId || ctx.db.courses.some((course) => course.id === row.courseId && course.status === "approved"))
    .sort(byPriority)
    .map((row) => toView(ctx, row));
}

/** Every promotion, live or not, for the admin list. */
export function listPromotions(ctx: Context) {
  requireCapability(ctx.actor, "manage_promotions");
  return [...ctx.db.promotions].sort(byPriority).map((row) => toView(ctx, row));
}

function check(ctx: Context, input: PromotionInput) {
  const problems = promotionProblems(input);
  if (problems.length) throw new DomainError("invalid", problems.map((problem) => problem.message).join(" "));
  if (input.courseId) find(ctx.db.courses, input.courseId, "course");
}

const clean = (input: PromotionInput): PromotionInput & { builtIn?: undefined } => ({
  ...input,
  eyebrow: input.eyebrow.trim(),
  headline: input.headline.trim(),
  body: input.body.trim(),
  ctaLabel: input.ctaLabel.trim(),
  href: input.href.trim(),
  // The server keeps this one: it says which drawing the home page uses.
  builtIn: undefined,
  imageUrl: input.imageUrl?.trim() || null,
  phoneImageUrl: (input.style === "picture" && input.phoneImageUrl) || null,
  courseId: input.style === "course" ? input.courseId : null,
  offers: input.style === "campaign" ? input.offers.map((offer) => ({ title: offer.title.trim(), note: offer.note.trim() })) : [],
});

/** Creates a promotion, or replaces one when `id` is given. */
export function savePromotion(ctx: Context, input: PromotionInput & { id?: Id }) {
  requireCapability(ctx.actor, "manage_promotions");
  const { id, ...fields } = input;
  const values = clean(fields);
  check(ctx, values);
  const stamp = nowIso(ctx);

  if (id) {
    const existing = find(ctx.db.promotions, id, "promotion");
    const { builtIn, placement, style } = existing;
    // The home page's own slides keep their place and drawing, whatever is sent.
    Object.assign(existing, values, { updatedAt: stamp, builtIn }, builtIn ? { placement, style } : {});
    audit(ctx, "Changed promotion", values.headline, values.placement);
    return { id };
  }
  const created: Promotion = { ...values, id: ctx.newId("prm"), createdAt: stamp, updatedAt: stamp };
  ctx.db.promotions.push(created);
  audit(ctx, "Added promotion", values.headline, values.placement);
  return { id: created.id };
}

/** The home page slide that belongs to one course, if it has one. */
export const bannerOf = (ctx: Context, courseId: Id) =>
  ctx.db.promotions.find((row) => row.placement === "home" && row.style === "course" && row.courseId === courseId);

/** One switch: puts a course in the home page's big carousel, with its own picture and words, or takes it out. */
export function setCourseBanner(ctx: Context, input: { courseId: Id; on: boolean }) {
  requireCapability(ctx.actor, "manage_promotions");
  const course = find(ctx.db.courses, input.courseId, "course");
  if (input.on && course.status !== "approved") throw new DomainError("invalid", "Publish the workshop first.");
  const existing = bannerOf(ctx, course.id);
  // A slide that ended long ago has to show again when someone switches it on.
  if (existing) return void Object.assign(existing, { active: input.on, updatedAt: nowIso(ctx) }, input.on ? { startsAt: null, endsAt: null } : {});
  if (!input.on) return;
  savePromotion(ctx, {
    placement: "home",
    style: "course",
    theme: "night",
    eyebrow: "",
    headline: course.title.slice(0, LIMITS.headline),
    body: course.summary.slice(0, LIMITS.body),
    ctaLabel: "See the workshop",
    href: "",
    courseId: course.id,
    imageUrl: null,
    offers: [],
    startsAt: null,
    endsAt: null,
    active: true,
    priority: 80,
  });
}

export function setPromotionActive(ctx: Context, input: { id: Id; active: boolean }) {
  requireCapability(ctx.actor, "manage_promotions");
  const promotion = find(ctx.db.promotions, input.id, "promotion");
  promotion.active = input.active;
  promotion.updatedAt = nowIso(ctx);
  audit(ctx, input.active ? "Switched promotion on" : "Switched promotion off", promotion.headline, "");
}

export function deletePromotion(ctx: Context, input: { id: Id }) {
  requireCapability(ctx.actor, "manage_promotions");
  const promotion = find(ctx.db.promotions, input.id, "promotion");
  if (promotion.builtIn) throw new DomainError("invalid", "This slide belongs to the home page. Switch it off instead.");
  ctx.db.promotions = ctx.db.promotions.filter((row) => row.id !== input.id);
  audit(ctx, "Deleted promotion", promotion.headline, "");
}
