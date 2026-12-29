"use client";

import { Children, type ReactNode } from "react";
import { usePages } from "@/lib/use-pages";
import { ArrowButton } from "./carousel";

/**
 * A row of equal cards. Phone: one card and the edge of the next, to swipe. Tablet: two.
 * Desktop: four, with a round arrow on the edge when there are more.
 */
export function CardRow({ label, children }: { label: string; children: ReactNode }) {
  const { row, page, pages, go } = usePages();
  return (
    <div className="relative">
      <ul ref={row} aria-label={label} className="no-scrollbar relative -m-1 flex snap-x snap-mandatory gap-4 overflow-x-auto p-1">
        {Children.map(children, (child) => (
          <li className="w-[82%] shrink-0 snap-start scroll-ml-1 sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-3rem)/4)]">{child}</li>
        ))}
      </ul>
      {page > 0 && <ArrowButton direction="previous" label={`Previous ${label}`} onClick={() => go(page - 1)} className="absolute -left-4 top-[38%] z-10 max-md:hidden lg:-left-5" />}
      {page < pages - 1 && <ArrowButton direction="next" label={`Next ${label}`} onClick={() => go(page + 1)} className="absolute -right-4 top-[38%] z-10 max-md:hidden lg:-right-5" />}
    </div>
  );
}
