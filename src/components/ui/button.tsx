import { cva, type VariantProps } from "class-variance-authority";
import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const button = cva(
  "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-display font-medium tracking-[-0.005em] transition-[background-color,border-color,color,box-shadow,transform] duration-150 disabled:cursor-not-allowed disabled:opacity-50 aria-busy:cursor-progress [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "key bg-brand text-chalk hover:bg-brand-bright",
        coin: "key bg-marigold text-ink [--key-side:#b57a06] hover:bg-[#f8bf45]",
        outline: "border border-ink/15 bg-paper text-ink shadow-xs hover:border-ink/35 hover:bg-canvas active:scale-[0.98]",
        ghost: "text-ink hover:bg-ink/5 active:bg-ink/10",
        /** For dark backgrounds. */
        light: "bg-paper text-ink shadow-card hover:bg-chalk active:scale-[0.98]",
        danger: "key bg-ribbon text-white [--key-side:#821527] hover:bg-[#cf3049]",
      },
      size: { sm: "h-9 px-4 text-sm", md: "h-11 px-5 text-[15px]", lg: "h-13 px-7 text-base md:h-14 md:px-8", icon: "size-10" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type Variants = VariantProps<typeof button>;

export function Button({ variant, size, className, busy, disabled, ...props }: ComponentProps<"button"> & Variants & { busy?: boolean }) {
  return (
    <button type="button" className={cn(button({ variant, size }), className)} disabled={disabled || busy} aria-busy={busy} {...props} />
  );
}

export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & Variants) {
  return <Link className={cn(button({ variant, size }), className)} {...props} />;
}
