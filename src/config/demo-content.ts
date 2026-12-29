import { env } from "./env";

/**
 * SAMPLE CONTENT, NOT REAL. Ratings, earlier prices, badges and reviews made up so the design can
 * be judged before there are real ones. They only show while the site runs on demo data
 * (NEXT_PUBLIC_DATA_SOURCE=demo) and each section says they are samples. With a real backend all
 * of it disappears by itself, because showing invented ratings, reviews or "was" prices to
 * customers is misleading. Replace the reviews below with real ones, then set `sample: false`.
 */
export const SHOW_SAMPLES = env.dataSource === "demo";

export type Badge = "Bestseller" | "Premium" | "Trending now" | "New";

export interface SampleRating {
  rating: number;
  count: number;
  /** An earlier, higher price in rupees, shown struck out. */
  wasInr: number;
  badge?: Badge;
}

const RATINGS: Record<string, SampleRating> = {
  "building-with-language-models": { rating: 4.8, count: 312, wasInr: 1499, badge: "Bestseller" },
  "threat-modelling-for-web-teams": { rating: 4.7, count: 268, wasInr: 999, badge: "Premium" },
  "sql-for-people-who-report-numbers": { rating: 4.7, count: 241, wasInr: 799, badge: "Bestseller" },
  "spotting-fraud-in-the-ledger": { rating: 4.6, count: 154, wasInr: 1299, badge: "Premium" },
  "cloud-bills-explained": { rating: 4.6, count: 127, wasInr: 599, badge: "Trending now" },
  "your-first-team": { rating: 4.5, count: 89, wasInr: 699, badge: "New" },
};

export const sampleRating = (slug: string): SampleRating | undefined => (SHOW_SAMPLES ? RATINGS[slug] : undefined);

export interface Review {
  name: string;
  /** The words in large type, then the rest. */
  headline: string;
  text: string;
  stars: number;
  /** True until this is something the person really wrote. */
  sample: boolean;
}

const REVIEWS: Review[] = [
  { name: "Ankit", headline: "Very nice!", text: "The live weekend classes are clear, friendly and easy to follow. I look forward to every one.", stars: 5, sample: true },
  { name: "Aryan", headline: "Very satisfied.", text: "I could ask my questions in class and got proper answers straight away. Worth every rupee.", stars: 5, sample: true },
  { name: "Pooja", headline: "Very useful.", text: "What I learned on Saturday I could already use at work on Monday. I am coming back for the next course.", stars: 5, sample: true },
];

/** Samples only on the demo; real reviews everywhere. */
export const reviewsToShow = () => REVIEWS.filter((review) => !review.sample || SHOW_SAMPLES);
