import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDemoClient } from "@/data/demo/demo-client";
import { isPictureAddress } from "@/domain/pictures";
import type { CourseContent } from "@/domain/types";
import { badgeFor } from "@/features/home/product-card";
import { courseFacts } from "@/features/courses/course-facts";
import { getUserDetail } from "@/services/accounts";
import { listCourses, publishCourse } from "@/services/admin";
import { listBudgets, saveBudget } from "@/services/budgets";
import { getCoursePage } from "@/services/catalog";
import { feedbackState, listFeedback, listPublicFeedback, sendFeedback, setFeedbackPublished } from "@/services/feedback";
import { setCourseBanner } from "@/services/promotions";
import { createCourse, saveCourse } from "@/services/teaching";
import { contextFor, freshDb, NOW } from "./helpers";

const db = freshDb();
const adminId = db.users.find((user) => user.roles.includes("admin"))!.id.replace("usr_", "");
const lastEnd = (courseId: string, from = db) => from.sessions.filter((row) => row.courseId === courseId).map((row) => row.endsAt).sort().at(-1)!;
/** Someone on a workshop whose classes are not over yet, and the moment they will be. */
const place = db.enrollments.find((row) => row.status === "active" && Date.parse(lastEnd(row.courseId)) > NOW)!;
const learner = place.userId.replace("usr_", "");
const after = Date.parse(lastEnd(place.courseId)) + 1;
const answer = { courseId: place.courseId, stars: 4, text: "  Clear and useful  ", mayPublish: true };

describe("feedback", () => {
  it("opens when the last class has ended, and only for people on the workshop", () => {
    const fresh = freshDb();
    expect(feedbackState(contextFor(fresh, learner), place.userId, place.courseId).open).toBe(false);
    expect(() => sendFeedback(contextFor(fresh, learner), answer)).toThrow(/last class/);
    expect(feedbackState(contextFor(fresh, learner, after), place.userId, place.courseId).open).toBe(true);
    fresh.enrollments = fresh.enrollments.filter((row) => row.userId !== place.userId);
    expect(() => sendFeedback(contextFor(fresh, learner, after), answer)).toThrow(/took this workshop/);
  });

  it("goes live with one button, and comes off when the learner changes it", () => {
    const fresh = freshDb();
    const live = () => listPublicFeedback(contextFor(fresh, null, after), {}).map((row) => row.text);
    sendFeedback(contextFor(fresh, learner, after), answer);
    expect(live()).not.toContain("Clear and useful");
    const row = listFeedback(contextFor(fresh, adminId, after)).find((item) => item.userId === place.userId)!;
    setFeedbackPublished(contextFor(fresh, adminId, after), { id: row.id, published: true });
    expect(live()).toContain("Clear and useful");
    expect(Object.keys(listPublicFeedback(contextFor(fresh, null, after), {})[0]!).sort()).toEqual(["course", "id", "name", "stars", "text"]);
    sendFeedback(contextFor(fresh, learner, after), { ...answer, stars: 2 });
    expect(live()).not.toContain("Clear and useful");
    expect(fresh.feedback.filter((item) => item.userId === place.userId)).toHaveLength(1);
  });

  it("never publishes what a learner asked to keep private, and learners can't publish", () => {
    const fresh = freshDb();
    sendFeedback(contextFor(fresh, learner, after), { ...answer, mayPublish: false });
    const { id } = fresh.feedback.find((item) => item.userId === place.userId)!;
    expect(() => setFeedbackPublished(contextFor(fresh, adminId, after), { id, published: true })).toThrow(/not to show/);
    expect(() => setFeedbackPublished(contextFor(fresh, learner, after), { id, published: true })).toThrow();
    expect(() => listFeedback(contextFor(fresh, learner, after))).toThrow();
  });

  it("counts every answer in the rating, also the ones an admin didn't publish", () => {
    const fresh = freshDb();
    sendFeedback(contextFor(fresh, learner, after), { ...answer, stars: 2, mayPublish: false });
    const { slug } = fresh.courses.find((course) => course.id === place.courseId)!;
    const page = getCoursePage(contextFor(fresh, null, after), { slug });
    expect(page.rating).toEqual({ average: 2, count: 1 });
    expect(courseFacts(page).aggregateRating).toMatchObject({ ratingValue: 2, ratingCount: 1 });
  });
});

describe("budgets", () => {
  it("adds up what was spent and what came in", () => {
    const fresh = freshDb();
    const admin = contextFor(fresh, adminId);
    saveBudget(admin, { courseId: place.courseId, plannedInr: 5000, items: [{ label: " Fee ", amountInr: 3000 }, { label: "Ads", amountInr: 500 }] });
    const row = listBudgets(admin).find((item) => item.id === place.courseId)!;
    expect(row).toMatchObject({ plannedInr: 5000, spentInr: 3500, resultInr: row.incomeInr - 3500 });
    expect(() => saveBudget(admin, { courseId: place.courseId, plannedInr: -1, items: [] })).toThrow(/below zero/);
    expect(() => listBudgets(contextFor(fresh, "kabir"))).toThrow();
  });
});

describe("an admin adds a workshop", () => {
  it("publishes it in one step with its picture, and puts it on the home banner", async () => {
    const fresh = freshDb();
    const admin = contextFor(fresh, adminId);
    const { id } = createCourse(admin);
    const made = fresh.courses.find((course) => course.id === id)!;
    expect(made.instructorIds).toEqual([]);
    await expect(publishCourse(admin, { id, onBanner: true })).rejects.toThrow();

    const model = fresh.courses.find((course) => course.status === "approved")!;
    const content = { ...model, title: "A new one", coverUrl: "data:image/webp;base64,AAAA" } as CourseContent;
    const { id: _id, slug: _slug, status: _status, createdBy: _by, ...clean } = content as CourseContent & Record<string, unknown>;
    const sessions = fresh.sessions.filter((row) => row.courseId === model.id).map(({ title, startsAt, endsAt }) => ({ title, startsAt, endsAt }));
    saveCourse(admin, { id, content: clean as unknown as CourseContent, sessions });
    await publishCourse(admin, { id, onBanner: true });
    const row = () => listCourses(admin).find((course) => course.id === id)!;
    expect(row()).toMatchObject({ status: "approved", onBanner: true, coverUrl: "data:image/webp;base64,AAAA" });
    setCourseBanner(admin, { courseId: id, on: false });
    expect(row().onBanner).toBe(false);
  });

  it("refuses pictures that can hold a script", () => {
    for (const bad of ["data:image/svg+xml;base64,AAAA", "javascript:alert(1)", "//evil.example/a.png", "http://a.example/a.png"]) expect(isPictureAddress(bad)).toBe(false);
    for (const good of ["/images/a.webp", "https://a.example/a.png", "data:image/jpeg;base64,AAAA"]) expect(isPictureAddress(good)).toBe(true);
  });
});

it("shows staff one person's workshops and payments, and nobody else", () => {
  expect(getUserDetail(contextFor(db, adminId), { userId: place.userId }).courses.map((course) => course.id)).toContain(place.courseId);
  expect(() => getUserDetail(contextFor(db, learner), { userId: place.userId })).toThrow();
});

it("only claims what is true on a card", () => {
  const startsAt = new Date(NOW + 30 * 86_400_000).toISOString();
  expect(badgeFor({ seatsLeft: 3, rating: null, startsAt }, NOW)).toBe("Few seats left");
  expect(badgeFor({ seatsLeft: null, rating: { average: 5, count: 1 }, startsAt }, NOW)).toBeNull();
  expect(badgeFor({ seatsLeft: null, rating: { average: 4.6, count: 5 }, startsAt }, NOW)).toBe("Top rated");
});

describe("two sites, two logins", () => {
  beforeEach(() => {
    const items = new Map<string, string>();
    vi.stubGlobal("localStorage", { getItem: (key: string) => items.get(key) ?? null, setItem: (key: string, value: string) => void items.set(key, value), removeItem: (key: string) => void items.delete(key) });
    vi.stubGlobal("window", { location: { origin: "https://kaksha.test" } });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("keeps staff out of the learners' site and learners out of the admin site", async () => {
    const [site, admin] = [createDemoClient("site"), createDemoClient("admin")];
    await expect(site.logIn({ email: "admin@kaksha.demo", password: "x" })).rejects.toThrow();
    await expect(admin.logIn({ email: "learner@kaksha.demo", password: "x" })).rejects.toThrow();
    await admin.logIn({ email: "admin@kaksha.demo", password: "x" });
    expect((await site.query("account.me", undefined)).user).toBeNull();
    await site.logIn({ email: "learner@kaksha.demo", password: "x" });
    await admin.logOut();
    expect((await site.query("account.me", undefined)).user?.email).toBe("learner@kaksha.demo");
  });
});
