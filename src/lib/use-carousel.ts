"use client";

import { useEffect, useState } from "react";
import { CAROUSEL_INTERVAL_MS } from "@/config/promotions";

/**
 * Advances on a timer, round and round, unless paused or the tab is hidden. It also runs for people
 * whose system asks for less motion (Windows with "Animation effects" off does): for them the
 * change is a soft fade instead of a slide, see "slide-in" in globals.css.
 */
export function useAutoAdvance(count: number, paused: boolean) {
  const [index, setIndex] = useState(0);
  const running = count > 1 && !paused;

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
