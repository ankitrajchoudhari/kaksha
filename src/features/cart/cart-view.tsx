"use client";

import { priceNow } from "@/services/catalog";
import Link from "next/link";
import { Coins } from "@/components/art/coin";
import { CoursePrice } from "@/components/ui/course-price";
import { SubjectPicture } from "@/components/art/subject-picture";
import { ButtonLink } from "@/components/ui/button";
import { Empty, Load, Skeleton } from "@/components/ui/states";
import { useData, useMe } from "@/data/hooks";
import { formatDayMonth, plural } from "@/lib/format";
import { useHydrated } from "@/lib/use-hydrated";
import { NO_FILTERS } from "@/services/catalog-filters";
import { removeFromCart, useCart } from "./cart-store";

/**
 * The courses someone has put aside, and what they cost together. Each one is enrolled in from
 * its own page, because enrolling asks for the name on the certificate and takes the coins.
 */
export function CartView() {
  const cart = useCart();
  const catalog = useData("catalog.list", NO_FILTERS);
  const me = useMe();
  const hydrated = useHydrated();
  const waiting = <Skeleton className="h-60" />;
  if (!hydrated) return waiting;
  return (
    <Load query={catalog} skeleton={waiting}>
      {({ courses }) => {
        // Leave out courses that have closed or that they have joined since.
        const chosen = cart.flatMap((slug) => courses.find((course) => course.slug === slug && !course.enrolled) ?? []);
        if (chosen.length === 0) {
          return (
            <Empty title="Your cart is empty" action={<ButtonLink href="/courses">Browse workshops</ButtonLink>}>
              Add a workshop from its page and it will wait for you here.
            </Empty>
          );
        }
        const total = chosen.reduce((sum, course) => sum + priceNow(course), 0);
        const balance = me.data?.user ? me.data.balance : null;
        const short = balance === null ? 0 : Math.max(0, total - balance);
        return (
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12">
            <div>
              <p className="font-semibold">{plural(chosen.length, "workshop")} in your cart</p>
              <ul className="mt-3 divide-y divide-line border-y border-line">
                {chosen.map((course) => (
                  <li key={course.id} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-4 py-4 sm:grid-cols-[9rem_minmax(0,1fr)_auto]">
                    <div className="relative aspect-video self-start overflow-hidden rounded-lg">
                      <SubjectPicture category={course.category} cover={course.coverUrl} sizes="160px" />
                    </div>
                    <div>
                      <h2 className="text-base font-semibold leading-snug">
                        <Link href={`/courses/${course.slug}`} className="transition-colors hover:text-brand">
                          {course.title}
                        </Link>
                      </h2>
                      <p className="mt-1 text-sm text-muted">{course.instructors.join(" and ")}</p>
                      <p className="mt-1 text-sm text-muted">
                        {course.startsAt && `Starts ${formatDayMonth(course.startsAt)} · `}
                        {plural(course.sessionCount, "class", "classes")}
                      </p>
                      <button type="button" onClick={() => removeFromCart(course.slug)} aria-label={`Remove ${course.title}`} className="mt-1 h-8 text-sm font-medium text-accent transition-colors hover:text-brand-bright">
                        Remove
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-3 max-sm:col-span-2 sm:flex-col sm:items-end sm:justify-start">
                      <CoursePrice course={course} size={20} className="text-lg font-bold" />
                      <ButtonLink href={`/courses/${course.slug}#enrol`} size="sm">
                        Enrol
                      </ButtonLink>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <aside className="surface rounded-xl p-6 lg:sticky lg:top-24">
              <p className="text-sm font-medium text-muted">Total</p>
              <Coins amount={total} size={30} className="mt-1 text-4xl font-bold" />
              {balance !== null && <p className="mt-3 text-sm text-muted">You have {plural(balance, "coin")} in your wallet.</p>}
              {short > 0 ? (
                <ButtonLink href="/wallet?next=/cart" variant="coin" className="mt-5 w-full">
                  Recharge your wallet
                </ButtonLink>
              ) : balance === null ? (
                <ButtonLink href="/login?next=/cart" className="mt-5 w-full">
                  Log in to enrol
                </ButtonLink>
              ) : (
                <p className="mt-3 text-sm">You have enough coins for everything here. Enrol in each workshop to take your seat.</p>
              )}
            </aside>
          </div>
        );
      }}
    </Load>
  );
}
