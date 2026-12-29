import Image from "next/image";
import Link from "next/link";
import { SUB_BRAND } from "@/config/brand";
import { cn } from "@/lib/cn";

interface LogoProps {
  className?: string;
  /** `light` is for dark backgrounds: the black letters turn white. */
  tone?: "dark" | "light";
  /** Where it leads: the home page for guests, a signed-in person's own home otherwise. */
  href?: string;
  label?: string;
}

/** The DeepTrustxAI logo with Kaksha, its teaching side, small underneath, starting below the "p" of Deep (44% along the picture). The link carries the name, so the picture itself has no alt text. */
export const Logo = ({ className, tone = "dark", href = "/", label = "DeepTrustxAI home" }: LogoProps) => (
  <Link href={href} className={cn("inline-flex shrink-0 flex-col justify-center gap-0.5", className)} aria-label={label}>
    <Image src={tone === "light" ? "/images/logo-light.webp" : "/images/logo.webp"} alt="" width={792} height={180} unoptimized priority={tone === "dark"} draggable={false} className="h-5.5 w-auto min-[375px]:h-6 md:h-7 lg:h-7.5" />
    <span className={cn("ml-[44%] self-start text-xs font-semibold leading-none tracking-wide", tone === "light" ? "text-chalk-soft" : "text-muted")}>{SUB_BRAND}</span>
  </Link>
);
