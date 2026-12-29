import { couponPrice, couponProblem, couponRefusal, couponText, type CouponInput } from "@/domain/coupons";
import { tidyCode } from "@/domain/codes";
import { DomainError } from "@/domain/errors";
import { checkPartnerCode } from "@/domain/partners";
import { requireCapability } from "@/domain/permissions";
import type { Coupon, Course, Id, PartnerLink } from "@/domain/types";
import { quotePrice } from "@/domain/wallet";
import { audit, find, nowIso, type Context } from "./context";

/** The best coupon that is shown to everyone, if one makes this workshop cheaper right now. */
export function publicOffer(ctx: Context, course: Course) {
  const best = ctx.db.coupons
    .filter((coupon) => coupon.showOnSite && couponRefusal(coupon, course.id, ctx.now) === null)
    .map((coupon) => ({ coupon, price: couponPrice(course.priceCoins, coupon) }))
    .toSorted((a, b) => a.price - b.price)[0];
  if (!best || best.price >= course.priceCoins) return null;
  return { code: best.coupon.code, text: couponText(best.coupon), price: best.price, endsAt: best.coupon.expiresAt };
}

interface Applied {
  price: number;
  label: string;
  coupon?: Coupon;
  partnerLink?: PartnerLink;
}

function fromCode(ctx: Context, course: Course, code: string): Applied | { refused: string } {
  const coupon = ctx.db.coupons.find((row) => row.code === code);
  if (coupon) {
    const refused = couponRefusal(coupon, course.id, ctx.now);
    return refused ? { refused } : { coupon, price: couponPrice(course.priceCoins, coupon), label: `Coupon ${coupon.code}, ${couponText(coupon)}` };
  }
  const check = checkPartnerCode(ctx.db.partnerLinks.find((link) => link.code === code), course.id, ctx.now);
  if (!check.ok) return { refused: check.reason };
  const { discountPercent } = check.link;
  return { partnerLink: check.link, price: quotePrice(course.priceCoins, discountPercent).price, label: `Partner price, ${discountPercent}% off` };
}

/** The one place a price is decided. Discounts never add up: the person gets the lower of their code and the offer on the site. */
export function priceFor(ctx: Context, course: Course, typed: string) {
  const code = tidyCode(typed);
  const answer = code ? fromCode(ctx, course, code) : null;
  const own = answer && !("refused" in answer) ? answer : null;
  const offer = publicOffer(ctx, course);
  const useOffer = offer !== null && (own === null || offer.price < own.price);
  const applied: Applied | null = useOffer ? { price: offer.price, label: `Coupon ${offer.code}, ${offer.text}`, coupon: ctx.db.coupons.find((row) => row.code === offer.code) } : own;
  const note = answer && "refused" in answer ? answer.refused : own && useOffer ? "The offer on the site is better than this code, so we used that." : "";
  return { price: applied?.price ?? course.priceCoins, applied, codeApplied: own !== null && !useOffer, codeNote: note };
}

export function listCoupons(ctx: Context) {
  requireCapability(ctx.actor, "manage_promotions");
  return ctx.db.coupons.toReversed().map((coupon) => {
    const course = coupon.courseId ? ctx.db.courses.find((row) => row.id === coupon.courseId) : null;
    const used = ctx.db.enrollments.filter((row) => row.couponId === coupon.id);
    return {
      ...coupon,
      course: course?.title ?? null,
      text: couponText(coupon),
      listPrice: course?.priceCoins ?? null,
      price: course ? couponPrice(course.priceCoins, coupon) : null,
      coins: used.reduce((sum, row) => sum + row.coinsCharged, 0),
      ended: couponRefusal({ ...coupon, active: true }, coupon.courseId ?? "", ctx.now),
    };
  });
}
export type CouponRow = ReturnType<typeof listCoupons>[number];

export function saveCoupon(ctx: Context, input: CouponInput & { id?: Id }) {
  requireCapability(ctx.actor, "manage_promotions");
  const { id, ...rest } = input;
  const values: CouponInput = { ...rest, code: tidyCode(rest.code) };
  const problem = couponProblem(values);
  if (problem) throw new DomainError("invalid", problem);
  if (values.courseId) find(ctx.db.courses, values.courseId, "course");
  const taken = ctx.db.coupons.some((row) => row.code === values.code && row.id !== id) || ctx.db.partnerLinks.some((row) => row.code === values.code);
  if (taken) throw new DomainError("invalid", "Another code already has this name.");
  if (id) Object.assign(find(ctx.db.coupons, id, "coupon"), values);
  else ctx.db.coupons.push({ ...values, id: ctx.newId("cpn"), usesCount: 0, createdAt: nowIso(ctx) });
  audit(ctx, id ? "Changed coupon" : "Added coupon", values.code, `${couponText(values)}${values.active ? "" : ", off"}`);
}

export function setCouponActive(ctx: Context, input: { id: Id; active: boolean }) {
  requireCapability(ctx.actor, "manage_promotions");
  const coupon = find(ctx.db.coupons, input.id, "coupon");
  coupon.active = input.active;
  audit(ctx, input.active ? "Turned coupon on" : "Turned coupon off", coupon.code, "");
}
