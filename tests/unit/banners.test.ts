import { beforeEach, describe, expect, it } from "vitest";
import { BANNER_SIZE } from "@/config/promotions";
import { openDatabase } from "@/data/demo/prepare";
import { promotionProblems, type PromotionInput } from "@/domain/promotions";
import { niceTop } from "@/features/admin/trend-chart";
import { cropArea, lostShare } from "@/lib/crop-picture";
import type { Database } from "@/services/context";
import { deletePromotion, listLivePromotions, savePromotion, setPromotionActive } from "@/services/promotions";
import { getTrends } from "@/services/trends";
import { contextFor, freshDb, NOW } from "./helpers";

let db: Database;
beforeEach(() => {
  db = freshDb();
});
const admin = () => contextFor(db, "jai");

const PICTURE = "data:image/webp;base64,AAAA";
const banner = (change: Partial<PromotionInput> = {}): PromotionInput => ({
  placement: "home", style: "picture", theme: "paper", eyebrow: "", headline: "Holi workshops", body: "", ctaLabel: "Book now", href: "/courses",
  courseId: null, imageUrl: PICTURE, phoneImageUrl: null, buttonSide: "right", offers: [], startsAt: null, endsAt: null, active: true, priority: 50, ...change,
});

describe("cutting a banner to size", () => {
  it("takes the middle, and follows the sliders to the edges", () => {
    expect(cropArea({ width: 1000, height: 1000 }, { width: 100, height: 50 }, { zoom: 1, x: 0.5, y: 0.5 })).toEqual({ left: 0, top: 250, width: 1000, height: 500 });
    expect(cropArea({ width: 1000, height: 1000 }, { width: 100, height: 50 }, { zoom: 2, x: 1, y: 0 })).toEqual({ left: 500, top: 0, width: 500, height: 250 });
  });
  it("knows when filling the frame would cut a lot", () => {
    expect(lostShare(BANNER_SIZE, BANNER_SIZE)).toBeCloseTo(0);
    expect(lostShare({ width: 1080, height: 1080 }, BANNER_SIZE)).toBeGreaterThan(0.25);
  });
});

describe("ready-made pictures", () => {
  it("need a picture, and keep their button and phone cut", () => {
    expect(promotionProblems(banner({ imageUrl: null })).map((row) => row.field)).toEqual(["imageUrl"]);
    const { id } = savePromotion(admin(), banner({ phoneImageUrl: PICTURE }));
    expect(listLivePromotions(contextFor(db, null), { placement: "home" }).find((row) => row.id === id)).toMatchObject({ ctaLabel: "Book now", buttonSide: "right", phoneImageUrl: PICTURE });
  });
});

describe("the home page's own slides", () => {
  const own = () => db.promotions.find((row) => row.builtIn === "workshop")!;
  it("can be renamed and switched off, but not deleted or moved", () => {
    savePromotion(admin(), { ...banner({ style: "campaign", placement: "courses", headline: "This weekend", ctaLabel: "Pick a class" }), id: own().id });
    expect(own()).toMatchObject({ headline: "This weekend", ctaLabel: "Pick a class", placement: "home", builtIn: "workshop" });
    expect(() => deletePromotion(admin(), { id: own().id })).toThrow("Switch it off");
    setPromotionActive(admin(), { id: own().id, active: false });
    expect(listLivePromotions(contextFor(db, null), { placement: "home" }).some((row) => row.builtIn === "workshop")).toBe(false);
  });
  it("are added once to data saved before they existed", () => {
    db.promotions = db.promotions.filter((row) => !row.builtIn);
    const opened = openDatabase(JSON.stringify(db), NOW);
    expect(opened.promotions.filter((row) => row.builtIn)).toHaveLength(2);
    expect(openDatabase(JSON.stringify(opened), NOW).promotions.filter((row) => row.builtIn)).toHaveLength(2);
  });
});

describe("the overview's charts", () => {
  it("adds up to the totals in every period", () => {
    for (const [days, points] of [[7, 7], [30, 30], [91, 13]] as const) {
      const trends = getTrends(admin(), { days });
      expect(trends.points).toHaveLength(points);
      for (const key of ["rupees", "enrolments", "learners"] as const) expect(trends.points.reduce((sum, point) => sum + point[key], 0)).toBe(trends.now[key]);
      expect(trends.sources.paid + trends.sources.partner + trends.sources.complimentary).toBe(trends.now.enrolments);
    }
    expect(getTrends(admin(), { days: 91 }).now.enrolments).toBeGreaterThan(0);
  });
  it("is for staff only", () => {
    expect(() => getTrends(contextFor(db, "meera"), { days: 7 })).toThrow();
  });
  it("puts a round number on top of the axis", () => {
    expect([0, 1, 3, 7, 13, 1000, 2300].map(niceTop)).toEqual([2, 2, 4, 10, 20, 1000, 4000]);
  });
});
