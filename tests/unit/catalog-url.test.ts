import { describe, expect, it } from "vitest";
import { CATEGORY_IDS } from "@/config/catalog";
import { categoryHref, fromUrl, toUrl } from "@/features/courses/catalog-url";
import { NO_FILTERS } from "@/services/catalog-filters";

const read = (href: string) => fromUrl(new URLSearchParams(href.split("?")[1]));

describe("course filters in the address", () => {
  it("opens the list on the subject a home page card links to", () => {
    for (const id of CATEGORY_IDS) expect(read(categoryHref(id))).toEqual({ ...NO_FILTERS, category: id });
  });

  it("ignores a subject that doesn't exist", () => {
    expect(read("/courses?category=cooking")).toEqual(NO_FILTERS);
  });

  it("writes what it can read back", () => {
    const filters = { search: "audit", category: "finance" as const, month: "2027-01", maxPrice: 300 };
    expect(read(`/courses?${toUrl(filters)}`)).toEqual(filters);
    expect(toUrl(NO_FILTERS)).toBe("");
  });
});
