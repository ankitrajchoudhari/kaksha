import { COMPANY, SUB_BRAND } from "@/config/brand";
import { DEFAULT_SETTINGS } from "@/config/default-settings";
import { PLACEMENTS } from "@/domain/promotions";
import { makeReferralCode } from "@/domain/referrals";
import type { Database } from "@/services/context";
import { builtInSlides, createSeed, seedFeedback, seedPromotions } from "./seed";

/** Null for nothing saved, and for something damaged, so the demo starts over and not every page fails. */
function parseDatabase(saved: string | null): Database | null {
  try {
    const db: Database | null = JSON.parse(saved ?? "null");
    return db?.settings && Array.isArray(db.users) && Array.isArray(db.courses) ? db : null;
  } catch {
    return null;
  }
}

/** Sample data as it was saved, or new, with everything that was added to the product since. */
export function openDatabase(saved: string | null, now: number): Database {
  const db = parseDatabase(saved) ?? createSeed(now);
  // Saved before promotions existed, or before they moved to the dashboard.
  if (!db.promotions || db.promotions.some((row) => !PLACEMENTS.includes(row.placement))) db.promotions = seedPromotions(db, now);
  // Saved before the home page's own slides could be changed. They can't be deleted, so a missing one was never there.
  for (const slide of builtInSlides(now)) if (!db.promotions.some((row) => row.builtIn === slide.builtIn)) db.promotions.push(slide);
  // Saved while the company was still called Kaksha.
  if (db.settings.organisationName === SUB_BRAND) db.settings.organisationName = COMPANY;
  db.settings = { ...DEFAULT_SETTINGS, ...db.settings };
  db.feedback ??= seedFeedback(now);
  db.budgets ??= [];
  db.coupons ??= [];
  db.referrals ??= [];
  db.siteErrors ??= [];
  for (const user of db.users) user.referralCode ??= makeReferralCode(user.name, (code) => db.users.some((row) => row.referralCode === code));
  return db;
}
