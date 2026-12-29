import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { promotionLook } from "@/config/promotions";
import { cn } from "@/lib/cn";
import type { BannerData } from "./promo-banner";

const SIDES = { left: "@2xl:left-[5%]", middle: "@2xl:left-1/2 @2xl:-translate-x-1/2", right: "@2xl:right-[5%]" } as const;

/** The button of a banner. In the admin preview it is plain text that looks like one, so a click doesn't leave the editor. */
export function BannerButton({ promotion, preview, className }: { promotion: Pick<BannerData, "ctaLabel" | "href">; preview?: boolean; className?: string }) {
  if (!promotion.ctaLabel) return null;
  if (preview || !promotion.href) return <span className={cn("inline-flex h-10 items-center rounded-lg bg-brand px-4 text-sm font-medium text-chalk", className)}>{promotion.ctaLabel}</span>;
  return (
    <ButtonLink href={promotion.href} size="sm" className={className}>
      {promotion.ctaLabel}
    </ButtonLink>
  );
}

/**
 * A finished banner, cut to size when it was uploaded. Wide: it fills the banner, with the button on top.
 * Narrow: its own phone cut fills the banner. Without one the wide picture is shown whole, so words
 * in it are never cut off, with the button below. Without a button the whole picture is the link.
 */
export function PictureBanner({ promotion, preview }: { promotion: BannerData; preview?: boolean }) {
  const { imageUrl, phoneImageUrl, headline, href, ctaLabel, buttonSide = "left" } = promotion;
  return (
    <div className="@container h-full">
      <div className={cn("relative flex h-full flex-col items-center justify-center overflow-hidden rounded-xl @2xl:aspect-[10/3] @2xl:w-full", promotionLook(promotion.theme).surface, phoneImageUrl && "min-h-104 @2xl:min-h-0")}>
        <h2 className="sr-only">{headline}</h2>
        {imageUrl ? (
          // Saved with the banner or at any address an admin chose, so a plain img and not next/image.
          <>
            {/* A slide can be taller than the picture, on a phone by a lot. The gap shows the picture itself, blurred, and never cuts it. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageUrl} alt="" className="absolute inset-0 size-full scale-125 object-cover blur-2xl" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageUrl} alt="" draggable={false} className={cn("relative aspect-[10/3] w-full select-none object-contain @2xl:absolute @2xl:inset-0 @2xl:h-full", phoneImageUrl && "hidden @2xl:block")} />
          </>
        ) : (
          <p className="p-8 text-center font-medium">Upload a picture to see it here</p>
        )}
        {phoneImageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={phoneImageUrl} alt="" draggable={false} className="absolute inset-0 size-full select-none object-cover @2xl:hidden" />
        )}
        {ctaLabel ? (
          <BannerButton promotion={promotion} preview={preview} className={cn("z-10 shadow-lift @2xl:absolute @2xl:bottom-[9%]", phoneImageUrl ? "absolute bottom-5" : "my-5", SIDES[buttonSide])} />
        ) : (
          href && !preview && <Link href={href} aria-label={headline} className="absolute inset-0 z-10" />
        )}
      </div>
    </div>
  );
}
