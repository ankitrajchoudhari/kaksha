import { cva, type VariantProps } from "class-variance-authority";
import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const button = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-semibold disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "key bg-board text-chalk hover:bg-[#1c5e4a]",
        coin: "key bg-marigold text-ink [--key-side:#b57a06] hover:bg-[#f8bf45]",
        outline: "border border-ink/25 bg-paper text-ink hover:border-ink/60",
        ghost: "text-ink hover:bg-ink/6",
        danger: "key bg-ribbon text-white [--key-side:#821527] hover:bg-[#cf3049]",
      },
      size: { sm: "h-9 px-3 text-[15px]", md: "h-11 px-5", lg: "h-13 px-7 text-lg", icon: "size-10" },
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
