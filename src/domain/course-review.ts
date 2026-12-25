import type { CourseContent, CourseStatus, Session } from "./types";

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

/** What has to be filled in before a course can be submitted, and again before it can be approved. */
export function completenessChecklist(course: CourseContent, sessions: Session[]): ChecklistItem[] {
  return [
    { id: "title", label: "Title", done: course.title.trim().length > 2 },
    { id: "summary", label: "Short description", done: course.summary.trim().length > 0 },
    {
      id: "modules",
      label: "Modules with topics",
      done: course.modules.length > 0 && course.modules.every((m) => m.title.trim() && m.topics.length > 0),
    },
    { id: "instructors", label: "Instructor", done: course.instructorIds.length > 0 },
    { id: "dates", label: "Start and end date", done: Boolean(course.startDate && course.endDate && course.startDate <= course.endDate) },
    { id: "sessions", label: "At least one session", done: sessions.length > 0 },
    { id: "links", label: "Links with labels", done: course.links.length > 0 && course.links.every((l) => l.label.trim() && l.url.trim()) },
    { id: "price", label: "Price in coins", done: Number.isInteger(course.priceCoins) && course.priceCoins > 0 },
    { id: "cpe", label: "CPE credits", done: course.cpeCredits > 0 },
  ];
}

export const isComplete = (items: ChecklistItem[]) => items.every((item) => item.done);

const TRANSITIONS: Record<CourseStatus, CourseStatus[]> = {
  draft: ["submitted"],
  submitted: ["approved", "rejected", "changes_requested"],
  changes_requested: ["submitted"],
  rejected: ["submitted"],
  approved: ["completed", "archived"],
  completed: ["archived"],
  archived: [],
};

export const canMove = (from: CourseStatus, to: CourseStatus) => TRANSITIONS[from].includes(to);

/** Statuses anyone can open by link. Finished courses stay reachable from their certificates. */
export const PUBLIC_STATUSES: CourseStatus[] = ["approved", "completed", "archived"];
export const EDITABLE_STATUSES: CourseStatus[] = ["draft", "changes_requested", "rejected"];
