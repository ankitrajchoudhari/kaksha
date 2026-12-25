import type { IsoDate } from "@/domain/types";

const ist = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...options });

const FORMATS = {
  date: ist({ day: "numeric", month: "short", year: "numeric" }),
  dayMonth: ist({ day: "numeric", month: "short" }),
  weekday: ist({ weekday: "short", day: "numeric", month: "short" }),
  time: ist({ hour: "numeric", minute: "2-digit", hour12: true }),
  month: ist({ month: "long", year: "numeric" }),
};

const using = (format: Intl.DateTimeFormat) => (iso: IsoDate) => format.format(new Date(iso));

export const formatDate = using(FORMATS.date);
export const formatDayMonth = using(FORMATS.dayMonth);
export const formatWeekday = using(FORMATS.weekday);
export const formatTime = using(FORMATS.time);
export const formatMonth = using(FORMATS.month);
export const formatDateTime = (iso: IsoDate) => `${formatWeekday(iso)}, ${formatTime(iso)}`;
export const formatTimeRange = (start: IsoDate, end: IsoDate) => `${formatTime(start)} to ${formatTime(end)}`;
export const formatDateRange = (start: IsoDate, end: IsoDate) => `${formatDayMonth(start)} to ${formatDate(end)}`;

const NUMBER = new Intl.NumberFormat("en-IN");
export const formatNumber = (value: number) => NUMBER.format(value);
export const formatRupees = (value: number) => `₹${NUMBER.format(value)}`;
export const plural = (count: number, one: string, many = `${one}s`) => `${NUMBER.format(count)} ${count === 1 ? one : many}`;
