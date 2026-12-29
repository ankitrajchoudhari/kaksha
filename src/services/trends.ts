import { DomainError } from "@/domain/errors";
import { requireCapability } from "@/domain/permissions";
import { addMs, DAY, istDate, istToUtc, ms } from "@/domain/time";
import type { EnrollmentSource } from "@/domain/types";
import { nowIso, type Context } from "./context";

/** The periods an admin can look at, and how many days one bar of the charts covers. */
export const PERIODS = { 7: 1, 30: 1, 91: 7 } as const;
export type Period = keyof typeof PERIODS;

/**
 * What happened over the last days, for the charts on the overview: the totals, the same totals
 * for the period before it, and one point per day or week. Days are days in India.
 */
export function getTrends(ctx: Context, input: { days: Period }) {
  requireCapability(ctx.actor, "view_admin");
  if (!Object.hasOwn(PERIODS, input.days)) throw new DomainError("invalid", "Choose 7, 30 or 91 days.");
  const { db } = ctx;
  const step = PERIODS[input.days];
  const end = ms(addMs(istToUtc(istDate(nowIso(ctx)), "00:00"), DAY));
  const start = end - input.days * DAY;

  const payments = db.payments.filter((row) => row.status === "captured");
  const enrolments = db.enrollments.filter((row) => row.status !== "cancelled");
  const learners = db.users.filter((row) => row.roles.includes("learner"));
  const within = <Row>(rows: Row[], at: (row: Row) => string, from: number, to: number) => rows.filter((row) => ms(at(row)) >= from && ms(at(row)) < to);
  const total = (from: number, to: number) => ({
    rupees: within(payments, (row) => row.createdAt, from, to).reduce((sum, row) => sum + row.amountInr, 0),
    enrolments: within(enrolments, (row) => row.createdAt, from, to).length,
    learners: within(learners, (row) => row.createdAt, from, to).length,
    certificates: within(db.certificates, (row) => row.issuedAt, from, to).length,
  });

  const joined = within(enrolments, (row) => row.createdAt, start, end);
  const from = (source: EnrollmentSource) => joined.filter((row) => row.source === source).length;
  return {
    now: total(start, end),
    before: total(start - input.days * DAY, start),
    points: Array.from({ length: input.days / step }, (_, at) => {
      const first = start + at * step * DAY;
      return { from: new Date(first).toISOString(), to: new Date(first + (step - 1) * DAY).toISOString(), ...total(first, first + step * DAY) };
    }),
    sources: { paid: from("paid"), partner: from("partner"), complimentary: from("complimentary") },
  };
}
export type Trends = ReturnType<typeof getTrends>;
