import { describe, expect, it } from "vitest";
import { memberLanding } from "@/data/session";
import { safeNext } from "@/features/auth/next-path";

/** Where a browser on our site would really end up for this address. */
const landsOn = (address: string) => new URL(address, "https://kaksha.test").origin;

describe("next links after logging in", () => {
  const offSite = [
    "/\t/evil.com",
    "/\n/evil.com",
    "/\r/evil.com",
    "/\\evil.com",
    "/\t\\evil.com",
    "//evil.com",
    "///evil.com",
    "/%2F%2Fevil.com",
    "/%5Cevil.com",
    "javascript:alert(1)",
    "https://evil.com",
    "evil.com",
    " /dashboard",
    "/dash\u0000board",
    "/%E0%A4%A",
    "",
    null,
  ];

  it("refuses every address that could leave the site, or isn't a plain path", () => {
    for (const next of offSite) expect(safeNext(next), JSON.stringify(next)).toBeNull();
  });

  it("would have let the tab and newline tricks reach another site", () => {
    // Why the old check wasn't enough: the browser drops the tab and goes to evil.com.
    expect(landsOn("/\t/evil.com")).toBe("https://evil.com");
    expect(landsOn("/\n/evil.com")).toBe("https://evil.com");
  });

  it("keeps good addresses with their query and fragment", () => {
    expect(safeNext("/dashboard")).toBe("/dashboard");
    expect(safeNext("/dashboard?x=1#y")).toBe("/dashboard?x=1#y");
    expect(safeNext("/courses/sql-for-people?code=PTR-4XW8HB")).toBe("/courses/sql-for-people?code=PTR-4XW8HB");
    expect(safeNext("/wallet?next=%2Fcourses")).toBe("/wallet?next=%2Fcourses");
  });

  it("returns only addresses that stay on the site", () => {
    for (const next of ["/dashboard", "/a/../admin", "/dashboard?x=1#y"]) {
      const kept = safeNext(next);
      expect(kept).not.toBeNull();
      expect(landsOn(kept!)).toBe("https://kaksha.test");
    }
    expect(safeNext("/a/../admin")).toBe("/admin");
  });

  it("sends a signed-in person home instead of following a bad next link", () => {
    expect(memberLanding(`?next=${encodeURIComponent("/\t/evil.com")}`, ["learner"])).toBe("/dashboard");
    expect(memberLanding("?next=/%09/evil.com", ["learner"])).toBe("/dashboard");
    expect(memberLanding("?next=/%0A/evil.com", ["instructor"])).toBe("/teach");
    expect(memberLanding(`?next=${encodeURIComponent("/dashboard?x=1#y")}`, ["learner"])).toBe("/dashboard?x=1#y");
  });
});
