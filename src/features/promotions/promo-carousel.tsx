"use client";

import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Skeleton } from "@/components/ui/states";
import { CAROUSEL_INTERVAL_MS } from "@/config/promotions";
import { useData } from "@/data/hooks";
import type { PromotionPlacement } from "@/domain/types";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { PromoBanner } from "./promo-banner";

const SWIPE_PX = 48;

/** Advances on a timer unless paused, the tab is hidden, or the visitor prefers less motion. */
function useAutoAdvance(count: number, paused: boolean) {
  const [index, setIndex] = useState(0);
  const still = useReducedMotion();
  const running = count > 1 && !paused && !still;

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") setIndex((current) => (current + 1) % count);
    }, CAROUSEL_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [running, count, index]);

  // If promotions are removed while someone is looking, don't point past the end.
  const safe = count ? index % count : 0;
  const go = (to: number) => setIndex(((to % count) + count) % count);
  return { index: safe, go, running };
}

/**
 * The live promotions for one place on the site, one at a time.
 * Hover or keyboard focus pauses it; on touch screens a swipe moves it.
 * Shows nothing at all when there is nothing live.
 */
export function PromoCarousel({ placement, className }: { placement: PromotionPlacement; className?: string }) {
  const query = useData("promotion.live", { placement });
  const promotions = query.data ?? [];
  const [paused, setPaused] = useState(false);
  const { index, go, running } = useAutoAdvance(promotions.length, paused);
  const swipeFrom = useRef<number | null>(null);
  // A swipe ends with a tap on whatever is under the finger; that tap must not open the link.
  const swiped = useRef(false);

  if (query.isPending) return <PromoSkeleton className={className} placement={placement} />;
  if (promotions.length === 0) return null;

  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType === "touch") swipeFrom.current = event.clientX;
  };
  const onPointerUp = (event: PointerEvent) => {
    if (swipeFrom.current === null) return;
    const moved = event.clientX - swipeFrom.current;
    swipeFrom.current = null;
    swiped.current = Math.abs(moved) > SWIPE_PX;
    if (swiped.current) go(index + (moved < 0 ? 1 : -1));
  };

  const many = promotions.length > 1;
  return (
    <section
      aria-roledescription="carousel"
      aria-label="Offers and news"
      className={cn("group/carousel relative", className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onClickCapture={(event) => {
        if (!swiped.current) return;
        swiped.current = false;
        event.preventDefault();
      }}
    >
      {/* Every slide sits in the same grid cell, so the carousel is as tall as the tallest one and never jumps. */}
      <div className="grid">
        {promotions.map((promotion, position) => {
          const current = position === index;
          return (
            <div
              key={promotion.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${position + 1} of ${promotions.length}`}
              inert={!current}
              className={cn(
                "[grid-area:1/1] transition-[opacity,transform] duration-700 ease-out",
                current ? "opacity-100" : "pointer-events-none scale-[0.985] opacity-0",
              )}
            >
              <PromoBanner promotion={promotion} />
            </div>
          );
        })}
      </div>

      {many && (
        <>
          <div className="mt-3 flex items-center justify-center gap-2">
            {promotions.map((promotion, position) => (
              <button
                key={promotion.id}
                type="button"
                aria-label={`Show offer ${position + 1}`}
                aria-current={position === index}
                onClick={() => go(position)}
                className={cn("relative h-1.5 overflow-hidden rounded-full bg-ink/15 transition-all duration-300", position === index ? "w-8" : "w-1.5 hover:bg-ink/30")}
              >
                {/* Fills up while the current slide is on screen, then the carousel moves on. */}
                {position === index && running && (
                  <span
                    key={index}
                    className="absolute inset-y-0 left-0 rounded-full bg-ink"
                    style={{ animation: `grow ${CAROUSEL_INTERVAL_MS}ms linear forwards` } as CSSProperties}
                  />
                )}
                {position === index && !running && <span className="absolute inset-0 rounded-full bg-ink" />}
              </button>
            ))}
          </div>
          {(["previous", "next"] as const).map((direction) => (
            <button
              key={direction}
              type="button"
              aria-label={direction === "next" ? "Next offer" : "Previous offer"}
              onClick={() => go(index + (direction === "next" ? 1 : -1))}
              className={cn(
                "absolute top-[calc(50%-1rem)] z-10 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-paper text-ink opacity-0 shadow-lift transition-opacity focus-visible:opacity-100 group-hover/carousel:opacity-100 lg:grid",
                direction === "next" ? "-right-5" : "-left-5",
              )}
            >
              {direction === "next" ? <CaretRight size={18} weight="bold" /> : <CaretLeft size={18} weight="bold" />}
            </button>
          ))}
        </>
      )}
    </section>
  );
}

/** Shaped like the banner that is on its way, so nothing moves when it arrives. */
export function PromoSkeleton({ className, placement }: { className?: string; placement: PromotionPlacement }) {
  if (placement === "courses") return <Skeleton className={cn("h-16 rounded-2xl", className)} />;
  const bar = "rounded-full bg-paper/70";
  return (
    <div role="status" aria-label="Loading offers" className={cn("shimmer rounded-2xl bg-wall p-6 md:p-10 lg:rounded-[1.75rem] lg:p-14", className)}>
      <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
        <div className="grid gap-4">
          <div className={cn("h-3 w-32", bar)} />
          <div className="h-10 w-4/5 rounded-lg bg-paper/70 md:h-12" />
          <div className={cn("h-4 w-3/5", bar)} />
          <div className={cn("mt-3 h-11 w-40", bar)} />
        </div>
        <div className="divide-y divide-paper/80 border-y border-paper/80 max-md:hidden">
          {[0, 1, 2].map((key) => (
            <div key={key} className="flex items-center gap-4 py-5">
              <div className={cn("h-3 w-6", bar)} />
              <div className={cn("h-4 flex-1", bar)} />
              <div className={cn("h-3 w-16", bar)} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
