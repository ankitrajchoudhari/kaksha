import { describe, expect, it } from "vitest";
import type { User } from "@/domain/types";
import { plannerStart, plannerTotals } from "@/features/home/coin-plan";

const recharge = { coins: 1000 };
const learner = { id: "usr_meera", roles: ["learner"], active: true } as User;

describe("home coin planner", () => {
  it("shows a guest one recharge's worth and offers a wallet", () => {
    expect(plannerStart({ user: null, balance: 0 }, recharge)).toEqual({
      ownWallet: false,
      coins: 1000,
      cta: { href: "/signup", label: "Create your wallet" },
    });
  });

  it("shows a signed-in learner their real balance and offers a recharge, even at 0", () => {
    expect(plannerStart({ user: learner, balance: 0 }, recharge)).toEqual({ ownWallet: true, coins: 0, cta: { href: "/wallet", label: "Recharge" } });
    expect(plannerStart({ user: learner, balance: 350 }, recharge).coins).toBe(350);
  });

  it("treats a deactivated account like a guest", () => {
    expect(plannerStart({ user: { ...learner, active: false }, balance: 500 }, recharge).ownWallet).toBe(false);
  });

  it("adds up picked courses and fills the bar", () => {
    expect(plannerTotals(1000, [])).toEqual({ spent: 0, left: 1000, usedShare: 0 });
    expect(plannerTotals(1000, [250, 150])).toEqual({ spent: 400, left: 600, usedShare: 40 });
    expect(plannerTotals(300, [250, 150]).usedShare).toBe(100);
  });

  it("never divides by zero for an empty wallet", () => {
    expect(plannerTotals(0, [])).toEqual({ spent: 0, left: 0, usedShare: 0 });
    expect(plannerTotals(0, [150]).usedShare).toBe(100);
  });
});
