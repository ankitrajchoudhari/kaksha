import { describe, expect, it } from "vitest";
import { lowestPriceInr } from "@/features/offers/lowest-price";

const even = { amountInr: 1000, coins: 1000 };

describe("the price on the offer line", () => {
  it("is the cheapest course that still has seats", () => {
    const courses = [{ priceCoins: 400, seatsLeft: 5 }, { priceCoins: 100, seatsLeft: 0 }, { priceCoins: 150, seatsLeft: null }];
    expect(lowestPriceInr(courses, even)).toBe(150);
  });

  it("follows the recharge rate and rounds up, never down", () => {
    expect(lowestPriceInr([{ priceCoins: 151, seatsLeft: null }], { amountInr: 1500, coins: 1000 })).toBe(227);
  });

  it("is null when nothing is open", () => {
    expect(lowestPriceInr([], even)).toBeNull();
    expect(lowestPriceInr([{ priceCoins: 100, seatsLeft: 0 }], even)).toBeNull();
  });
});
