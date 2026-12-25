import type { CategoryId, CourseStatus, Level } from "@/domain/types";

export const CATEGORIES: Record<CategoryId, { label: string }> = {
  security: { label: "Cyber security" },
  data: { label: "Data" },
  ai: { label: "Artificial intelligence" },
  cloud: { label: "Cloud" },
  finance: { label: "Finance and audit" },
  leadership: { label: "Leadership" },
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
