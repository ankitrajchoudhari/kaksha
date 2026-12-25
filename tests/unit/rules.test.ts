import { describe, expect, it } from "vitest";
import { linkedInAddUrl, participation } from "@/domain/certificates";
import { checkPartnerCode, generatePartnerCode } from "@/domain/partners";
import { generateSchedule, sessionPhase } from "@/domain/schedule";
import { checkAffordability, quotePrice } from "@/domain/wallet";
import type { PartnerLink } from "@/domain/types";

describe("prices", () => {
  it("takes 10% off 250 coins and rounds to whole coins", () => {
    expect(quotePrice(250, 10).price).toBe(225);
    expect(quotePrice(255, 10).price).toBe(230);
  });
  it("leaves 750 coins after a 250-coin course, and blocks a 200-coin wallet", () => {
    expect(checkAffordability(1000, 250)).toMatchObject({ canAfford: true, balanceAfter: 750 });
    expect(checkAffordability(200, 250)).toMatchObject({ canAfford: false, shortBy: 50 });
  });
});

describe("certificates", () => {
  const settings = { participationThresholdPercent: 75 };
  it("needs 6 of 8 classes at the default threshold", () => {
    expect(participation(6, 8, settings).qualifies).toBe(true);
    expect(participation(5, 8, settings)).toMatchObject({ qualifies: false, stillNeeded: 1 });
  });
  it("never qualifies a course with no classes", () => {
    expect(participation(0, 0, settings).qualifies).toBe(false);
  });
  it("fills in LinkedIn's form", () => {
    const url = new URL(linkedInAddUrl({ courseTitle: "A & B", organisation: "K", issuedAt: "2027-02-03T00:00:00Z", publicCode: "C1", verifyUrl: "https://x.test/verify/C1" }));
    expect(url.searchParams.get("name")).toBe("A & B");
    expect(url.searchParams.get("issueMonth")).toBe("2");
  });
});

describe("schedule", () => {
  it("creates every Saturday and Sunday in the month, at the right IST time", () => {
    const slots = generateSchedule({ startDate: "2027-01-01", endDate: "2027-01-31", time: "10:00", durationHours: 2 });
    expect(slots).toHaveLength(10);
    expect(slots[0]).toEqual({ startsAt: "2027-01-02T04:30:00.000Z", endsAt: "2027-01-02T06:30:00.000Z" });
  });
  it("opens the door 30 minutes early and shuts it at the end", () => {
    const slot = { startsAt: "2027-01-02T04:30:00.000Z", endsAt: "2027-01-02T06:30:00.000Z" };
    const at = (time: string) => sessionPhase(slot, Date.parse(`2027-01-02T${time}Z`), { joinWindowMinutesBefore: 30 });
    expect([at("03:59:59"), at("04:00:00"), at("04:30:00"), at("06:30:00")]).toEqual(["upcoming", "open", "live", "ended"]);
  });
});

describe("partner codes", () => {
  const link: PartnerLink = {
    id: "l", partnerId: "p", courseId: "c", code: "PTR-AAAAAA", discountPercent: 10, expiresAt: "2027-01-10T00:00:00Z",
    maxUses: 2, usesCount: 0, active: true, createdAt: "2027-01-01T00:00:00Z",
  };
  const now = Date.parse("2027-01-05T00:00:00Z");
  it("works only for its own course, in date, switched on and under its limit", () => {
    expect(checkPartnerCode(link, "c", now).ok).toBe(true);
    expect(checkPartnerCode(link, "other", now).ok).toBe(false);
    expect(checkPartnerCode({ ...link, active: false }, "c", now).ok).toBe(false);
    expect(checkPartnerCode({ ...link, usesCount: 2 }, "c", now).ok).toBe(false);
    expect(checkPartnerCode(link, "c", Date.parse("2027-02-01T00:00:00Z")).ok).toBe(false);
    expect(checkPartnerCode(undefined, "c", now).ok).toBe(false);
  });
  it("avoids characters people misread", () => {
    expect(generatePartnerCode()).toMatch(/^PTR-[2-9A-HJ-NP-Z]{6}$/);
  });
});
