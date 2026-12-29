import { describe, expect, it } from "vitest";
import { classStatus } from "@/domain/schedule";
import { istDate, MINUTE } from "@/domain/time";
import { onNow, startsOn, weekendTimetable } from "@/features/home/weekend";
import { listCatalog } from "@/services/catalog";
import { NO_FILTERS } from "@/services/catalog-filters";
import { contextFor, freshDb, NOW } from "./helpers";

const at = (iso: string) => Date.parse(iso);
const coursesAt = (now: number) => listCatalog(contextFor(freshDb(), null, now), NO_FILTERS).courses;
const heads = (iso: string) => weekendTimetable([], at(iso)).map((day) => day.label);

describe("home timetable heads", () => {
  const weekend = ["Saturday 2 Jan", "Sunday 3 Jan"];

  it.each([
    ["Mon 28 Dec", "2026-12-28T10:00:00+05:30"],
    ["Fri 1 Jan", "2027-01-01T23:59:00+05:30"],
    ["Sat 2 Jan", "2027-01-02T00:00:00+05:30"],
    ["Sun 3 Jan", "2027-01-03T23:59:00+05:30"],
  ])("names the day and date on %s", (_, now) => {
    expect(heads(now)).toEqual(weekend);
  });

  it("moves on when Monday begins in India", () => {
    expect(heads("2027-01-04T00:00:00+05:30")).toEqual(["Saturday 9 Jan", "Sunday 10 Jan"]);
  });
});

describe("home timetable classes", () => {
  it("puts every class under its own day, earliest first, with how it stands now", () => {
    const now = at("2026-12-26T00:00:00Z");
    const days = weekendTimetable(coursesAt(now), now);
    expect(days.flatMap((day) => day.classes).length).toBeGreaterThan(0);
    for (const day of days) {
      const starts = day.classes.map((item) => item.startsAt);
      expect(starts).toEqual([...starts].sort());
      for (const item of day.classes) {
        expect(istDate(item.startsAt)).toBe(day.date);
        expect(item.status).toBe("upcoming");
      }
    }
    const [first] = days.flatMap((day) => day.classes);
    const statusAt = (time: number) => weekendTimetable(coursesAt(now), time).flatMap((day) => day.classes).find((item) => item.startsAt === first!.startsAt)!.status;
    expect(statusAt(at(first!.startsAt))).toBe("live");
    expect(statusAt(at(first!.endsAt))).toBe("ended");
  });

  it("says On now only while a class is really on", () => {
    const live = onNow(coursesAt(NOW), NOW);
    expect(live.length).toBeGreaterThan(0);
    // Three hours on, the class that was live has ended and the next one is days away.
    const later = NOW + 3 * 60 * MINUTE;
    const stillOn = onNow(listCatalog(contextFor(freshDb(), null, later), NO_FILTERS).courses, later).map((course) => course.id);
    for (const course of live) expect(stillOn).not.toContain(course.id);
  });
});

describe("start dates", () => {
  it("writes the start without a comma after the day", () => {
    expect(startsOn("2027-01-02T04:30:00Z")).toBe("Starts Sat 2 Jan");
  });
});

describe("on now, between classes and finished", () => {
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

  it("has no current class once every class has ended", () => {
    for (const row of coursesAt(NOW + 400 * 24 * 60 * MINUTE)) expect(row.currentStartsAt).toBeNull();
  });
});
