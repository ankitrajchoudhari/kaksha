import { describe, expect, it } from "vitest";
import { parseCart } from "@/features/cart/cart-store";

describe("the stored cart", () => {
  it("keeps each course once, in order", () => {
    expect(parseCart('["b","a","b"]')).toEqual(["b", "a"]);
  });

  it("is empty when nothing usable is stored", () => {
    for (const stored of [null, "", "{", "null", '{"a":1}']) expect(parseCart(stored)).toEqual([]);
    expect(parseCart('["a",3,null]')).toEqual(["a"]);
  });
});
