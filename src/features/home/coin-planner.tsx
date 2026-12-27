"use client";

import { ArrowCounterClockwise, Check, Plus } from "@phosphor-icons/react";
import { useState } from "react";
import { Coins } from "@/components/art/coin";
import { Coin3d } from "@/components/three/lazy";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { Load, Skeleton } from "@/components/ui/states";
import { useData, useSession } from "@/data/hooks";
import { cn } from "@/lib/cn";
import { formatNumber, formatRupees, plural } from "@/lib/format";
import { NO_FILTERS } from "@/services/catalog-filters";
import { plannerStart, plannerTotals } from "./coin-plan";

/**
 * Lets people spend a recharge before they pay for one.
 * Phone: wallet card, then the list. Tablet: wallet card, then the list two across.
 * Desktop: wallet card on the left stays in view while the list scrolls past.
 */
export function CoinPlanner() {
  const catalog = useData("catalog.list", NO_FILTERS);
  const site = useData("site.info", undefined);
  const session = useSession();
  const [chosen, setChosen] = useState<string[]>([]);
  const toggle = (id: string) => setChosen((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  return (
    <section className="relative overflow-hidden bg-marigold-pale" aria-labelledby="coins">
      <div aria-hidden className="absolute -right-32 -top-32 size-[30rem] rounded-full bg-marigold/25 blur-3xl" />
      <div className="container-page relative py-16 md:py-20 lg:py-28">
        <Load query={site} skeleton={<Skeleton className="h-60 bg-marigold/20" />}>
          {({ recharge }) => {
            // Wait for the session too, so a signed-in person never sees the guest numbers first.
            const me = session.me.data;
            if (!me) return <Skeleton className="h-60 bg-marigold/20" />;
            const start = plannerStart(me, recharge);
            const courses = catalog.data?.courses ?? [];
            const { left, usedShare } = plannerTotals(
              start.coins,
              courses.filter((course) => chosen.includes(course.id)).map((course) => course.priceCoins),
            );
            const cheapest = Math.min(...courses.map((course) => course.priceCoins));
            const idle = start.ownWallet
              ? start.coins < cheapest
                ? `A recharge adds ${formatNumber(recharge.coins)} coins`
                : "Pick courses to see what's left"
              : "Pick courses to see what's left";
            return (
              <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
                <Reveal className="lg:sticky lg:top-28 lg:self-start">
                  <p className="eyebrow text-marigold-deep">Coin wallet</p>
                  <h2 id="coins" className="mt-2">
                    {formatRupees(recharge.amountInr)} puts {formatNumber(recharge.coins)} coins in your wallet
                  </h2>
                  <p className="mt-4 max-w-md text-muted md:text-lg">
                    One coin is one rupee. A course takes its price from your wallet, and whatever is left stays there for the next one.
                  </p>

                  <div className="mt-8 rounded-2xl border border-marigold/40 bg-paper/80 p-5 shadow-card backdrop-blur md:p-6">
                    <div className="flex items-center gap-5 md:gap-6">
                      <div className="size-24 shrink-0 md:size-32" aria-hidden>
                        <Coin3d spins={chosen.length} />
                      </div>
                      <div aria-live="polite" className="min-w-0">
                        <p className="text-sm font-medium text-muted">{chosen.length > 0 ? "Coins left" : start.ownWallet ? "In your wallet" : "Coins to spend"}</p>
                        <p className="tabular font-display text-5xl font-bold leading-none tracking-tight md:text-6xl">{formatNumber(left)}</p>
                        <p className="mt-2 text-sm text-muted">
                          {chosen.length === 0 ? idle : `${plural(chosen.length, "course")} picked`}
                        </p>
                      </div>
                    </div>
                    <div className="mt-5 h-2 overflow-hidden rounded-full bg-marigold/20" aria-hidden>
                      <div className="h-full rounded-full bg-linear-to-r from-marigold to-[#eda71a] transition-[width] duration-500 ease-out" style={{ width: `${usedShare}%` }} />
                    </div>
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <ButtonLink href={start.cta.href} variant="coin" size="lg" className="max-sm:flex-1">
                        {start.cta.label}
                      </ButtonLink>
                      {chosen.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setChosen([])}
                          className="inline-flex h-11 items-center gap-1.5 rounded-full px-4 text-sm font-medium text-muted transition-colors hover:bg-marigold/15 hover:text-ink"
                        >
                          <ArrowCounterClockwise size={16} /> Reset
                        </button>
                      )}
                    </div>
                  </div>
                </Reveal>

                <fieldset>
                  <legend className="mb-4 font-display text-lg font-semibold">Try it: which courses would you take?</legend>
                  <div className="grid gap-2.5 md:grid-cols-2 lg:grid-cols-1">
                    {courses.map((course, index) => {
                      const on = chosen.includes(course.id);
                      const tooMuch = !on && course.priceCoins > left;
                      return (
                        <Reveal key={course.id} delay={index}>
                          <label
                            className={cn(
                              "group flex min-h-16 cursor-pointer items-center gap-4 rounded-xl border bg-paper p-3.5 pr-4 transition-all duration-200 active:scale-[0.99]",
                              on ? "border-brand shadow-[0_0_0_3px_rgb(26_24_29/0.1)]" : "border-marigold-deep/15 hover:border-marigold-deep/40 hover:shadow-card",
                              tooMuch && "cursor-not-allowed opacity-50 hover:border-marigold-deep/15 hover:shadow-none active:scale-100",
                            )}
                          >
                            <input type="checkbox" className="peer sr-only" checked={on} disabled={tooMuch} onChange={() => toggle(course.id)} />
                            <span
                              aria-hidden
                              className={cn(
                                "grid size-8 shrink-0 place-items-center rounded-lg border-2 transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink",
                                on ? "border-brand bg-brand text-chalk" : "border-marigold-deep/30 text-marigold-deep group-hover:border-marigold-deep/60",
                              )}
                            >
                              {on ? <Check size={16} weight="bold" /> : <Plus size={16} weight="bold" />}
                            </span>
                            <span className="flex-1 text-[15px] font-semibold leading-snug">{course.title}</span>
                            <Coins amount={course.priceCoins} />
                          </label>
                        </Reveal>
                      );
                    })}
                  </div>
                </fieldset>
              </div>
            );
          }}
        </Load>
      </div>
    </section>
  );
}
