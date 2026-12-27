import { describe, expect, it } from "vitest";
import { classStatus } from "@/domain/schedule";
import { MINUTE } from "@/domain/time";
import { barParts, layOut } from "@/features/home/timetable-layout";
import { formatTime } from "@/lib/format";
import { listCatalog } from "@/services/catalog";
import { NO_FILTERS } from "@/services/catalog-filters";
import { contextFor, freshDb, NOW } from "./helpers";

describe("home timetable", () => {
  it("shows a running course at its live class time, not its first class time", () => {
    const db = freshDb();
    const { courses } = listCatalog(contextFor(db, null), NO_FILTERS);
    const running = layOut(courses, NOW).rows.filter((row) => row.running);
    expect(running.length).toBeGreaterThan(0);
    for (const row of running) {
      const live = new Date(NOW - 20 * MINUTE).toISOString();
      expect(row.startsAt).toBe(live);
      expect(row.startsAt).not.toBe(row.course.startsAt);
      expect(formatTime(row.startsAt)).toBe(formatTime(live));
    }
  });

  it("keeps an upcoming course at its first class time", () => {
    const db = freshDb();
    const { courses } = listCatalog(contextFor(db, null), NO_FILTERS);
    const upcoming = layOut(courses, NOW).rows.filter((row) => !row.running);
    expect(upcoming.length).toBeGreaterThan(0);
    for (const row of upcoming) expect(row.startsAt).toBe(row.course.startsAt);
  });

  it("falls back to the first class when every class has ended", () => {
    const db = freshDb();
    const late = NOW + 400 * 24 * 60 * MINUTE;
    const { courses } = listCatalog(contextFor(db, null, late), NO_FILTERS);
    for (const course of courses) expect(course.currentStartsAt).toBeNull();
  });
});

describe("timetable bar contents", () => {
  it("drops the picture on one- and two-weekend bars so the time stays on one line", () => {
    expect(barParts(1)).toEqual({ art: false, when: false, arrow: false, smallTitle: true });
    expect(barParts(2)).toEqual({ art: false, when: true, arrow: true, smallTitle: false });
    expect(barParts(3)).toEqual({ art: true, when: true, arrow: true, smallTitle: false });
    expect(barParts(8).art).toBe(true);
  });

  it("gives Cloud bills, explained a two-weekend bar, which now has no picture", () => {
    const { courses } = listCatalog(contextFor(freshDb(), null), NO_FILTERS);
    const row = layOut(courses, NOW).rows.find((item) => item.course.title === "Cloud bills, explained");
    expect(row?.span).toBe(2);
    expect(barParts(row!.span).art).toBe(false);
  });
});

describe("on now, between classes and finished", () => {
  const at = (iso: string) => Date.parse(iso);
  const course = {
    startsAt: "2026-12-05T04:30:00Z",
    currentStartsAt: "2026-12-26T04:30:00Z",
    currentEndsAt: "2026-12-26T06:30:00Z",
  };

  it("says live only from a class's start up to, not including, its end", () => {
    expect(classStatus(course, at("2026-12-26T04:30:00Z"))).toBe("live");
    expect(classStatus(course, at("2026-12-26T06:29:59Z"))).toBe("live");
    expect(classStatus(course, at("2026-12-26T06:30:00Z"))).not.toBe("live");
  });

  it("says between when the course began weeks ago but no class is on", () => {
    expect(classStatus(course, at("2026-12-23T10:00:00Z"))).toBe("between");
  });

  it("says upcoming before the first class and finished after the last", () => {
    expect(classStatus({ ...course, currentStartsAt: course.startsAt, currentEndsAt: "2026-12-05T06:30:00Z" }, at("2026-12-01T00:00:00Z"))).toBe("upcoming");
    expect(classStatus({ ...course, currentStartsAt: null, currentEndsAt: null }, at("2027-02-01T00:00:00Z"))).toBe("finished");
    expect(classStatus({ startsAt: null, currentStartsAt: null, currentEndsAt: null }, NOW)).toBe("upcoming");
  });

  it("marks the timetable row live during a class and between after it, never On now between classes", () => {
    const db = freshDb();
    const live = layOut(listCatalog(contextFor(db, null), NO_FILTERS).courses, NOW).rows.filter((row) => row.status === "live");
    expect(live.length).toBeGreaterThan(0);

    // Three hours on, the class that was live has ended and the next one is days away.
    const later = NOW + 3 * 60 * MINUTE;
    const rows = layOut(listCatalog(contextFor(db, null, later), NO_FILTERS).courses, later).rows;
    for (const { course } of live) {
      const row = rows.find((item) => item.course.id === course.id)!;
      expect(row.running).toBe(true);
      expect(row.status).toBe("between");
      expect(Date.parse(row.startsAt)).toBeGreaterThan(later);
    }
  });

  it("marks a course finished in the week its last class ends", () => {
    const db = freshDb();
    const [first] = listCatalog(contextFor(db, null), NO_FILTERS).courses.filter((item) => item.endsAt);
    const after = Date.parse(first!.endsAt!) + MINUTE;
    const row = layOut(listCatalog(contextFor(db, null, after), NO_FILTERS).courses, after).rows.find((item) => item.course.id === first!.id);
    expect(row?.status).toBe("finished");
  });
});
