import { participation } from "@/domain/certificates";
import { DomainError } from "@/domain/errors";
import { can, requireCapability } from "@/domain/permissions";
import { canJoin, nextSession, sessionPhase } from "@/domain/schedule";
import type { Course, Id, Session, User } from "@/domain/types";
import { sessionsOf, toSummary } from "./catalog";
import { find, nowIso, type Context } from "./context";
import { enrollmentOf } from "./enrollment";
import { feedbackState } from "./feedback";

const attended = (ctx: Context, userId: Id, sessionId: Id) =>
  ctx.db.attendance.some((row) => row.userId === userId && row.sessionId === sessionId);

export function progressOf(ctx: Context, userId: Id, courseId: Id) {
  const sessions = sessionsOf(ctx, courseId);
  const count = sessions.filter((session) => attended(ctx, userId, session.id)).length;
  return participation(count, sessions.length, ctx.db.settings);
}

function toRoomSession(ctx: Context, user: User, session: Session) {
  const recording = ctx.db.recordings.find((row) => row.sessionId === session.id);
  return {
    id: session.id,
    title: session.title,
    startsAt: session.startsAt,
    endsAt: session.endsAt,
    phase: sessionPhase(session, ctx.now, ctx.db.settings),
    attended: attended(ctx, user.id, session.id),
    joinToken: ctx.db.joinPasses.find((pass) => pass.userId === user.id && pass.sessionId === session.id)?.token ?? null,
    recording: recording ? { id: recording.id, status: recording.status, availableUntil: recording.availableUntil } : null,
  };
}
export type RoomSession = ReturnType<typeof toRoomSession>;

export function getDashboard(ctx: Context) {
  const user = requireCapability(ctx.actor, "learn");
  const courses = ctx.db.enrollments
    .filter((row) => row.userId === user.id && row.status === "active")
    .map((row) => {
      const course = find(ctx.db.courses, row.courseId, "course");
      const next = nextSession(sessionsOf(ctx, course.id), ctx.now);
      return {
        ...toSummary(ctx, course),
        progress: progressOf(ctx, user.id, course.id),
        feedback: feedbackState(ctx, user.id, course.id),
        next: next ? toRoomSession(ctx, user, next) : null,
      };
    })
    .sort((a, b) => (a.next?.startsAt ?? "9").localeCompare(b.next?.startsAt ?? "9"));
  return { courses, upNext: courses.find((course) => course.next) ?? null };
}

/** Only the people in the class, its teachers and admins may open the room. */
function requireRoomAccess(ctx: Context, course: Course): User {
  const user = requireCapability(ctx.actor, "learn");
  const allowed = enrollmentOf(ctx, user.id, course.id) || course.instructorIds.includes(user.id) || can(user, "review_courses");
  if (!allowed) throw new DomainError("forbidden", "Enrol in this workshop to open its room.");
  return user;
}

export function getCourseRoom(ctx: Context, input: { slug: string }) {
  const course = ctx.db.courses.find((row) => row.slug === input.slug);
  if (!course) throw new DomainError("not_found", "We couldn't find that workshop.");
  const user = requireRoomAccess(ctx, course);
  return {
    ...toSummary(ctx, course),
    modules: course.modules,
    links: course.links,
    whatsappGroupLink: course.whatsappGroupLink,
    sessions: sessionsOf(ctx, course.id).map((session) => toRoomSession(ctx, user, session)),
    progress: progressOf(ctx, user.id, course.id),
    certificateDelayHours: ctx.db.settings.certificateDelayHours,
    thresholdPercent: ctx.db.settings.participationThresholdPercent,
    joinWindowMinutes: ctx.db.settings.joinWindowMinutesBefore,
    certificateCode:
      ctx.db.certificates.find((row) => row.userId === user.id && row.courseId === course.id && row.status === "valid")?.publicCode ?? null,
    feedback: feedbackState(ctx, user.id, course.id),
    viewer: { email: user.email },
  };
}
export type CourseRoom = ReturnType<typeof getCourseRoom>;

/**
 * Opening a personal link inside the join window marks attendance and reveals the
 * Meet address. Outside the window nothing is recorded and no address is returned.
 */
export function redeemJoinPass(ctx: Context, input: { token: string }) {
  const pass = ctx.db.joinPasses.find((row) => row.token === input.token);
  if (!pass) throw new DomainError("not_found", "This join link isn't valid. Open the class from your workshop room.");
  const session = find(ctx.db.sessions, pass.sessionId, "class");
  const course = find(ctx.db.courses, session.courseId, "course");
  const phase = sessionPhase(session, ctx.now, ctx.db.settings);
  const view = {
    phase,
    courseTitle: course.title,
    courseSlug: course.slug,
    sessionTitle: session.title,
    startsAt: session.startsAt,
    endsAt: session.endsAt,
    opensMinutesBefore: ctx.db.settings.joinWindowMinutesBefore,
  };
  if (!canJoin(phase) || !enrollmentOf(ctx, pass.userId, course.id)) return { ...view, meetLink: null };

  const row = ctx.db.attendance.find((entry) => entry.sessionId === session.id && entry.userId === pass.userId);
  if (row) row.joinCount += 1;
  else ctx.db.attendance.push({ sessionId: session.id, userId: pass.userId, firstJoinedAt: nowIso(ctx), joinCount: 1 });
  return { ...view, meetLink: session.meetLink };
}
