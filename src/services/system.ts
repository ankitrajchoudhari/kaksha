import { requireCapability, type Area } from "@/domain/permissions";
import { cleanMessage, cleanPage, MAX_ERRORS } from "@/domain/site-errors";
import { istDate, ms } from "@/domain/time";
import type { Id } from "@/domain/types";
import { audit, find, nowIso, type Context } from "./context";

/** Anyone's browser may send this, signed in or not, so it is cleaned and counted, and never says who it was. */
export function reportError(ctx: Context, input: { area: Area; message: string; page: string; device: string }) {
  const message = cleanMessage(String(input.message));
  const page = cleanPage(String(input.page));
  const area: Area = input.area === "admin" ? "admin" : "site";
  const stamp = nowIso(ctx);
  const errors = ctx.db.siteErrors;
  const known = errors.find((row) => row.area === area && row.message === message && row.page === page);
  if (known) {
    Object.assign(known, { count: known.count + 1, lastAt: stamp, device: String(input.device).slice(0, 60), fixedAt: null });
    return;
  }
  errors.unshift({ id: ctx.newId("err"), area, message, page, device: String(input.device).slice(0, 60), count: 1, firstAt: stamp, lastAt: stamp, fixedAt: null });
  if (errors.length <= MAX_ERRORS) return;
  // A fixed one goes first, then the one that has been quiet the longest.
  const oldest = errors.toSorted((a, b) => Number(!a.fixedAt) - Number(!b.fixedAt) || a.lastAt.localeCompare(b.lastAt))[0]!;
  errors.splice(errors.indexOf(oldest), 1);
}

export const openErrors = (ctx: Context) => ctx.db.siteErrors.filter((row) => !row.fixedAt).length;

/** What broke, and what the site is doing today. */
export function getSystem(ctx: Context) {
  requireCapability(ctx.actor, "view_admin");
  const { db } = ctx;
  const today = istDate(nowIso(ctx));
  const isToday = (at: string) => istDate(at) === today;
  const running = new Set(db.courses.filter((course) => course.status === "approved").map((course) => course.id));
  const classes = db.sessions.filter((session) => running.has(session.courseId));
  return {
    errors: db.siteErrors.toSorted((a, b) => Number(Boolean(a.fixedAt)) - Number(Boolean(b.fixedAt)) || b.lastAt.localeCompare(a.lastAt)),
    today: {
      liveClasses: classes.filter((session) => ms(session.startsAt) <= ctx.now && ms(session.endsAt) > ctx.now).length,
      classes: classes.filter((session) => isToday(session.startsAt)).length,
      emails: db.emailLog.filter((row) => isToday(row.sentAt)).length,
      failedPayments: db.payments.filter((row) => row.status === "failed" && isToday(row.createdAt)).length,
      recordingsReady: db.recordings.filter((row) => row.status === "ready").length,
      certificates: db.certificates.filter((row) => isToday(row.issuedAt)).length,
    },
  };
}

export function fixError(ctx: Context, input: { id: Id }) {
  requireCapability(ctx.actor, "manage_settings");
  const error = find(ctx.db.siteErrors, input.id, "error");
  error.fixedAt = nowIso(ctx);
  audit(ctx, "Marked an error as fixed", error.page, error.message);
}
