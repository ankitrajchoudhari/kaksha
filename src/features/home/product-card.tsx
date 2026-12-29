"use client";

import * as HoverCard from "@radix-ui/react-hover-card";
import { Check, Star } from "@phosphor-icons/react";
import Link from "next/link";
import { useState, type FocusEvent, type ReactNode } from "react";
import { SubjectPicture } from "@/components/art/subject-picture";
import { Skeleton } from "@/components/ui/states";
import { OfferTag, OldPrice } from "@/components/ui/course-price";
import { DAY } from "@/domain/time";
import { AddToCart } from "@/features/cart/add-to-cart";
import { startsOn } from "@/features/home/weekend";
import { cn } from "@/lib/cn";
import { formatNumber, formatRupees, formatWeekday, plural } from "@/lib/format";
import type { CourseSummary } from "@/services/catalog";
import { inRupees, type Recharge } from "./open-courses";

const BADGES = {
  "Few seats left": "bg-brand text-chalk",
  "Top rated": "bg-[#c5e6e3] text-[#0c4a47]",
  "Starting soon": "bg-marigold-pale text-marigold-deep",
};
type Badge = keyof typeof BADGES;

/** One badge at most, and only for something that is true right now. */
export function badgeFor({ seatsLeft, rating, startsAt }: Pick<CourseSummary, "seatsLeft" | "rating" | "startsAt">, now: number): Badge | null {
  if (seatsLeft !== null && seatsLeft > 0 && seatsLeft <= 5) return "Few seats left";
  if (rating && rating.count >= 5 && rating.average >= 4.5) return "Top rated";
  const wait = startsAt ? Date.parse(startsAt) - now : -1;
  return wait > 0 && wait <= 10 * DAY ? "Starting soon" : null;
}

const BadgeTag = ({ badge }: { badge: Badge }) => (
  <span className={cn("inline-flex h-6 items-center gap-1 rounded px-2 text-xs font-bold", BADGES[badge])}>
    {badge}
  </span>
);

/** A small outlined fact, such as "4.7" or "8 classes". */
export const Chip = ({ children }: { children: ReactNode }) => (
  <span className="tabular inline-flex h-6 items-center gap-1 whitespace-nowrap rounded border border-line bg-paper px-1.5 text-xs text-muted">{children}</span>
);

/** Closes the panel that is open now. Only one is ever open on the page. */
let closeOther: (() => void) | null = null;

/** Opens with the pointer or the keyboard, and shuts any other card's panel at once, so two never overlap. */
function useOnePanel() {
  const [open, setOpen] = useState(false);
  const [close] = useState(() => () => setOpen(false));
  const change = (next: boolean) => {
    if (next) {
      if (closeOther !== close) closeOther?.();
      closeOther = close;
    } else if (closeOther === close) closeOther = null;
    setOpen(next);
  };
  return [open, change] as const;
}

/** A click also gives focus. Only focus from the keyboard should open the panel, or it would stay open after the click. */
const keyboardOnly = (event: FocusEvent<HTMLElement>) => {
  if (!event.target.matches(":focus-visible")) event.preventDefault();
};

/**
 * A course as something to buy: an inset picture, the title, badge and rating, and the price in
 * rupees. With a mouse or the keyboard, a panel opens beside it with what the course covers.
 */
export function ProductCard({ course, recharge, now, withCart }: { course: CourseSummary; recharge: Recharge; now: number; withCart?: boolean }) {
  const badge = badgeFor(course, now);
  const [open, setOpen] = useOnePanel();
  const begun = course.startsAt !== null && Date.parse(course.startsAt) <= now;
  const when = !course.startsAt ? "Dates to be announced" : begun ? `Next class ${formatWeekday(course.currentStartsAt ?? course.startsAt).replace(",", "")}` : startsOn(course.startsAt);
  const chips = (
    <>
      {badge && <BadgeTag badge={badge} />}
      {course.rating && (
        <>
          <Chip>
            <Star size={13} weight="fill" className="text-star" />
            <span className="sr-only">Rated </span>
            {course.rating.average}
          </Chip>
          <Chip>{plural(course.rating.count, "rating")}</Chip>
        </>
      )}
      <Chip>{plural(course.sessionCount, "live class", "live classes")}</Chip>
    </>
  );
  const price = inRupees(course.offer?.price ?? course.priceCoins, recharge);
  return (
    <HoverCard.Root open={open} onOpenChange={setOpen} openDelay={120} closeDelay={120}>
      <HoverCard.Trigger asChild onFocus={keyboardOnly}>
        <article className="group relative flex h-full flex-col rounded-2xl border border-line bg-paper p-2.5 transition-[background-color,box-shadow] duration-200 hover:bg-wall/70 hover:shadow-card data-[state=open]:bg-wall/70">
          <div className="relative aspect-video overflow-hidden rounded-xl">
            <SubjectPicture category={course.category} cover={course.coverUrl} sizes="(min-width:1024px) 280px, (min-width:640px) 50vw, 82vw" />
          </div>
          <div className="flex flex-1 flex-col px-1.5 pb-1.5 pt-3">
            <h3 className="text-[1.0625rem] font-semibold leading-snug">
              <Link href={`/courses/${course.slug}`} className="transition-colors after:absolute after:inset-0 after:rounded-2xl group-hover:text-brand">
                {course.title}
              </Link>
            </h3>
            <p className="mt-1 truncate text-sm text-muted">{course.instructors.join(", ")}</p>
            <p className="mt-0.5 text-sm text-muted">{when}</p>
            <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">{chips}</div>
            <div className="mt-3 flex min-h-10 flex-wrap items-center justify-between gap-2">
              <p className="tabular flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-lg font-bold">{formatRupees(price)}</span>
                {course.offer && <OldPrice className="text-sm">{formatRupees(inRupees(course.priceCoins, recharge))}</OldPrice>}
                {course.offer && <OfferTag offer={course.offer} />}
              </p>
              {withCart && <AddToCart slug={course.slug} compact className="relative z-10" />}
            </div>
          </div>
        </article>
      </HoverCard.Trigger>
      <HoverCard.Portal>
        <HoverCard.Content side="right" sideOffset={2} arrowPadding={24} collisionPadding={12} hideWhenDetached className="z-40 w-[18.5rem] animate-fade rounded-xl border border-line bg-paper p-5 shadow-lift">
          <p className="text-lg font-semibold leading-snug">{course.title}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            {badge && <BadgeTag badge={badge} />}
            <span className="font-semibold text-[#1f6b4f]">{when}</span>
          </div>
          <p className="mt-2 text-xs text-muted">
            {formatNumber(course.totalHours)} total hours · {course.level} · {course.language}
          </p>
          <p className="mt-3 text-sm">{course.summary}</p>
          <ul className="mt-3 grid gap-2 text-sm">
            {course.highlights.map((item) => (
              <li key={item} className="flex gap-2.5">
                <Check size={16} className="mt-0.5 shrink-0 text-brand" /> {item}
              </li>
            ))}
          </ul>
          <AddToCart slug={course.slug} primary className="mt-4 w-full" />
          {/* The little arrow that points at the card. It covers the panel's edge so the two look like one shape. */}
          <HoverCard.Arrow asChild width={24} height={12}>
            <svg viewBox="0 0 24 12" className="-mt-px block overflow-visible">
              <path d="M0 0 12 11 24 0" className="fill-paper stroke-line" />
            </svg>
          </HoverCard.Arrow>
        </HoverCard.Content>
      </HoverCard.Portal>
    </HoverCard.Root>
  );
}

export const ProductRowSkeleton = () => (
  <div className="flex gap-4 overflow-hidden">
    {[0, 1, 2, 3].map((key) => (
      <Skeleton key={key} className="h-88 w-[82%] shrink-0 rounded-2xl sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-3rem)/4)]" />
    ))}
  </div>
);
