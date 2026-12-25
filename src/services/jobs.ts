import { canMove } from "@/domain/course-review";
import { requireCapability } from "@/domain/permissions";
import { DAY, HOUR, ms } from "@/domain/time";
import { formatDate, formatDateTime } from "@/lib/format";
import { sessionsOf } from "./catalog";
import { issueCertificate } from "./certificates";
import { find, type Context } from "./context";
import { sendEmail } from "./email";
import { activeEnrollments } from "./enrollment";
import { progressOf } from "./learning";

/**
 * Scheduled work. Each job looks at the clock, does what is due and is safe to run
 * again, so a missed or repeated run never doubles an email or a certificate.
 */

function sendReminders(ctx: Context) {
  let sent = 0;
  const offsets = ctx.db.settings.reminderHoursBefore.toSorted((a, b) => a - b);
  for (const session of ctx.db.sessions) {
    const hoursAway = (ms(session.startsAt) - ctx.now) / HOUR;
    // The tightest window that applies, so someone who enrols late gets one reminder and not two.
    const offset = hoursAway > 0 ? offsets.find((hours) => hoursAway <= hours) : undefined;
    if (offset === undefined) continue;
    const course = find(ctx.db.courses, session.courseId, "course");
    if (course.status !== "approved") continue;
    for (const pass of ctx.db.joinPasses.filter((row) => row.sessionId === session.id)) {
      const user = find(ctx.db.users, pass.userId, "account");
      const isNew = sendEmail(ctx, {
        to: user.email,
        template: "session_reminder",
        dedupeKey: `reminder:${session.id}:${user.id}:${offset}`,
        values: {
          name: user.name,
          course: course.title,
          session: session.title,
          date: formatDateTime(session.startsAt),
          url: `${ctx.appUrl}/join/${pass.token}`,
        },
      });
      if (isNew) sent += 1;
    }
  }
  return sent;
}

const EXPIRY_NOTICE = 3 * DAY;

function expireRecordings(ctx: Context) {
  let expired = 0;
  for (const recording of ctx.db.recordings.filter((row) => row.status === "ready")) {
    const left = ms(recording.availableUntil) - ctx.now;
    if (left <= 0) {
      recording.status = "expired";
      expired += 1;
    } else if (left <= EXPIRY_NOTICE && !recording.expiryNoticeSent) {
      recording.expiryNoticeSent = true;
      const session = find(ctx.db.sessions, recording.sessionId, "class");
      const course = find(ctx.db.courses, session.courseId, "course");
      for (const enrollment of activeEnrollments(ctx, course.id)) {
        const user = find(ctx.db.users, enrollment.userId, "account");
        sendEmail(ctx, {
          to: user.email,
          template: "recording_expiring",
          values: {
            name: user.name,
            session: session.title,
            date: formatDate(recording.availableUntil),
            url: `${ctx.appUrl}/learn/${course.slug}`,
          },
        });
      }
    }
  }
  return expired;
}

function finishCourses(ctx: Context) {
  let issued = 0;
  for (const course of ctx.db.courses) {
    const last = sessionsOf(ctx, course.id).at(-1);
    if (!last || !canMove(course.status, "completed")) continue;
    if (ctx.now < ms(last.endsAt) + ctx.db.settings.certificateDelayHours * HOUR) continue;
    for (const enrollment of activeEnrollments(ctx, course.id)) {
      const already = ctx.db.certificates.some((row) => row.userId === enrollment.userId && row.courseId === course.id);
      if (already || !progressOf(ctx, enrollment.userId, course.id).qualifies) continue;
      issueCertificate(ctx, find(ctx.db.users, enrollment.userId, "account"), course.id);
      issued += 1;
    }
    course.status = "completed";
  }
  return issued;
}

export function runDueJobs(ctx: Context) {
  return { reminders: sendReminders(ctx), recordingsExpired: expireRecordings(ctx), certificates: finishCourses(ctx) };
}

export function runJobsNow(ctx: Context) {
  requireCapability(ctx.actor, "manage_settings");
  return runDueJobs(ctx);
}
