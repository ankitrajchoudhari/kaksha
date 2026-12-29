import { canMove, completenessChecklist, EDITABLE_STATUSES, isComplete } from "@/domain/course-review";
import { DomainError } from "@/domain/errors";
import { isPictureAddress } from "@/domain/pictures";
import { can, requireCapability } from "@/domain/permissions";
import { byStart, sessionPhase, type SessionSlot } from "@/domain/schedule";
import { addMs, DAY, istDate, ms } from "@/domain/time";
import type { Course, CourseContent, Id } from "@/domain/types";
import { formatDate } from "@/lib/format";
import { sessionsOf, toSummary } from "./catalog";
import { find, nowIso, type Context } from "./context";
import { sendEmail } from "./email";
import { activeEnrollments } from "./enrollment";
import { progressOf } from "./learning";

function requireOwnCourse(ctx: Context, courseId: Id): Course {
  const user = requireCapability(ctx.actor, "teach");
  const course = find(ctx.db.courses, courseId, "course");
  const owns = course.createdBy === user.id || course.instructorIds.includes(user.id);
  if (!owns && !can(user, "review_courses")) throw new DomainError("forbidden", "This workshop belongs to another instructor.");
  return course;
}

export function listMyCourses(ctx: Context) {
  const user = requireCapability(ctx.actor, "teach");
  return ctx.db.courses
    .filter((course) => course.createdBy === user.id || course.instructorIds.includes(user.id))
    .map((course) => ({
      ...toSummary(ctx, course),
      reviewComment: course.reviewComment,
      learners: activeEnrollments(ctx, course.id).length,
    }));
}

export function createCourse(ctx: Context) {
  const user = requireCapability(ctx.actor, "teach");
  const id = ctx.newId("crs");
  const startDate = istDate(new Date(ctx.now + 14 * DAY).toISOString());
  ctx.db.courses.push({
    id,
    slug: id,
    status: "draft",
    reviewComment: "",
    createdBy: user.id,
    approvedAt: null,
    submittedAt: null,
    title: "",
    summary: "",
    description: "",
    category: "security",
    level: "Beginner",
    language: "English",
    prerequisites: "",
    modules: [],
    // An admin sets it up for someone else, and picks who teaches it.
    instructorIds: user.roles.includes("instructor") ? [user.id] : [],
    priceCoins: 250,
    cpeCredits: 0,
    startDate,
    endDate: istDate(new Date(ctx.now + 41 * DAY).toISOString()),
    maxSeats: null,
    whatsappGroupLink: "",
    links: [],
  });
  return { id };
}

export function getCourseForEditing(ctx: Context, input: { id: Id }) {
  const course = requireOwnCourse(ctx, input.id);
  const sessions = sessionsOf(ctx, course.id);
  return {
    course,
    sessions,
    checklist: completenessChecklist(course, sessions),
    editable: EDITABLE_STATUSES.includes(course.status),
    cpeCreditsPerHour: ctx.db.settings.cpeCreditsPerHour,
    instructors: ctx.db.users.filter((user) => user.roles.includes("instructor")).map(({ id, name }) => ({ id, name })),
  };
}
export type EditableCourse = ReturnType<typeof getCourseForEditing>;

const slugify = (title: string) =>
  title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "course";

function uniqueSlug(ctx: Context, title: string, courseId: Id) {
  const base = slugify(title);
  const taken = new Set(ctx.db.courses.filter((row) => row.id !== courseId).map((row) => row.slug));
  let slug = base;
  for (let n = 2; taken.has(slug); n += 1) slug = `${base}-${n}`;
  return slug;
}

export interface SessionDraft extends SessionSlot {
  title: string;
}

export function saveCourse(ctx: Context, input: { id: Id; content: CourseContent; sessions: SessionDraft[] }) {
  const course = requireOwnCourse(ctx, input.id);
  const { coverUrl } = input.content;
  if (coverUrl && !isPictureAddress(coverUrl)) throw new DomainError("invalid", "Use a JPG, PNG or WebP picture.");
  if (!EDITABLE_STATUSES.includes(course.status)) {
    // A published course can still gain material and a better picture. Price, dates and syllabus are fixed.
    const { links, seoTitle, seoDescription } = input.content;
    Object.assign(course, { links, coverUrl, seoTitle, seoDescription });
    return;
  }
  Object.assign(course, input.content, { slug: uniqueSlug(ctx, input.content.title, course.id) });
  ctx.db.sessions = ctx.db.sessions.filter((row) => row.courseId !== course.id);
  for (const session of input.sessions.toSorted(byStart)) {
    if (ms(session.endsAt) <= ms(session.startsAt)) throw new DomainError("invalid", "A class has to end after it starts.");
    ctx.db.sessions.push({ ...session, id: ctx.newId("ses"), courseId: course.id, meetLink: "" });
  }
}

export function submitCourse(ctx: Context, input: { id: Id }) {
  const course = requireOwnCourse(ctx, input.id);
  if (!canMove(course.status, "submitted")) throw new DomainError("invalid", "This workshop has already been submitted.");
  if (!isComplete(completenessChecklist(course, sessionsOf(ctx, course.id)))) {
    throw new DomainError("invalid", "Fill in every required field before you submit.");
  }
  course.status = "submitted";
  course.submittedAt = nowIso(ctx);
  course.reviewComment = "";
  for (const admin of ctx.db.users.filter((user) => user.roles.includes("admin") && user.id !== ctx.actor?.id)) {
    sendEmail(ctx, {
      to: admin.email,
      template: "course_submitted",
      values: { name: ctx.actor?.name ?? "", course: course.title, url: `${ctx.appUrl}/admin/approvals/${course.id}` },
    });
  }
}

export function getRoster(ctx: Context, input: { id: Id }) {
  const course = requireOwnCourse(ctx, input.id);
  const sessions = sessionsOf(ctx, course.id);
  return {
    title: course.title,
    sessions: sessions.map((session) => ({
      id: session.id,
      title: session.title,
      startsAt: session.startsAt,
      phase: sessionPhase(session, ctx.now, ctx.db.settings),
      recording: ctx.db.recordings.find((row) => row.sessionId === session.id) ?? null,
    })),
    learners: activeEnrollments(ctx, course.id).map((enrollment) => {
      const user = find(ctx.db.users, enrollment.userId, "account");
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        source: enrollment.source,
        progress: progressOf(ctx, user.id, course.id),
        joinedAt: Object.fromEntries(
          ctx.db.attendance.filter((row) => row.userId === user.id).map((row) => [row.sessionId, row.firstJoinedAt]),
        ) as Record<Id, string>,
      };
    }),
  };
}
export type Roster = ReturnType<typeof getRoster>;

/** The kept-for period counts from the class, not from the upload. */
export function addRecording(ctx: Context, input: { sessionId: Id }) {
  const session = find(ctx.db.sessions, input.sessionId, "class");
  const course = requireOwnCourse(ctx, session.courseId);
  if (sessionPhase(session, ctx.now, ctx.db.settings) !== "ended") {
    throw new DomainError("invalid", "Add the recording after the class has ended.");
  }
  if (ctx.db.recordings.some((row) => row.sessionId === session.id && row.status !== "expired")) {
    throw new DomainError("invalid", "This class already has a recording.");
  }
  const availableUntil = addMs(session.startsAt, ctx.db.settings.recordingRetentionDays * DAY);
  ctx.db.recordings.push({
    id: ctx.newId("rec"),
    sessionId: session.id,
    status: "ready",
    availableUntil,
    expiryNoticeSent: false,
    createdAt: nowIso(ctx),
  });
  for (const enrollment of activeEnrollments(ctx, course.id)) {
    const user = find(ctx.db.users, enrollment.userId, "account");
    sendEmail(ctx, {
      to: user.email,
      template: "recording_added",
      values: {
        name: user.name,
        session: session.title,
        date: formatDate(availableUntil),
        url: `${ctx.appUrl}/learn/${course.slug}`,
      },
    });
  }
}
