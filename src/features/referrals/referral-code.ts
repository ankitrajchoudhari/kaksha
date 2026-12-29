import { DAY } from "@/domain/time";

const KEY = "kaksha.referral";
const KEPT_FOR = 30 * DAY;

/** A friend's link is opened today and the account often made another day, so the code is kept for a month. */
export function rememberReferral(code: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ code, until: Date.now() + KEPT_FOR }));
  } catch {
    // Private windows can refuse storage. The code still works on this page.
  }
}

export function savedReferral(): string {
  try {
    const { code, until } = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return typeof code === "string" && until > Date.now() ? code : "";
  } catch {
    return "";
  }
}

export function forgetReferral() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing was kept.
  }
}
