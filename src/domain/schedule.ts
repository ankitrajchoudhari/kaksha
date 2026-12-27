import { DAY, HOUR, hoursBetween, istToUtc, ms } from "./time";
import type { IsoDate, Session, Settings } from "./types";

export interface SessionSlot {
  startsAt: string;
  endsAt: string;
}

export interface WeekendScheduleInput {
  startDate: string;
  endDate: string;
  time: string;
  durationHours: number;
  /** 0 is Sunday, 6 is Saturday. */
  weekdays?: number[];
}

/** Every matching day from start to end, both included. */
export function generateSchedule({
  startDate,
  endDate,
  time,
  durationHours,
  weekdays = [6, 0],
}: WeekendScheduleInput): SessionSlot[] {
  const slots: SessionSlot[] = [];
  const last = Date.parse(`${endDate}T00:00:00Z`);
  for (let day = Date.parse(`${startDate}T00:00:00Z`); day <= last; day += DAY) {
    const date = new Date(day);
    if (!weekdays.includes(date.getUTCDay())) continue;
    const startsAt = istToUtc(date.toISOString().slice(0, 10), time);
    slots.push({ startsAt, endsAt: new Date(ms(startsAt) + durationHours * HOUR).toISOString() });
  }
  return slots;
}

export const totalHours = (sessions: SessionSlot[]) =>
  sessions.reduce((total, session) => total + hoursBetween(session.startsAt, session.endsAt), 0);

export const byStart = (a: SessionSlot, b: SessionSlot) => ms(a.startsAt) - ms(b.startsAt);

/** Where a session stands right now, seen from the learner's side of the Join button. */
export type SessionPhase = "upcoming" | "open" | "live" | "ended";

export function sessionPhase(
  session: SessionSlot,
  now: number,
  settings: Pick<Settings, "joinWindowMinutesBefore">,
): SessionPhase {
  const start = ms(session.startsAt);
  if (now >= ms(session.endsAt)) return "ended";
  if (now >= start) return "live";
  if (now >= start - settings.joinWindowMinutesBefore * 60_000) return "open";
  return "upcoming";
}

export const canJoin = (phase: SessionPhase) => phase === "open" || phase === "live";

export const nextSession = <T extends Session>(sessions: T[], now: number): T | undefined =>
  sessions.filter((session) => ms(session.endsAt) > now).sort(byStart)[0];

export type CourseRun = "upcoming" | "ongoing" | "finished";

/** Where a course is in its life, from its first and last class. */
export function courseRun(startsAt: IsoDate | null, endsAt: IsoDate | null, now: number): CourseRun {
  if (!startsAt || ms(startsAt) > now) return "upcoming";
  if (endsAt && ms(endsAt) <= now) return "finished";
  return "ongoing";
}

/**
 * live: a class is on right now. between: the course has begun and its next class is still to
 * come. upcoming: it hasn't started. finished: every class has ended. "On now" means live only.
 */
export type ClassStatus = "live" | "between" | "upcoming" | "finished";

/** From the course's first class and its current one (the class on now, or else the next). */
export function classStatus(
  course: { startsAt: IsoDate | null; currentStartsAt: IsoDate | null; currentEndsAt: IsoDate | null },
  now: number,
): ClassStatus {
  const started = course.startsAt !== null && ms(course.startsAt) <= now;
  if (!course.currentStartsAt || !course.currentEndsAt) return started ? "finished" : "upcoming";
  if (ms(course.currentStartsAt) <= now && now < ms(course.currentEndsAt)) return "live";
  return started ? "between" : "upcoming";
}
