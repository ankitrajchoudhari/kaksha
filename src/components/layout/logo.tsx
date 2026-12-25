import Link from "next/link";
import { cn } from "@/lib/cn";

/** The name written on a small slate. */
export const Logo = ({ className }: { className?: string }) => (
  <Link href="/" className={cn("inline-flex items-center gap-2.5", className)} aria-label="Kaksha home">
    <span aria-hidden className="grid size-9 place-items-center rounded-sm border-[3px] border-[#c08a4e] bg-board pt-0.5 font-hindi text-xl font-bold leading-none text-chalk">
      क
    </span>
    <span aria-hidden className="text-[1.6rem] font-bold leading-none tracking-tight [font-stretch:88%]">
      Kaksha
    </span>
  </Link>
);
