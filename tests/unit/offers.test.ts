import { describe, expect, it } from "vitest";
import { signUp } from "@/services/accounts";
import { getOverview, saveSettings } from "@/services/admin";
import { getCoursePage, listCatalog } from "@/services/catalog";
import { verifyCertificate } from "@/services/certificates";
import { NO_FILTERS } from "@/services/catalog-filters";
import { listCoupons, saveCoupon, setCouponActive } from "@/services/coupons";
import { enroll, getQuote } from "@/services/enrollment";
import { getMyReferrals, listReferrals } from "@/services/referrals";
import { balanceFor, postToLedger } from "@/services/wallet";
import { openDatabase } from "@/data/demo/prepare";
import { certificateDates } from "@/features/certificates/certificate-layout";
import { DAY } from "@/domain/time";
import { contextFor, courseBySlug, freshDb, NOW } from "./helpers";

const coupon = { code: "NEWYEAR", courseId: null as string | null, kind: "percent" as "percent" | "coins", amount: 20, showOnSite: true, expiresAt: null as string | null, maxUses: null as number | null, active: true };

function shop() {
  const db = openDatabase(JSON.stringify(freshDb()), NOW);
  const course = courseBySlug(db, "your-first-team"); // 180 coins
  return { db, course, admin: contextFor(db, "jai"), guest: contextFor(db, null), meera: contextFor(db, "meera") };
}

describe("coupons", () => {
  it("cuts the price on the site, in percent or in coins, on one workshop or on all", () => {
    const { db, course, admin, guest } = shop();
    saveCoupon(admin, { ...coupon, courseId: course.id });
    expect(getCoursePage(guest, { slug: course.slug })).toMatchObject({ priceCoins: 180, offer: { price: 144, text: "20% off" } });
    expect(listCatalog(guest, NO_FILTERS).courses.filter((row) => row.offer)).toHaveLength(1);
    saveCoupon(admin, { ...coupon, id: db.coupons[0]!.id, courseId: null, kind: "coins", amount: 50 });
    expect(listCatalog(guest, NO_FILTERS).courses.every((row) => row.offer?.price === row.priceCoins - 50)).toBe(true);
    setCouponActive(admin, { id: db.coupons[0]!.id, active: false });
    expect(getCoursePage(guest, { slug: course.slug }).offer).toBeNull();
  });

  it("charges the price that was shown, and counts the use", () => {
    const { db, course, admin, meera } = shop();
    saveCoupon(admin, { ...coupon, courseId: course.id });
    const before = balanceFor(meera, "usr_meera");
    enroll(meera, { courseId: course.id, code: "", certificateName: "Meera", expectedPrice: 144 });
    expect(before - balanceFor(meera, "usr_meera")).toBe(144);
    expect(listCoupons(admin)[0]).toMatchObject({ usesCount: 1, coins: 144 });
    expect(db.enrollments.at(-1)).toMatchObject({ listPriceCoins: 180, coinsCharged: 144 });
  });

  it("keeps a hidden coupon hidden until someone types it", () => {
    const { course, admin, guest } = shop();
    saveCoupon(admin, { ...coupon, code: "secret 1".replace(" ", "-"), showOnSite: false });
    expect(getCoursePage(guest, { slug: course.slug }).offer).toBeNull();
    expect(getQuote(guest, { courseId: course.id, code: "" }).price).toBe(180);
    expect(getQuote(guest, { courseId: course.id, code: " secret-1 " })).toMatchObject({ price: 144, codeApplied: true, discount: "Coupon SECRET-1, 20% off" });
  });

  it("never adds discounts up: the lower price wins", () => {
    const { db, admin, guest } = shop();
    const course = courseBySlug(db, "threat-modelling-for-web-teams"); // 250, partner code 10%
    saveCoupon(admin, coupon);
    expect(getQuote(guest, { courseId: course.id, code: "PTR-7K3M9Q" })).toMatchObject({ price: 200, codeApplied: false });
    saveCoupon(admin, { ...coupon, id: db.coupons[0]!.id, amount: 5 });
    expect(getQuote(guest, { courseId: course.id, code: "PTR-7K3M9Q" })).toMatchObject({ price: 225, codeApplied: true });
  });

  it("stops when it has ended or is used up, and never charges more than the screen said", () => {
    const { db, course, admin, meera } = shop();
    saveCoupon(admin, { ...coupon, expiresAt: new Date(NOW + DAY).toISOString(), maxUses: 1 });
    expect(getQuote({ ...meera, now: NOW + DAY }, { courseId: course.id, code: "NEWYEAR" })).toMatchObject({ price: 180, codeNote: "This code has expired." });
    db.coupons[0]!.usesCount = 1;
    expect(getQuote(meera, { courseId: course.id, code: "" }).price).toBe(180);
    expect(() => enroll(meera, { courseId: course.id, code: "", certificateName: "Meera", expectedPrice: 144 })).toThrow(/price has just changed/);
    expect(db.enrollments.some((row) => row.userId === "usr_meera" && row.courseId === course.id)).toBe(false);
  });

  it("refuses impossible discounts, taken codes and people who aren't admins", () => {
    const { admin, meera } = shop();
    for (const bad of [{ amount: 0 }, { amount: 101 }, { amount: 2.5 }, { code: "A" }, { code: "BAD CODE!" }, { maxUses: 0 }]) expect(() => saveCoupon(admin, { ...coupon, ...bad })).toThrow();
    saveCoupon(admin, coupon);
    expect(() => saveCoupon(admin, coupon)).toThrow(/already/);
    expect(() => saveCoupon(admin, { ...coupon, code: "PTR-7K3M9Q" })).toThrow(/already/);
    expect(() => saveCoupon(meera, { ...coupon, code: "MINE" })).toThrow();
    expect(() => listCoupons(meera)).toThrow();
  });
});

describe("refer a friend", () => {
  const join = (db: ReturnType<typeof shop>["db"], referral: string, email = "friend@example.com") => {
    const { userId } = signUp(contextFor(db, null), { name: "Ravi Kumar", email, password: "longenough", referral });
    const friend = contextFor(db, userId.replace("usr_", ""));
    postToLedger(friend, { userId, type: "recharge", coins: 1000, note: "test" });
    return { userId, friend };
  };

  it("gives 50 to the person who invited and 100 to the friend, once, when the friend joins a workshop", () => {
    const { db, course, admin, meera } = shop();
    const { code, url } = getMyReferrals(meera);
    expect(code).toMatch(/^MEERA-[2-9A-Z]{4}$/);
    expect(url).toBe(`https://kaksha.test/signup?ref=${code}`);
    const before = balanceFor(meera, "usr_meera");
    const { userId, friend } = join(db, code.toLowerCase());
    expect(balanceFor(friend, userId)).toBe(1000);
    expect(getMyReferrals(meera).friends).toMatchObject([{ name: "Ravi", coins: null }]);

    expect(enroll(friend, { courseId: course.id, code: "", certificateName: "Ravi" }).bonusCoins).toBe(100);
    expect(balanceFor(friend, userId)).toBe(1000 - 180 + 100);
    expect(balanceFor(meera, "usr_meera")).toBe(before + 50);
    expect(getMyReferrals(meera)).toMatchObject({ earned: 50, friends: [{ coins: 50 }] });
    expect(listReferrals(admin)[0]).toMatchObject({ referrer: "Meera Krishnan", friend: "Ravi Kumar", course: course.title });
    expect(getOverview(admin).activity.some((row) => row.what.includes("for inviting Ravi Kumar"))).toBe(true);

    const second = courseBySlug(db, "sql-for-people-who-report-numbers");
    expect(enroll(friend, { courseId: second.id, code: "", certificateName: "Ravi" }).bonusCoins).toBe(0);
    expect(balanceFor(meera, "usr_meera")).toBe(before + 50);
  });

  it("waits for a workshop that costs at least what is given away", () => {
    const { db, course, admin, meera } = shop();
    saveCoupon(admin, { ...coupon, courseId: course.id, kind: "coins", amount: 100 });
    const { friend } = join(db, getMyReferrals(meera).code);
    expect(enroll(friend, { courseId: course.id, code: "", certificateName: "Ravi" }).bonusCoins).toBe(0);
    const second = courseBySlug(db, "sql-for-people-who-report-numbers");
    expect(enroll(friend, { courseId: second.id, code: "", certificateName: "Ravi" }).bonusCoins).toBe(100);
  });

  it("refuses a code nobody has, and gives nothing without one", () => {
    const { db, course } = shop();
    expect(() => join(db, "NOBODY-2222")).toThrow(/referral code/);
    const { friend } = join(db, "", "other@example.com");
    expect(enroll(friend, { courseId: course.id, code: "", certificateName: "Ravi" }).bonusCoins).toBe(0);
  });

  it("follows the amounts in Settings", () => {
    const { db, admin } = shop();
    expect(() => saveSettings(admin, { ...db.settings, referralFriendCoins: -1 })).toThrow();
  });
});

describe("certificates", () => {
  it("gives every learner a number of their own, and finds it with slashes or dashes", () => {
    const { db, guest } = shop();
    const { publicCode, namePrinted } = db.certificates[0]!;
    expect(publicCode).toMatch(/^DT-\d{4}-[2-9A-Z]{6}$/);
    for (const code of [publicCode, publicCode.replaceAll("-", "/"), publicCode.toLowerCase()]) expect(verifyCertificate(guest, { code })?.namePrinted).toBe(namePrinted);
    expect(new Set(db.certificates.map((row) => row.publicCode)).size).toBe(db.certificates.length);
  });

  it("writes the dates in words", () => {
    expect(certificateDates("2026-09-26T04:30:00Z", "2026-09-26T06:30:00Z")).toBe("on 26th September 2026");
    expect(certificateDates("2026-11-01T04:30:00Z", "2026-11-22T06:30:00Z")).toBe("from 1st November to 22nd November 2026");
  });
});

it("opens data saved by an older version", () => {
  const old = JSON.parse(JSON.stringify(freshDb()));
  delete old.coupons;
  delete old.referrals;
  delete old.settings.referralFriendCoins;
  const db = openDatabase(JSON.stringify(old), NOW);
  expect(db.coupons).toEqual([]);
  expect(db.settings.referralFriendCoins).toBe(100);
  expect(db.users.every((user) => user.referralCode)).toBe(true);
  expect(openDatabase("not json", NOW).courses.length).toBeGreaterThan(0);
});
