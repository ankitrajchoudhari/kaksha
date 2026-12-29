"use client";

import { useEffect, useRef, useState } from "react";

/** A row that scrolls sideways, counted in pages: how many it has at its present width, and which one is showing. */
export function usePages() {
  const row = useRef<HTMLUListElement>(null);
  const [{ page, pages }, setState] = useState({ page: 0, pages: 1 });

  useEffect(() => {
    const element = row.current;
    if (!element) return;
    const measure = () => {
      const room = element.scrollWidth - element.clientWidth;
      const count = room > 1 ? Math.ceil(room / element.clientWidth - 0.05) + 1 : 1;
      const at = room > 1 ? Math.round((element.scrollLeft / room) * (count - 1)) : 0;
      setState((current) => (current.page === at && current.pages === count ? current : { page: at, pages: count }));
    };
    measure();
    const resized = new ResizeObserver(measure);
    resized.observe(element);
    element.addEventListener("scroll", measure, { passive: true });
    return () => {
      resized.disconnect();
      element.removeEventListener("scroll", measure);
    };
  }, []);

  /** Goes round: one past the last page is the first. */
  const go = (to: number) => {
    const element = row.current;
    if (!element || pages < 2) return;
    const target = ((to % pages) + pages) % pages;
    const room = element.scrollWidth - element.clientWidth;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollTo({ left: (room * target) / (pages - 1), behavior: still ? "auto" : "smooth" });
  };
  return { row, page, pages, go };
}
