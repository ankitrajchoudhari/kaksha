import { beforeEach, describe, expect, it } from "vitest";
import { DAY, HOUR, ms } from "@/domain/time";
import { signUp } from "@/services/accounts";
import { cancelCourse, decideCourse, getOverview } from "@/services/admin";
import { getCoursePage, listCatalog } from "@/services/catalog";
import { NO_FILTERS } from "@/services/catalog-filters";
import { revokeCertificate, verifyCertificate } from "@/services/certificates";
import type { Database } from "@/services/context";
import { enroll, getQuote, grantComplimentary } from "@/services/enrollment";
import { runDueJobs } from "@/services/jobs";
import { getCourseRoom, redeemJoinPass } from "@/services/learning";
import { addRecording, saveCourse, submitCourse } from "@/services/teaching";
import { balanceFor, settlePayment, startRecharge } from "@/services/wallet";
import { contextFor, courseBySlug, freshDb, NOW } from "./helpers";

let db: Database;
beforeEach(() => {
  db = freshDb();
});

const THREATS = "threat-modelling-for-web-teams";
const SQL = "sql-for-people-who-report-numbers";
const AUDIT = "internal-audit-for-iso-27001";

describe("recharge", () => {
  it("credits once and issues one invoice, even when the gateway calls twice", () => {
    const ctx = contextFor(db, "meera");
    const before = balanceFor(ctx, "usr_meera");
    const invoices = db.invoices.length;
    const { orderId } = startRecharge(ctx);
    const event = { orderId, gatewayPaymentId: "rzp_1", method: "UPI", outcome: "captured" as const };
    expect(settlePayment(ctx, event).credited).toBe(true);
    expect(settlePayment(ctx, event).credited).toBe(false);
    expect(balanceFor(ctx, "usr_meera")).toBe(before + 1000);
    expect(db.invoices).toHaveLength(invoices + 1);
  });
  it("adds nothing when the payment fails", () => {
    const ctx = contextFor(db, "meera");
    const before = balanceFor(ctx, "usr_meera");
    const { orderId } = startRecharge(ctx);
    settlePayment(ctx, { orderId, gatewayPaymentId: "", method: "Card", outcome: "failed" });
    expect(balanceFor(ctx, "usr_meera")).toBe(before);
    expect(db.emailLog[0]?.template).toBe("recharge_failed");
  });
  it("numbers invoices in order without gaps", () => {
    const numbers = db.invoices.map((row) => Number(row.number.split("-")[2]));
    expect(numbers).toEqual(numbers.map((_, index) => index + 1));
  });
});

describe("enrolment", () => {
  it("charges 225 through the partner's link and emails the partner", () => {
    const ctx = contextFor(db, "meera");
    const course = courseBySlug(db, SQL);
    course.priceCoins = 250;
    const before = balanceFor(ctx, "usr_meera");
    enroll(ctx, { courseId: course.id, code: "ptr-4xw8hb", certificateName: "Meera K" });
    expect(balanceFor(ctx, "usr_meera")).toBe(before - 225);
    expect(db.emailLog.some((mail) => mail.template === "partner_link_used" && !mail.body.includes("Meera"))).toBe(true);
  });
  it("ignores a code made for another course", () => {
    const quote = getQuote(contextFor(db, "meera"), { courseId: courseBySlug(db, SQL).id, code: "PTR-7K3M9Q" });
    expect(quote).toMatchObject({ price: 200, codeApplied: false });
    expect(quote.codeNote).toContain("different workshop");
  });
  it("refuses when coins are short, the class is full or the learner is already in", () => {
    const course = courseBySlug(db, SQL);
    const input = { courseId: course.id, code: "", certificateName: "X" };
    expect(() => enroll(contextFor(db, "kabir"), input)).toThrow(/enough coins/);
    expect(() => enroll(contextFor(db, "nasreen"), input)).toThrow(/already enrolled/);
    course.maxSeats = 2;
    expect(() => enroll(contextFor(db, "meera"), input)).toThrow(/full/);
  });
  it("enrols invited people when they sign up, for free", () => {
    const course = courseBySlug(db, SQL);
    grantComplimentary(contextFor(db, "jai"), { emails: ["new@x.test"], courseId: course.id, reason: "Guest" });
    const { userId } = signUp(contextFor(db, null), { name: "New Person", email: "New@x.test", password: "longenough" });
    expect(db.enrollments.at(-1)).toMatchObject({ userId, source: "complimentary", coinsCharged: 0 });
  });
  it("returns the coins when a course is cancelled", () => {
    const before = balanceFor(contextFor(db, null), "usr_meera");
    cancelCourse(contextFor(db, "jai"), { id: courseBySlug(db, THREATS).id, reason: "Instructor ill" });
    expect(balanceFor(contextFor(db, null), "usr_meera")).toBe(before + 250);
  });
});

describe("classes", () => {
  it("records attendance only inside the join window and never leaks the Meet link", () => {
    const course = courseBySlug(db, THREATS);
    const live = db.sessions.find((row) => row.courseId === course.id && ms(row.startsAt) < NOW && ms(row.endsAt) > NOW)!;
    const pass = db.joinPasses.find((row) => row.sessionId === live.id && row.userId === "usr_meera")!;
    const early = redeemJoinPass(contextFor(db, null, ms(live.startsAt) - 2 * HOUR), { token: pass.token });
    expect(early.meetLink).toBeNull();
    const joined = redeemJoinPass(contextFor(db, null), { token: pass.token });
    redeemJoinPass(contextFor(db, null), { token: pass.token });
    expect(joined.meetLink).toBe(live.meetLink);
    expect(db.attendance.filter((row) => row.sessionId === live.id)).toMatchObject([{ userId: "usr_meera", joinCount: 2 }]);
    expect(JSON.stringify(getCoursePage(contextFor(db, null), { slug: THREATS }))).not.toContain("meet.example");
    expect(JSON.stringify(getCourseRoom(contextFor(db, "meera"), { slug: THREATS }))).not.toContain("meet.example");
  });
  it("keeps the room shut to people who aren't enrolled", () => {
    expect(() => getCourseRoom(contextFor(db, "meera"), { slug: SQL })).toThrow(/Enrol/);
  });
  it("expires recordings 30 days after the class", () => {
    runDueJobs(contextFor(db, null, NOW + 40 * DAY));
    expect(db.recordings.every((row) => row.status === "expired")).toBe(true);
    const ended = db.sessions.find((row) => row.courseId === courseBySlug(db, AUDIT).id)!;
    addRecording(contextFor(db, "kabir"), { sessionId: ended.id });
    expect(ms(db.recordings.at(-1)!.availableUntil) - ms(ended.startsAt)).toBe(30 * DAY);
  });
  it("sends each reminder once", () => {
    const next = db.sessions.filter((row) => row.courseId === courseBySlug(db, SQL).id)[0]!;
    const at = ms(next.startsAt) - 23 * HOUR;
    expect(runDueJobs(contextFor(db, null, at)).reminders).toBeGreaterThan(0);
    expect(runDueJobs(contextFor(db, null, at + 60_000)).reminders).toBe(0);
  });
});

describe("certificates", () => {
  it("went to the learner with 6 of 8 classes and not the one with 5", () => {
    const course = courseBySlug(db, AUDIT);
    expect(course.status).toBe("completed");
    expect(db.certificates.map((row) => row.userId)).toEqual(["usr_meera"]);
  });
  it("shows valid, then revoked, and nothing for an unknown ID", () => {
    const code = db.certificates[0]!.publicCode;
    const anyone = contextFor(db, null);
    expect(verifyCertificate(anyone, { code })?.status).toBe("valid");
    revokeCertificate(contextFor(db, "jai"), { id: db.certificates[0]!.id, reason: "Wrong person" });
    expect(verifyCertificate(anyone, { code })?.status).toBe("revoked");
    expect(verifyCertificate(anyone, { code: "CERT-0" })).toBeNull();
  });
});

describe("approval", () => {
  it("hides a submitted course until an admin approves it, then creates Meet links", async () => {
    const course = courseBySlug(db, "python-for-auditors");
    const listed = () => listCatalog(contextFor(db, null), NO_FILTERS).courses.some((row) => row.id === course.id);
    for (const row of db.sessions.filter((session) => session.courseId === course.id)) row.meetLink = "";
    expect(listed()).toBe(false);
    expect(() => getCoursePage(contextFor(db, null), { slug: course.slug })).toThrow();
    await expect(decideCourse(contextFor(db, "kabir"), { id: course.id, decision: "approved", comment: "", cpeCredits: 16 })).rejects.toThrow(/access/);
    await decideCourse(contextFor(db, "jai"), { id: course.id, decision: "approved", comment: "", cpeCredits: 16 });
    expect(listed()).toBe(true);
    expect(db.sessions.filter((row) => row.courseId === course.id).every((row) => row.meetLink)).toBe(true);
  });
  it("needs a reason to reject, and a complete form to submit", async () => {
    const course = courseBySlug(db, "python-for-auditors");
    await expect(decideCourse(contextFor(db, "jai"), { id: course.id, decision: "rejected", comment: " ", cpeCredits: 0 })).rejects.toThrow(/why/);
    await decideCourse(contextFor(db, "jai"), { id: course.id, decision: "changes_requested", comment: "Add topics", cpeCredits: 0 });
    saveCourse(contextFor(db, "fatima"), { id: course.id, content: { ...course, modules: [] }, sessions: [] });
    expect(() => submitCourse(contextFor(db, "fatima"), { id: course.id })).toThrow(/required/);
  });
  it("keeps admin figures away from learners", () => {
    expect(() => getOverview(contextFor(db, "meera"))).toThrow(/access/);
    expect(getOverview(contextFor(db, "jai")).coinsSold).toBe(4000);
  });
});
