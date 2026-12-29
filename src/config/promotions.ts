import { currentTheme, type CurrentTheme } from "@/domain/promotions";
import type { BuiltInSlide, PromotionPlacement, PromotionStyle } from "@/domain/types";

interface ThemeLook {
  label: string;
  /** The banner itself. */
  surface: string;
  /** It draws its own border, so it doesn't get the faint inner edge the others have. */
  bordered?: boolean;
  /** Secondary text on the banner. */
  muted: string;
  /** Hairlines between offers and details. */
  rule: string;
  /** When to choose it, shown under its swatch. */
  hint?: string;
  /** Which button style sits well on this background. */
  button: "light" | "primary";
  /** A swatch for the admin picker. */
  swatch: string;
}

/** The colour schemes. To add one, add its name to PromotionTheme and THEMES as well. */
export const PROMOTION_THEMES: Record<CurrentTheme, ThemeLook> = {
  // All its text is white: anything softer is too faint over the pink end.
  gradient: {
    label: "Gradient",
    surface: "bg-[image:var(--gradient-hero)] text-chalk",
    muted: "text-chalk",
    rule: "border-chalk/40",
    button: "light",
    swatch: "linear-gradient(135deg, #4b3a82 0%, #6f55a8 55%, #a05a8c 100%)",
  },
  night: {
    label: "Night",
    surface: "bg-brand-deep text-chalk",
    muted: "text-chalk-soft",
    rule: "border-chalk/20",
    button: "light",
    swatch: "#202230",
  },
  paper: {
    label: "Paper",
    surface: "border border-line bg-paper text-ink",
    bordered: true,
    muted: "text-muted",
    rule: "border-line",
    button: "primary",
    swatch: "#ffffff",
  },
  coin: {
    label: "Coin",
    hint: "Only for offers about coins",
    surface: "bg-marigold-pale text-marigold-deep",
    muted: "text-marigold-deep/85",
    rule: "border-marigold-deep/20",
    button: "primary",
    swatch: "#fdf5e2",
  },
};

/** The look of a saved promotion, whichever name its scheme was saved under. */
export const promotionLook = (theme: string): ThemeLook => PROMOTION_THEMES[currentTheme(theme)];

export const PROMOTION_STYLES: Record<PromotionStyle, { label: string; hint: string }> = {
  picture: { label: "Ready-made picture", hint: "A banner from Canva or anywhere else. It is cut to the right size for you, and your button goes on top." },
  campaign: { label: "Campaign", hint: "A headline with up to three offers listed beside it. Good for festivals and sales." },
  course: { label: "Workshop", hint: "One workshop with its picture and price. The button opens the workshop." },
  announcement: { label: "Announcement", hint: "One line of news across the top of the page." },
};

export const PROMOTION_PLACEMENTS: Record<PromotionPlacement, { label: string }> = {
  home: { label: "Home page, in the big carousel" },
  dashboard: { label: "Learner dashboard, above the workshops" },
  courses: { label: "Workshops page, above the list" },
};

/** The size every finished banner is cut to. Phones are tall, so they can have a cut of their own. */
export const BANNER_SIZE = { width: 1600, height: 480 };
export const PHONE_BANNER_SIZE = { width: 800, height: 900 };

/** In a slide's text this becomes today's lowest price. */
export const PRICE_WORD = "{price}";

/** The two slides the home page comes with, until an admin changes their words. */
export const BUILT_IN_SLIDES: { id: string; builtIn: BuiltInSlide; name: string; headline: string; body: string; ctaLabel: string; href: string; priority: number }[] = [
  {
    id: "prm_home_offer",
    builtIn: "offer",
    name: "Search slide",
    headline: "Your weekend, well spent!",
    body: `Top live workshops from ${PRICE_WORD} when you join DeepTrustxAI`,
    ctaLabel: "Browse workshops",
    href: "/courses",
    priority: 100,
  },
  {
    id: "prm_home_workshop",
    builtIn: "workshop",
    name: "Padlock slide",
    headline: "Join our next workshop",
    body: "See what's on this Saturday and Sunday, and pick a class that fits.",
    ctaLabel: "See the timetable",
    href: "/#timetable",
    priority: 99,
  },
];

/** How long each banner stays before the carousel moves on. */
export const CAROUSEL_INTERVAL_MS = 5000;
