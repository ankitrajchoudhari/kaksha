import { ms } from "./time";
import type { Coupon, Id } from "./types";

export type CouponInput = Pick<Coupon, "code" | "courseId" | "kind" | "amount" | "showOnSite" | "expiresAt" | "maxUses" | "active">;

/** The price after the coupon, in whole coins and never below zero. */
export const couponPrice = (listPrice: number, { kind, amount }: Pick<Coupon, "kind" | "amount">) =>
  Math.max(0, kind === "percent" ? Math.round((listPrice * (100 - amount)) / 100) : listPrice - amount);

export const couponText = ({ kind, amount }: Pick<Coupon, "kind" | "amount">) => (kind === "percent" ? `${amount}% off` : `${amount} coins off`);

/** Why this coupon can't be used on this workshop now, or null when it can. */
export function couponRefusal(coupon: Coupon, courseId: Id, now: number): string | null {
  if (coupon.courseId !== null && coupon.courseId !== courseId) return "This code is for a different workshop.";
  if (!coupon.active) return "This code has been turned off.";
  if (coupon.expiresAt && ms(coupon.expiresAt) <= now) return "This code has expired.";
  if (coupon.maxUses !== null && coupon.usesCount >= coupon.maxUses) return "This code has been fully used.";
  return null;
}

/** What is wrong with a coupon an admin wrote, or null. The form and the service both ask this. */
export function couponProblem(input: CouponInput): string | null {
  if (!/^[A-Z0-9-]{3,20}$/.test(input.code)) return "Use 3 to 20 letters, numbers or dashes for the code.";
  if (!Number.isInteger(input.amount) || input.amount < 1) return "Enter the discount as a whole number above zero.";
  if (input.kind === "percent" && input.amount > 100) return "A discount can't be more than 100%.";
  if (input.maxUses !== null && (!Number.isInteger(input.maxUses) || input.maxUses < 1)) return "The most uses has to be a whole number above zero.";
  return null;
}
