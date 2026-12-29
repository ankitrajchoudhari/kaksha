"use client";

import { X } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CoinIcon } from "@/components/art/coin";
import { COMPANY } from "@/config/brand";
import { isInSection } from "@/config/navigation";
import { cn } from "@/lib/cn";
import { closeStrip } from "./strip-state";
import { useLowestPrice } from "./use-lowest-price";

/** Pages where people are working, not shopping. */
const QUIET = ["/admin", "/teach", "/learn", "/login", "/signup"];

/**
 * The pale violet line above the header, with the lowest course price. The price is read from the
 * course list, so it is always true. Closing it keeps it closed for the rest of the visit.
 */
export function OfferStrip() {
  const pathname = usePathname();
  const price = useLowestPrice();
  if (QUIET.some((path) => isInSection(pathname, path))) return null;
  return (
    <div data-offer-strip role="region" aria-label="Offer" className="relative bg-brand-strip text-brand-strip-ink">
      <Link
        href="/courses"
        className={cn("flex min-h-10 items-center justify-center gap-2 px-10 py-2 text-center text-xs font-bold leading-snug transition-opacity hover:opacity-75 sm:text-sm md:text-[0.9375rem]", price === undefined && "invisible")}
      >
        <CoinIcon size={22} />
        {price ? `Top live courses from ${price} when you join ${COMPANY}` : "Live weekend courses, open to everyone"}
      </Link>
      <button type="button" aria-label="Close offer" onClick={closeStrip} className="absolute right-1 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full hover:bg-brand-strip-ink/10 md:right-3">
        <X size={16} weight="bold" />
      </button>
    </div>
  );
}
