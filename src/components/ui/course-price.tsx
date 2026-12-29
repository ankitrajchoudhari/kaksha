import type { ReactNode } from "react";
import { Coins } from "@/components/art/coin";
import { cn } from "@/lib/cn";
import type { CourseSummary } from "@/services/catalog";

type Priced = Pick<CourseSummary, "priceCoins" | "offer">;

/** "20% off" or "50 coins off", beside a price that was cut. */
export const OfferTag = ({ offer, className }: { offer: NonNullable<Priced["offer"]>; className?: string }) => (
  <span className={cn("inline-flex h-6 items-center whitespace-nowrap rounded bg-[#d5f1e0] px-2 text-xs font-bold text-[#14532d]", className)}>{offer.text}</span>
);

/** The usual price with a line through it. */
export const OldPrice = ({ children, className }: { children: ReactNode; className?: string }) => (
  <s className={cn("tabular font-normal opacity-65", className)}>
    <span className="sr-only">Usual price </span>
    {children}
  </s>
);

/** What a workshop costs today, in coins. While a coupon is shown on the site, the usual price is crossed out beside it. */
export const CoursePrice = ({ course, size, className }: { course: Priced; size?: number; className?: string }) => (
  <span className="inline-flex flex-wrap items-baseline gap-x-2">
    <Coins amount={course.offer?.price ?? course.priceCoins} size={size} className={className} />
    {course.offer && <OldPrice className="text-sm">{course.priceCoins}</OldPrice>}
  </span>
);
