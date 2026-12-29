import type { CourseSummary } from "@/services/catalog";

/** Course prices are in coins. This turns the lowest one into rupees at today's recharge rate, rounded up so we never promise less than it costs. */
export function lowestPriceInr(courses: (Pick<CourseSummary, "priceCoins" | "seatsLeft"> & { offer?: CourseSummary["offer"] })[], recharge: { amountInr: number; coins: number }): number | null {
  const prices = courses.filter((course) => course.seatsLeft !== 0).map((course) => course.offer?.price ?? course.priceCoins);
  return prices.length === 0 ? null : Math.ceil((Math.min(...prices) * recharge.amountInr) / recharge.coins);
}
