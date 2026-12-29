import type { CategoryId, CourseStatus, Level } from "@/domain/types";

/**
 * Each subject has a name and one colour. The colour is used as text for the subject label
 * and, mixed with the page colour, as the soft panel behind its drawing (the `tint` utility). Colours
 * stay dark enough to read as text on white (4.5:1 or better).
 */
export const CATEGORIES: Record<CategoryId, { label: string; color: string }> = {
  security: { label: "Cyber security", color: "#1f6b4f" },
  data: { label: "Data", color: "#255e9c" },
  ai: { label: "Artificial intelligence", color: "#2e6670" },
  cloud: { label: "Cloud", color: "#5d6470" },
  finance: { label: "Finance and audit", color: "#8a3757" },
  leadership: { label: "Leadership", color: "#556b1f" },
};

export const CATEGORY_IDS = Object.keys(CATEGORIES) as CategoryId[];
export const LEVELS: Level[] = ["Beginner", "Intermediate", "Advanced"];
export const LANGUAGES = ["English", "Hindi", "Hindi and English", "Tamil"];

export type Tone = "neutral" | "info" | "good" | "warn" | "bad" | "live";

export const COURSE_STATUS: Record<CourseStatus, { label: string; tone: Tone }> = {
  draft: { label: "Draft", tone: "neutral" },
  submitted: { label: "Waiting for approval", tone: "warn" },
  changes_requested: { label: "Changes requested", tone: "warn" },
  approved: { label: "Published", tone: "good" },
  rejected: { label: "Rejected", tone: "bad" },
  completed: { label: "Completed", tone: "info" },
  archived: { label: "Archived", tone: "neutral" },
};
