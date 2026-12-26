import { ms } from "./time";
import type { Promotion, PromotionPlacement, PromotionStyle, PromotionTheme } from "./types";

export const PLACEMENTS: PromotionPlacement[] = ["dashboard", "courses"];
export const STYLES: PromotionStyle[] = ["campaign", "course", "announcement"];
export const THEMES: PromotionTheme[] = ["graphite", "terracotta", "ivory", "dusk"];

export const MAX_OFFERS = 3;
export const LIMITS = { eyebrow: 40, headline: 70, body: 160, ctaLabel: 24, offerTitle: 40, offerNote: 30 } as const;

/** What an admin fills in. The server adds the id and the dates it keeps for itself. */
export type PromotionInput = Omit<Promotion, "id" | "createdAt" | "updatedAt">;

export type PromotionStatus = "live" | "scheduled" | "ended" | "off";

/** Switched on, and today falls inside its dates (an empty date means no limit). */
export function promotionStatus(promotion: Pick<Promotion, "active" | "startsAt" | "endsAt">, now: number): PromotionStatus {
  if (!promotion.active) return "off";
  if (promotion.endsAt && ms(promotion.endsAt) <= now) return "ended";
  if (promotion.startsAt && ms(promotion.startsAt) > now) return "scheduled";
  return "live";
}

/** Highest priority first; among equals, the one that started most recently. */
export const byPriority = (a: Promotion, b: Promotion) =>
  b.priority - a.priority || (b.startsAt ?? b.createdAt).localeCompare(a.startsAt ?? a.createdAt);

/** Returns every problem at once, so the form can mark them all. An empty list means it can be saved. */
export function promotionProblems(input: PromotionInput): { field: keyof PromotionInput | "offers"; message: string }[] {
  const problems: { field: keyof PromotionInput | "offers"; message: string }[] = [];
  const tooLong = (field: keyof typeof LIMITS & keyof PromotionInput, label: string) => {
    if (String(input[field]).length > LIMITS[field]) problems.push({ field, message: `${label} can be at most ${LIMITS[field]} characters.` });
  };

  if (!PLACEMENTS.includes(input.placement)) problems.push({ field: "placement", message: "Choose where it shows." });
  if (!STYLES.includes(input.style)) problems.push({ field: "style", message: "Choose a style." });
  if (!THEMES.includes(input.theme)) problems.push({ field: "theme", message: "Choose a colour scheme." });
  if (!input.headline.trim()) problems.push({ field: "headline", message: "Write a headline." });
  tooLong("eyebrow", "The label");
  tooLong("headline", "The headline");
  tooLong("body", "The text");
  tooLong("ctaLabel", "The button");

  if (input.style === "course" && !input.courseId) problems.push({ field: "courseId", message: "Choose the course to promote." });
  if (input.style !== "course" && input.ctaLabel.trim() && !input.href.trim()) {
    problems.push({ field: "href", message: "Add where the button goes." });
  }
  if (input.href && !/^(\/|https:\/\/)/.test(input.href)) problems.push({ field: "href", message: "Use a page on this site (starting with /) or an https:// address." });
  if (input.imageUrl && !/^(\/|https:\/\/)/.test(input.imageUrl)) problems.push({ field: "imageUrl", message: "Use an image on this site (starting with /) or an https:// address." });

  if (input.offers.length > MAX_OFFERS) problems.push({ field: "offers", message: `Add at most ${MAX_OFFERS} offers.` });
  if (input.offers.some((offer) => !offer.title.trim())) problems.push({ field: "offers", message: "Every offer needs a title." });
  if (input.offers.some((offer) => offer.title.length > LIMITS.offerTitle || offer.note.length > LIMITS.offerNote)) {
    problems.push({ field: "offers", message: `Keep offer titles under ${LIMITS.offerTitle} characters and notes under ${LIMITS.offerNote}.` });
  }

  if (input.startsAt && input.endsAt && ms(input.endsAt) <= ms(input.startsAt)) {
    problems.push({ field: "endsAt", message: "The end has to come after the start." });
  }
  if (!Number.isInteger(input.priority) || input.priority < 0 || input.priority > 100) {
    problems.push({ field: "priority", message: "Priority is a whole number from 0 to 100." });
  }
  return problems;
}
