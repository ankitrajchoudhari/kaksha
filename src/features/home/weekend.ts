import { classStatus } from "@/domain/schedule";
import { DAY, istDate, istToUtc, ms } from "@/domain/time";
import { formatDayMonth, formatWeekday } from "@/lib/format";
import type { CourseSummary } from "@/services/catalog";

export interface WeekendClass {
  course: CourseSummary;
  startsAt: string;
  endsAt: string;
  status: "upcoming" | "live" | "ended";
}

export interface WeekendDay {
  /** YYYY-MM-DD in India. */
  date: string;
  /** "Saturday 2 Jan" */
  label: string;
  classes: WeekendClass[];
}

/** The Saturday and Sunday to show: the coming weekend, or today's if it is already the weekend in India. */
export function weekendDates(now: number): [saturday: string, sunday: string] {
  // Five days on is always inside the week that begins with that Saturday.
  const day = Date.parse(`${istDate(new Date(now + 5 * DAY).toISOString())}T00:00:00Z`);
  const saturday = day - ((new Date(day).getUTCDay() + 1) % 7) * DAY;
  const text = (at: number) => new Date(at).toISOString().slice(0, 10);
  return [text(saturday), text(saturday + DAY)];
}

const NAMES = ["Saturday", "Sunday"];

/**
 * Both days with every class on them, earliest first. A course can hold dozens of classes and
 * only a few fall on this weekend, so each is placed with plain arithmetic on its start time
 * (India has no clock changes) and dates are only written out for the two headings.
 */
export function weekendTimetable(courses: CourseSummary[], now: number): WeekendDay[] {
  const dates = weekendDates(now);
  const from = ms(istToUtc(dates[0], "00:00"));
  const days = dates.map((date, index): WeekendDay => ({ date, label: `${NAMES[index]} ${formatDayMonth(istToUtc(date, "12:00"))}`, classes: [] }));
  for (const course of courses) {
    for (const { startsAt, endsAt } of course.classTimes) {
      const start = ms(startsAt);
      const day = days[Math.floor((start - from) / DAY)];
      if (day) day.classes.push({ course, startsAt, endsAt, status: now >= ms(endsAt) ? "ended" : now >= start ? "live" : "upcoming" });
    }
  }
  for (const day of days) day.classes.sort((a, b) => ms(a.startsAt) - ms(b.startsAt));
  return days;
}

/** Courses with a class on at this moment, whatever day it is. */
export const onNow = (courses: CourseSummary[], now: number) => courses.filter((course) => classStatus(course, now) === "live");

/** "Starts Sat 2 Jan" */
export const startsOn = (iso: string) => `Starts ${formatWeekday(iso).replace(",", "")}`;
