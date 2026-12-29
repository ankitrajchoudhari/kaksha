import { isPictureAddress } from "./pictures";
import { ms } from "./time";
import type { LegacyPromotionTheme, Promotion, PromotionPlacement, PromotionStyle, PromotionTheme } from "./types";

export const PLACEMENTS: PromotionPlacement[] = ["home", "dashboard", "courses"];
export const STYLES: PromotionStyle[] = ["picture", "campaign", "course", "announcement"];
/** The colour schemes the editor offers. */
export const THEMES = ["gradient", "night", "paper", "coin"] as const satisfies PromotionTheme[];
export type CurrentTheme = (typeof THEMES)[number];

/** Names from earlier designs, and what each one is now. */
export const LEGACY_THEMES: Record<LegacyPromotionTheme, CurrentTheme> = {
  graphite: "night",
  terracotta: "gradient",
  ivory: "paper",
  dusk: "night",
  blackboard: "night",
  chalk: "paper",
};

const isCurrent = (theme: string): theme is CurrentTheme => (THEMES as readonly string[]).includes(theme);

/** Any saved name to one of today's schemes. A name nobody knows becomes Night, so a banner always has colours. */
export const currentTheme = (theme: string): CurrentTheme =>
  isCurrent(theme) ? theme : Object.hasOwn(LEGACY_THEMES, theme) ? LEGACY_THEMES[theme as LegacyPromotionTheme] : "night";

export const MAX_OFFERS = 3;
export const LIMITS = { eyebrow: 40, headline: 70, body: 160, ctaLabel: 24, offerTitle: 40, offerNote: 30 } as const;

/** What an admin fills in. The server adds the id and the dates it keeps for itself. */
export type PromotionInput = Omit<Promotion, "id" | "createdAt" | "updatedAt" | "builtIn">;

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
  if (!isCurrent(input.theme) && !Object.hasOwn(LEGACY_THEMES, input.theme)) problems.push({ field: "theme", message: "Choose a colour scheme." });
  if (!input.headline.trim()) problems.push({ field: "headline", message: "Write a headline." });
  tooLong("eyebrow", "The label");
  tooLong("headline", "The headline");
  tooLong("body", "The text");
  tooLong("ctaLabel", "The button");

  if (input.style === "picture" && !input.imageUrl) problems.push({ field: "imageUrl", message: "Upload the banner picture." });
  if (input.phoneImageUrl && !isPictureAddress(input.phoneImageUrl)) problems.push({ field: "phoneImageUrl", message: "Upload a JPG, PNG or WebP picture." });
  if (input.style === "course" && !input.courseId) problems.push({ field: "courseId", message: "Choose the workshop to promote." });
  if (input.style !== "course" && input.ctaLabel.trim() && !input.href.trim()) {
    problems.push({ field: "href", message: "Add where the button goes." });
  }
  if (input.href && !/^(\/|https:\/\/)/.test(input.href)) problems.push({ field: "href", message: "Use a page on this site (starting with /) or an https:// address." });
  if (input.imageUrl && !isPictureAddress(input.imageUrl)) problems.push({ field: "imageUrl", message: "Upload a JPG, PNG or WebP picture, or use an https:// address." });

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
