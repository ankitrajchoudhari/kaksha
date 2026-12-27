import { describe, expect, it } from "vitest";
import { DEFAULT_SKELETON_CARDS, skeletonCount } from "@/features/courses/skeleton-count";
import { listCatalog } from "@/services/catalog";
import { NO_FILTERS } from "@/services/catalog-filters";
import { contextFor, freshDb } from "./helpers";

describe("course list loading cards", () => {
  it("draws as many cards as the full list had", () => {
    const { courses } = listCatalog(contextFor(freshDb(), null), NO_FILTERS);
    expect(courses.length).toBeGreaterThan(0);
    expect(skeletonCount(courses.length)).toBe(Math.min(6, courses.length));
    // What visual-look saw: 5 courses must give 5 cards, not 6.
    expect(skeletonCount(5)).toBe(5);
  });

  it("draws one desktop row when it doesn't know", () => {
    expect(skeletonCount(undefined)).toBe(DEFAULT_SKELETON_CARDS);
    expect(DEFAULT_SKELETON_CARDS).toBe(3);
    expect(skeletonCount(Number.NaN)).toBe(3);
  });

  it("stays between 1 and 6", () => {
    expect(skeletonCount(0)).toBe(1);
    expect(skeletonCount(40)).toBe(6);
    expect(skeletonCount(2.7)).toBe(2);
  });
});
