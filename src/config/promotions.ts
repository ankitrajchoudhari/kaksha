import type { PromotionPlacement, PromotionStyle, PromotionTheme } from "@/domain/types";

interface ThemeLook {
  label: string;
  /** The banner itself. */
  surface: string;
  /** Secondary text on the banner. */
  muted: string;
  /** Hairlines between offers and details. */
  rule: string;
  /** The colour of the soft light when "glow" is on, as a CSS colour. */
  glow: string;
  /** Which button style sits well on this background. */
  button: "light" | "primary";
  /** A swatch for the admin picker. */
  swatch: string;
}

/** Every colour scheme a promotion can use. Add one here and in PromotionTheme to offer it. */
export const PROMOTION_THEMES: Record<PromotionTheme, ThemeLook> = {
  graphite: {
    label: "Graphite",
    surface: "bg-brand text-chalk",
    muted: "text-chalk/65",
    rule: "border-white/12",
    glow: "rgb(196 98 56 / 0.38)",
    button: "light",
    swatch: "#1d1b20",
  },
  terracotta: {
    label: "Terracotta",
    surface: "bg-accent text-white",
    muted: "text-white/80",
    rule: "border-white/25",
    glow: "rgb(255 214 180 / 0.35)",
    button: "light",
    swatch: "#b4532c",
  },
  ivory: {
    label: "Ivory",
    surface: "bg-wall text-ink",
    muted: "text-muted",
    rule: "border-ink/10",
    glow: "rgb(180 83 44 / 0.14)",
    button: "primary",
    swatch: "#f4f0e8",
  },
  dusk: {
    label: "Dusk",
    surface: "bg-[#2a2233] text-chalk",
    muted: "text-chalk/65",
    rule: "border-white/12",
    glow: "rgb(201 182 228 / 0.28)",
    button: "light",
    swatch: "#2a2233",
  },
};

export const PROMOTION_STYLES: Record<PromotionStyle, { label: string; hint: string }> = {
  campaign: { label: "Campaign", hint: "A headline with up to three offers listed beside it. Good for festivals and sales." },
  course: { label: "Course", hint: "One course with its picture and price. The button opens the course." },
  announcement: { label: "Announcement", hint: "One line of news across the top of the page." },
};

export const PROMOTION_PLACEMENTS: Record<PromotionPlacement, { label: string }> = {
  dashboard: { label: "Learner dashboard, above the courses" },
  courses: { label: "Courses page, above the list" },
};

/** How long each banner stays before the carousel moves on. */
export const CAROUSEL_INTERVAL_MS = 6000;
