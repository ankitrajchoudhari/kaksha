import { afterEach, describe, expect, it, vi } from "vitest";

const load = async (source: string) => {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_DATA_SOURCE", source);
  return import("@/config/demo-content");
};

afterEach(() => vi.unstubAllEnvs());

describe("sample ratings and reviews", () => {
  it("show on the demo", async () => {
    const demo = await load("demo");
    expect(demo.sampleRating("your-first-team")).toBeDefined();
    expect(demo.reviewsToShow().map((review) => review.name)).toEqual(["Ankit", "Aryan", "Pooja"]);
  });

  it("never show with a real backend", async () => {
    const live = await load("http");
    expect(live.sampleRating("your-first-team")).toBeUndefined();
    expect(live.reviewsToShow().filter((review) => review.sample)).toEqual([]);
  });
});
