import type { IsoDate } from "./types";

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

/** India has no daylight saving, so a fixed offset is always right. */
const IST_OFFSET = "+05:30";
const IST_OFFSET_MS = 5.5 * HOUR;

export const ms = (iso: IsoDate) => Date.parse(iso);
export const addMs = (iso: IsoDate, amount: number): IsoDate => new Date(ms(iso) + amount).toISOString();

/** "2027-01-09" and "10:00" in India → the UTC instant. */
export const istToUtc = (date: string, time: string): IsoDate =>
  new Date(`${date}T${time}:00${IST_OFFSET}`).toISOString();

/** The calendar date in India at a given instant, as YYYY-MM-DD. */
export const istDate = (iso: IsoDate): string => new Date(ms(iso) + IST_OFFSET_MS).toISOString().slice(0, 10);

/** The wall-clock time in India at a given instant, as HH:MM. */
export const istTime = (iso: IsoDate): string => new Date(ms(iso) + IST_OFFSET_MS).toISOString().slice(11, 16);

export const hoursBetween = (start: IsoDate, end: IsoDate) => (ms(end) - ms(start)) / HOUR;
