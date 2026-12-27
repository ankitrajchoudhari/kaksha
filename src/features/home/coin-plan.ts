import { can } from "@/domain/permissions";
import type { User } from "@/domain/types";

export interface PlannerStart {
  /** True when the numbers are the person's own wallet, not the price of a recharge. */
  ownWallet: boolean;
  coins: number;
  cta: { href: string; label: string };
}

/**
 * Where the home page's coin planner starts. A signed-in learner plans with the coins really in
 * their wallet and is offered a recharge; everyone else plans with one recharge's worth.
 */
export function plannerStart(me: { user: User | null; balance: number }, recharge: { coins: number }): PlannerStart {
  if (me.user && can(me.user, "learn")) {
    return { ownWallet: true, coins: Math.max(0, me.balance), cta: { href: "/wallet", label: "Recharge" } };
  }
  return { ownWallet: false, coins: recharge.coins, cta: { href: "/signup", label: "Create your wallet" } };
}

/** What the picked courses cost, what is left and how full the bar is, from 0 to 100. */
export function plannerTotals(startCoins: number, pickedPrices: number[]) {
  const spent = pickedPrices.reduce((total, price) => total + price, 0);
  const left = startCoins - spent;
  // An empty wallet can't be divided by; anything picked from it fills the bar.
  const usedShare = startCoins <= 0 ? (spent > 0 ? 100 : 0) : Math.min(100, (spent / startCoins) * 100);
  return { spent, left, usedShare };
}
