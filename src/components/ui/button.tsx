import { cva, type VariantProps } from "class-variance-authority";
import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const button = cva(
  "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-lg font-display font-medium transition-[background-color,border-color,color,box-shadow,transform] duration-100 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 aria-busy:cursor-progress [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-brand text-chalk hover:bg-brand-bright",
        coin: "bg-marigold text-ink hover:bg-[#f8bf45]",
        outline: "border border-brand bg-paper text-accent hover:bg-accent-pale",
        ghost: "text-accent hover:text-brand-bright",
        /** For dark backgrounds. */
        light: "bg-chalk text-brand hover:bg-accent-pale",
        danger: "bg-ribbon text-white hover:bg-[#c9362d]",
      },
      size: { sm: "h-10 px-4 text-sm", md: "h-12 px-6 text-base", lg: "h-12 px-6 text-base", icon: "size-10" },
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
