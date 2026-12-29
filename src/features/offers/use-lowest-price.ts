"use client";

import { useData } from "@/data/hooks";
import { formatRupees } from "@/lib/format";
import { NO_FILTERS } from "@/services/catalog-filters";
import { lowestPriceInr } from "./lowest-price";

/** The cheapest course that still has seats, in rupees and ready to print. Null when there is none; undefined while loading. */
export function useLowestPrice(): string | null | undefined {
  const catalog = useData("catalog.list", NO_FILTERS);
  const site = useData("site.info", undefined);
  if (catalog.isError || site.isError) return null;
  if (!catalog.data || !site.data) return undefined;
  const price = lowestPriceInr(catalog.data.courses, site.data.recharge);
  return price === null ? null : formatRupees(price);
}
