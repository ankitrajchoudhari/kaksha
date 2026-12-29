import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface HeroPanelProps {
  /** The words, on a white card. */
  children: ReactNode;
  /** What stands on the right. It is decoration, so it is hidden from screen readers. */
  art: ReactNode;
  /** Background of the whole banner, and of the slanted part behind the picture. */
  className?: string;
  slab?: string;
}

/**
 * The shape every home banner shares: a flat colour, a slanted second colour, a white card on
 * the left and a picture on the right. Narrow: the picture on top, the card overlapping it.
 * It follows its own width, not the screen's, so the admin preview shows exactly what a phone shows.
 */
export const HeroPanel = ({ children, art, className, slab }: HeroPanelProps) => (
  <div className="@container h-full">
    <div className={cn("relative isolate flex h-full flex-col overflow-hidden rounded-xl @2xl:min-h-[22.5rem] @2xl:flex-row @2xl:items-center", className)}>
      <div aria-hidden className={cn("absolute inset-0 -z-10 [clip-path:polygon(85%_0,100%_0,100%_100%,35%_100%)]", slab)} />
      <div aria-hidden className="relative h-52 shrink-0 @2xl:absolute @2xl:inset-y-0 @2xl:right-0 @2xl:-z-10 @2xl:h-auto @2xl:w-1/2 @6xl:w-[56%]">
        {art}
      </div>
      <div className="z-10 mx-4 -mt-5 mb-4 flex-1 rounded-md bg-paper p-6 text-ink shadow-lift @2xl:my-8 @2xl:ml-10 @2xl:mr-0 @2xl:max-w-[20rem] @2xl:p-7 @4xl:ml-15 @4xl:max-w-[25.5rem]">{children}</div>
    </div>
  </div>
);
