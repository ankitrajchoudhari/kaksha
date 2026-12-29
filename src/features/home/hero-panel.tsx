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
 * the left and a picture on the right. Phone: the picture on top, the card overlapping it.
 */
export const HeroPanel = ({ children, art, className, slab }: HeroPanelProps) => (
  <div className={cn("relative isolate flex h-full flex-col overflow-hidden max-md:rounded-xl md:min-h-[22.5rem] md:flex-row md:items-center", className)}>
    <div aria-hidden className={cn("absolute inset-0 -z-10 [clip-path:polygon(85%_0,100%_0,100%_100%,35%_100%)]", slab)} />
    <div aria-hidden className="relative h-52 shrink-0 md:absolute md:inset-y-0 md:right-0 md:-z-10 md:h-auto md:w-1/2 xl:w-[56%]">
      {art}
    </div>
    <div className="z-10 mx-4 mb-4 flex-1 rounded-md bg-paper p-6 text-ink shadow-lift max-md:-mt-5 md:mx-0 md:my-8 md:ml-10 md:max-w-[20rem] lg:max-w-[25.5rem] md:p-7 lg:ml-15">{children}</div>
  </div>
);
