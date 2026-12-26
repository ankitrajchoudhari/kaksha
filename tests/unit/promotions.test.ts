import { beforeEach, describe, expect, it } from "vitest";
import { promotionProblems, promotionStatus, type PromotionInput } from "@/domain/promotions";
import { DAY } from "@/domain/time";
import type { Database } from "@/services/context";
import { deletePromotion, listLivePromotions, listPromotions, savePromotion, setPromotionActive } from "@/services/promotions";
import { contextFor, courseBySlug, freshDb, NOW } from "./helpers";

let db: Database;
beforeEach(() => {
  db = freshDb();
});

const iso = (offset: number) => new Date(NOW + offset).toISOString();

const draft = (change: Partial<PromotionInput> = {}): PromotionInput => ({
  placement: "dashboard",
  style: "campaign",
  theme: "graphite",
  glow: false,
  eyebrow: "",
  headline: "Diwali week",
  body: "",
  ctaLabel: "See the courses",
  href: "/courses",
  courseId: null,
  imageUrl: null,
  offers: [],
  startsAt: null,
  endsAt: null,
  active: true,
  priority: 50,
  ...change,
});

describe("promotion rules", () => {
  it("is live only while switched on and inside its dates", () => {
    expect(promotionStatus({ active: true, startsAt: null, endsAt: null }, NOW)).toBe("live");
    expect(promotionStatus({ active: false, startsAt: null, endsAt: null }, NOW)).toBe("off");
    expect(promotionStatus({ active: true, startsAt: iso(DAY), endsAt: null }, NOW)).toBe("scheduled");
    expect(promotionStatus({ active: true, startsAt: null, endsAt: iso(-1) }, NOW)).toBe("ended");
  });

  it("lists every mistake at once", () => {
    const fields = promotionProblems(
      draft({ headline: " ", style: "course", courseId: null, startsAt: iso(DAY), endsAt: iso(0), href: "javascript:alert(1)" }),
    ).map((problem) => problem.field);
    expect(fields).toEqual(expect.arrayContaining(["headline", "courseId", "endsAt", "href"]));
  });

  it("allows at most three offers, each with a title", () => {
    const offer = { title: "One", note: "" };
    expect(promotionProblems(draft({ offers: [offer, offer, offer, offer] })).map((p) => p.field)).toContain("offers");
    expect(promotionProblems(draft({ offers: [{ title: "", note: "x" }] })).map((p) => p.field)).toContain("offers");
    expect(promotionProblems(draft({ offers: [offer, offer, offer] }))).toEqual([]);
  });
});

describe("promotions", () => {
  it("only admins can manage them", () => {
    expect(() => listPromotions(contextFor(db, "meera"))).toThrow();
    expect(() => savePromotion(contextFor(db, "kabir"), draft())).toThrow();
    expect(listPromotions(contextFor(db, "jai")).length).toBeGreaterThan(0);
  });

  it("shows visitors the live ones for a place, highest priority first", () => {
    const admin = contextFor(db, "jai");
    db.promotions = [];
    savePromotion(admin, draft({ headline: "Low", priority: 10 }));
    savePromotion(admin, draft({ headline: "High", priority: 90 }));
    savePromotion(admin, draft({ headline: "Later", startsAt: iso(DAY) }));
    savePromotion(admin, draft({ headline: "Elsewhere", placement: "courses" }));
    const live = listLivePromotions(contextFor(db, null), { placement: "dashboard" }).map((row) => row.headline);
    expect(live).toEqual(["High", "Low"]);
  });

  it("links a course promotion to its course and drops it when the course is off sale", () => {
    const admin = contextFor(db, "jai");
    db.promotions = [];
    const course = courseBySlug(db, "sql-for-people-who-report-numbers");
    savePromotion(admin, draft({ style: "course", courseId: course.id, href: "" }));
    const [shown] = listLivePromotions(contextFor(db, null), { placement: "dashboard" });
    expect(shown?.href).toBe(`/courses/${course.slug}`);
    expect(shown?.course?.title).toBe(course.title);
    course.status = "archived";
    expect(listLivePromotions(contextFor(db, null), { placement: "dashboard" })).toEqual([]);
  });

  it("keeps offers only on campaigns, and writes every change to the audit log", () => {
    const admin = contextFor(db, "jai");
    const { id } = savePromotion(admin, draft({ style: "announcement", offers: [{ title: "Stray", note: "" }] }));
    expect(db.promotions.find((row) => row.id === id)?.offers).toEqual([]);
    setPromotionActive(admin, { id, active: false });
    deletePromotion(admin, { id });
    expect(db.promotions.some((row) => row.id === id)).toBe(false);
    expect(db.auditLog.slice(0, 3).map((row) => row.action)).toEqual(["Deleted promotion", "Switched promotion off", "Added promotion"]);
  });

  it("refuses to save what the form would refuse", () => {
    expect(() => savePromotion(contextFor(db, "jai"), draft({ headline: "" }))).toThrow(/headline/);
  });
});
