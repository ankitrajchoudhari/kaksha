"use client";

import { sampleRating } from "@/config/demo-content";
import { useData } from "@/data/hooks";
import type { CategoryId } from "@/domain/types";
import { ms } from "@/domain/time";
import { lowestPriceInr } from "@/features/offers/lowest-price";
import { formatRupees, plural } from "@/lib/format";
import type { CourseSummary } from "@/services/catalog";
import { NO_FILTERS } from "@/services/catalog-filters";

export interface Recharge {
  amountInr: number;
  coins: number;
}

/** A coin price in rupees at today's recharge rate. */
export const inRupees = (coins: number, recharge: Recharge) => Math.ceil((coins * recharge.amountInr) / recharge.coins);

/** The catalogue and the coin rate, which every course section on the home page needs. They share one request each. */
export function useShop() {
  const catalog = useData("catalog.list", NO_FILTERS);
  const site = useData("site.info", undefined);
  return { catalog, recharge: site.data?.recharge };
}

/** Courses that still have classes to come. The most rated first, then the ones that start soonest. */
export const trending = (courses: CourseSummary[], now: number) =>
  courses
    .filter((course) => course.endsAt === null || ms(course.endsAt) > now)
    .sort((a, b) => (sampleRating(b.slug)?.count ?? 0) - (sampleRating(a.slug)?.count ?? 0) || (a.startsAt ?? "").localeCompare(b.startsAt ?? ""));

/** "2 courses from ₹150", or null while loading. */
export function subjectLine(courses: CourseSummary[] | undefined, recharge: Recharge | undefined, categories: CategoryId[]): string | null {
  if (!courses || !recharge) return null;
  const mine = courses.filter((course) => categories.includes(course.category));
  if (mine.length === 0) return "New dates soon";
  const price = lowestPriceInr(mine, recharge);
  return price === null ? `${plural(mine.length, "course")}, full for now` : `${plural(mine.length, "course")} from ${formatRupees(price)}`;
}
