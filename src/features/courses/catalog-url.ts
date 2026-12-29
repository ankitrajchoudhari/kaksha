import { CATEGORY_IDS } from "@/config/catalog";
import type { CategoryId } from "@/domain/types";
import type { CatalogFilters } from "@/services/catalog-filters";

/** Reads the course filters from an address. Anything it doesn't know is left out. */
export const fromUrl = (params: URLSearchParams): CatalogFilters => ({
  search: params.get("search") ?? "",
  category: CATEGORY_IDS.find((id) => id === params.get("category")) ?? "",
  month: params.get("month") ?? "",
  maxPrice: Number(params.get("maxPrice")) || null,
});

/** The filters as an address, without the empty ones. */
export const toUrl = (filters: CatalogFilters) => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) if (value) params.set(key, String(value));
  return params.toString();
};

/** The course list with one subject already chosen. */
export const categoryHref = (category: CategoryId) => `/courses?category=${category}`;
