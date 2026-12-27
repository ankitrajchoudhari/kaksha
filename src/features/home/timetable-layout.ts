import { classStatus, type ClassStatus } from "@/domain/schedule";
import { DAY, istDate } from "@/domain/time";
import type { CourseSummary } from "@/services/catalog";

export const WEEKS_SHOWN = 8;

const saturdayOf = (iso: string) => {
  const day = Date.parse(`${istDate(iso)}T00:00:00Z`);
  return day - ((new Date(day).getUTCDay() + 1) % 7) * DAY;
};

export interface TimetableRow {
  course: CourseSummary;
  /** For a running course, its live or next class; otherwise its first class. */
  startsAt: string;
  column: number;
  span: number;
  /** Began before the first weekend shown, so its bar starts at the left edge. */
  running: boolean;
  status: ClassStatus;
}


/** Turns course dates into columns: one per weekend, starting with the coming one. */
export function layOut(courses: CourseSummary[], now: number) {
  // Five days on is always inside the week of the coming (or current) weekend.
  const first = saturdayOf(new Date(now + 5 * DAY).toISOString());
  const weekends = Array.from({ length: WEEKS_SHOWN }, (_, i) => new Date(first + i * 7 * DAY).toISOString());
  const rows = courses.flatMap((course): TimetableRow[] => {
    if (!course.startsAt || !course.endsAt) return [];
    const from = Math.round((saturdayOf(course.startsAt) - first) / (7 * DAY));
    const to = Math.round((saturdayOf(course.endsAt) - first) / (7 * DAY));
    if (to < 0 || from >= WEEKS_SHOWN) return [];
    const column = Math.max(0, from);
    const running = from < 0;
    const startsAt = running ? (course.currentStartsAt ?? course.startsAt) : course.startsAt;
    return [{ course, startsAt, column, span: Math.min(WEEKS_SHOWN - 1, to) - column + 1, running, status: classStatus(course, now) }];
  });
  return { weekends, rows };
}

/**
 * What fits on a calendar bar. One weekend is too narrow for anything but the title and price.
 * Two weekends fit the date and time, but only without the picture, or "am" wraps onto a line
 * of its own.
 */
export const barParts = (span: number) => ({
  art: span >= 3,
  when: span >= 2,
  arrow: span >= 2,
  smallTitle: span === 1,
});
