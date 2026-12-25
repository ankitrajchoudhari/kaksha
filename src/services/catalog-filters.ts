import type { CategoryId } from "@/domain/types";

export interface CatalogFilters {
  search: string;
  category: CategoryId | "";
  /** YYYY-MM */
  month: string;
  maxPrice: number | null;
}

export const NO_FILTERS: CatalogFilters = { search: "", category: "", month: "", maxPrice: null };
