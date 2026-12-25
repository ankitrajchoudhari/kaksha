"use client";

import { Check, Plus } from "@phosphor-icons/react";
import { useState } from "react";
import { Coins } from "@/components/art/coin";
import { Coin3d } from "@/components/three/lazy";
import { ButtonLink } from "@/components/ui/button";
import { Load, Skeleton } from "@/components/ui/states";
import { useData } from "@/data/hooks";
import { cn } from "@/lib/cn";
import { formatNumber, formatRupees } from "@/lib/format";
import { NO_FILTERS } from "@/services/catalog-filters";

/** Lets people spend a recharge before they pay for one. */
export function CoinPlanner() {
  const catalog = useData("catalog.list", NO_FILTERS);
  const site = useData("site.info", undefined);
  const [chosen, setChosen] = useState<string[]>([]);

  return (
    <section className="bg-marigold-pale" aria-labelledby="coins">
      <div className="container-page grid gap-12 py-16 sm:py-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <Load query={site} skeleton={<Skeleton className="h-60 bg-marigold/20" />}>
          {({ recharge }) => {
            const courses = catalog.data?.courses ?? [];
            const spent = courses.filter((course) => chosen.includes(course.id)).reduce((total, course) => total + course.priceCoins, 0);
            const left = recharge.coins - spent;
            return (
              <>
                <div>
                  <h2 id="coins">
                    {formatRupees(recharge.amountInr)} puts {formatNumber(recharge.coins)} coins in your wallet
                  </h2>
                  <p className="mt-4 max-w-md text-lg">
                    One coin is one rupee. A course takes its price from your wallet, and whatever is left stays there for the next one.
                  </p>
                  <div className="mt-8 flex items-center gap-6">
                    <div className="size-36 shrink-0" aria-hidden>
                      <Coin3d spins={chosen.length} />
                    </div>
                    <div aria-live="polite">
                      <p className="tabular text-6xl font-bold leading-none [font-stretch:80%]">{formatNumber(left)}</p>
                      <p className="mt-1 text-lg">{chosen.length === 0 ? "coins to spend" : "coins left"}</p>
                    </div>
                  </div>
                  <ButtonLink href="/signup" variant="coin" size="lg" className="mt-8">
                    Create your wallet
                  </ButtonLink>
                </div>
                <fieldset>
                  <legend className="mb-3 text-lg font-semibold">Try it: which courses would you take?</legend>
                  <div className="divide-y divide-marigold-deep/20 border-y border-marigold-deep/20">
                    {courses.map((course) => {
                      const on = chosen.includes(course.id);
                      const tooMuch = !on && course.priceCoins > left;
                      return (
                        <label key={course.id} className={cn("flex min-h-16 cursor-pointer items-center gap-4 py-3", tooMuch && "cursor-not-allowed opacity-55")}>
                          <input
                            type="checkbox"
                            className="peer sr-only"
                            checked={on}
                            disabled={tooMuch}
                            onChange={() => setChosen(on ? chosen.filter((id) => id !== course.id) : [...chosen, course.id])}
                          />
                          <span
                            aria-hidden
                            className={cn(
                              "grid size-9 shrink-0 place-items-center rounded-md border-2 border-marigold-deep/50 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink",
                              on && "border-board bg-board text-chalk",
                            )}
                          >
                            {on ? <Check size={18} weight="bold" /> : <Plus size={18} weight="bold" />}
                          </span>
                          <span className="flex-1 font-semibold leading-tight">{course.title}</span>
                          <Coins amount={course.priceCoins} />
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              </>
            );
          }}
        </Load>
      </div>
    </section>
  );
}
