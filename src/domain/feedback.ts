import type { Feedback } from "./types";

export const FEEDBACK_MAX = 400;

/** The first thing wrong with what someone wrote, or null. */
export function feedbackProblem({ stars, text }: { stars: number; text: string }): string | null {
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) return "Choose from one to five stars.";
  if (text.trim().length < 3) return "Write a few words about the workshop.";
  if (text.trim().length > FEEDBACK_MAX) return `Keep it under ${FEEDBACK_MAX} characters.`;
  return null;
}

/** The average of everyone who answered, published or not, so choosing what to publish can't change it. */
export function ratingOf(rows: Pick<Feedback, "stars">[]): { average: number; count: number } | null {
  if (rows.length === 0) return null;
  return { average: Math.round((rows.reduce((sum, row) => sum + row.stars, 0) / rows.length) * 10) / 10, count: rows.length };
}
