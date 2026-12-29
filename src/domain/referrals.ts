import { randomCode } from "./codes";
import type { Settings } from "./types";

/** MEERA-7K3M: the person's first name, so a friend sees who sent it, and four random signs so it can't be guessed. */
export function makeReferralCode(name: string, taken: (code: string) => boolean, random: () => number = Math.random): string {
  const first = name.normalize("NFKD").toUpperCase().match(/[A-Z]{2,10}/)?.[0] ?? "FRIEND";
  for (;;) {
    const code = `${first}-${randomCode(4, random)}`;
    if (!taken(code)) return code;
  }
}

export const referralRewards = (settings: Settings) => {
  const { referralReferrerCoins: referrer, referralFriendCoins: friend } = settings;
  // The friend has to pay at least what we give away. Otherwise a cheap workshop and a new email address would make coins from nothing.
  return { referrer, friend, minimumPrice: referrer + friend };
};
