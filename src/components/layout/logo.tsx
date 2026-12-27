import Link from "next/link";
import { cn } from "@/lib/cn";

/** The name written on a small slate. `light` is for dark backgrounds. */
interface LogoProps {
  className?: string;
  tone?: "dark" | "light";
  /** Where it leads: the home page for guests, a signed-in person's own home otherwise. */
  href?: string;
  label?: string;
}

export const Logo = ({ className, tone = "dark", href = "/", label = "Kaksha home" }: LogoProps) => (
  <Link href={href} className={cn("group inline-flex items-center gap-2.5", className)} aria-label={label}>
    <span
      aria-hidden
      className="grid size-9 place-items-center rounded-md bg-linear-to-br from-brand-bright to-brand-deep pt-0.5 font-hindi text-xl font-bold leading-none text-chalk shadow-[inset_0_0_0_2px_#c08a4e] transition-transform duration-300 group-hover:-rotate-6"
    >
      क
    </span>
    <span aria-hidden className={cn("font-display text-[1.35rem] font-bold leading-none tracking-tight", tone === "light" ? "text-chalk" : "text-ink")}>
      Kaksha
    </span>
  </Link>
);
