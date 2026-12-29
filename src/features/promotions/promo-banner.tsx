import { ArrowRight, CalendarBlank, Chalkboard } from "@phosphor-icons/react";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { CoursePrice } from "@/components/ui/course-price";
import { SubjectPicture } from "@/components/art/subject-picture";
import { ButtonLink } from "@/components/ui/button";
import { CATEGORIES } from "@/config/catalog";
import { promotionLook } from "@/config/promotions";
import { cn } from "@/lib/cn";
import { formatDayMonth, plural } from "@/lib/format";
import type { PromotionView } from "@/services/promotions";
import { PictureBanner } from "./picture-banner";

/** Everything a banner needs to draw. The admin preview builds one of these from the form. */
export type BannerData = Pick<
  PromotionView,
  "style" | "theme" | "eyebrow" | "headline" | "body" | "ctaLabel" | "href" | "imageUrl" | "phoneImageUrl" | "buttonSide" | "offers" | "course"
>;

/**
 * Draws one promotion. The same component is the live banner and the admin preview.
 * Layout follows the banner's own width (container queries), so the admin preview at phone
 * width looks exactly like a phone.
 */
export function PromoBanner({ promotion, preview }: { promotion: BannerData; preview?: boolean }) {
  if (promotion.style === "picture") return <PictureBanner promotion={promotion} preview={preview} />;
  if (promotion.style === "announcement") {
    return (
      <div className="@container">
        <Announcement promotion={promotion} preview={preview} />
      </div>
    );
  }
  const look = promotionLook(promotion.theme);
  return (
    <div className="@container h-full">
      <div className={cn("relative isolate h-full overflow-hidden rounded-2xl", look.surface)}>
        {/* A hairline just inside the edge, so dark banners don't look cut out of the page. */}
        {!look.bordered && <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-current/8" />}
        {promotion.style === "course" ? <CourseBody promotion={promotion} preview={preview} /> : <CampaignBody promotion={promotion} preview={preview} />}
      </div>
    </div>
  );
}

/** The call to action. In the admin preview it is a plain span, so clicking it doesn't leave the editor. */
function Cta({ promotion, preview, className }: { promotion: BannerData; preview?: boolean; className?: string }) {
  if (!promotion.ctaLabel) return null;
  const look = promotionLook(promotion.theme);
  if (preview || !promotion.href) {
    return (
      <span className={cn("inline-flex h-12 items-center gap-2 self-start rounded-lg px-6 font-display text-base font-medium", look.button === "light" ? "bg-chalk text-brand" : "bg-brand text-chalk", className)}>
        {promotion.ctaLabel}
      </span>
    );
  }
  return (
    <ButtonLink href={promotion.href} variant={look.button} className={cn("self-start", className)}>
      {promotion.ctaLabel}
    </ButtonLink>
  );
}

/** Headline block shared by the campaign and course styles: a ruled label, the headline and the text. */
function Lead({ promotion, children }: { promotion: BannerData; children?: ReactNode }) {
  const look = promotionLook(promotion.theme);
  return (
    <div className="flex flex-col justify-center">
      {promotion.eyebrow && (
        <p className={cn("flex items-center gap-3 text-sm font-semibold", look.muted)}>
          <span aria-hidden className="h-px w-8 bg-current" />
          {promotion.eyebrow}
        </p>
      )}
      <h2 className="mt-4 text-balance text-[clamp(1.75rem,4.2vw,3rem)] leading-[1.04] tracking-[-0.035em]">{promotion.headline}</h2>
      {promotion.body && <p className={cn("mt-4 max-w-md text-pretty text-base leading-relaxed @3xl:text-base", look.muted)}>{promotion.body}</p>}
      {children}
    </div>
  );
}

/**
 * Narrow (phone) and medium (tablet): the headline, then the offers listed under it.
 * Wide (desktop): the headline on the left, the offers listed on the right.
 * Offers are lines of type between hairlines, not boxes, so the banner reads as one piece.
 */
function CampaignBody({ promotion, preview }: { promotion: BannerData; preview?: boolean }) {
  const look = promotionLook(promotion.theme);
  return (
    <div className="grid h-full content-center items-center gap-8 p-6 @3xl:gap-10 @3xl:p-10 @5xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] @5xl:gap-16 @5xl:px-14 @5xl:py-12">
      <Lead promotion={promotion}>
        <Cta promotion={promotion} preview={preview} className="mt-7" />
      </Lead>
      {promotion.offers.length > 0 ? (
        <ol className={cn("border-t", look.rule)}>
          {promotion.offers.map((offer, index) => (
            <li key={`${offer.title}-${index}`} className={cn("grid grid-cols-[2rem_minmax(0,1fr)] items-baseline gap-x-3 gap-y-1 border-b py-4 @xl:grid-cols-[2.5rem_minmax(0,1fr)_auto] @3xl:py-5", look.rule)}>
              <span className={cn("tabular font-display text-sm", look.muted)}>{String(index + 1).padStart(2, "0")}</span>
              <span className="font-display text-base font-medium leading-snug @3xl:text-lg">{offer.title}</span>
              {offer.note && <span className={cn("col-start-2 text-sm @xl:col-start-3 @xl:text-right", look.muted)}>{offer.note}</span>}
            </li>
          ))}
        </ol>
      ) : promotion.imageUrl ? (
        // Admins can point at any address, so this stays a plain img rather than next/image.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={promotion.imageUrl} alt="" className="mx-auto max-h-72 w-auto object-contain" />
      ) : null}
    </div>
  );
}

/** One course: what it costs and when it starts, with its picture standing on a pool of its colour. */
function CourseBody({ promotion, preview }: { promotion: BannerData; preview?: boolean }) {
  const look = promotionLook(promotion.theme);
  const course = promotion.course;
  const accent = course ? CATEGORIES[course.category].color : undefined;
  return (
    <div
      className="grid h-full content-center items-center gap-6 p-6 @2xl:grid-cols-[minmax(0,1fr)_14rem] @2xl:gap-8 @3xl:p-10 @5xl:grid-cols-[minmax(0,1fr)_20rem] @5xl:gap-12 @5xl:px-14 @5xl:py-12"
      style={accent ? ({ "--accent": accent } as CSSProperties) : undefined}
    >
      <Lead promotion={promotion}>
        {course && (
          <dl className={cn("mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-t pt-5 text-sm", look.rule)}>
            <div>
              <dt className="sr-only">Price</dt>
              <dd>
                <CoursePrice course={course} size={20} className="text-lg font-bold" />
              </dd>
            </div>
            {course.startsAt && (
              <div className={cn("inline-flex items-center gap-1.5", look.muted)}>
                <dt className="sr-only">Starts</dt>
                <CalendarBlank size={16} aria-hidden />
                <dd>Starts {formatDayMonth(course.startsAt)}</dd>
              </div>
            )}
            <div className={cn("inline-flex items-center gap-1.5", look.muted)}>
              <dt className="sr-only">Length</dt>
              <Chalkboard size={16} aria-hidden />
              <dd>{plural(course.sessionCount, "class", "classes")}</dd>
            </div>
          </dl>
        )}
        <Cta promotion={promotion} preview={preview} className="mt-7" />
      </Lead>
      <div className="relative grid h-36 w-full place-items-center @max-2xl:order-first @2xl:h-48 @5xl:h-64">
        {promotion.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={promotion.imageUrl} alt="" className="relative max-h-full w-full object-contain" />
        ) : course ? (
          <div className="relative size-full overflow-hidden rounded-xl">
            <SubjectPicture category={course.category} cover={course.coverUrl} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** One line: label, headline, link. Sits like a ribbon across the page. */
function Announcement({ promotion, preview }: { promotion: BannerData; preview?: boolean }) {
  const look = promotionLook(promotion.theme);
  const inner = (
    <>
      {promotion.eyebrow && <span className="eyebrow shrink-0 opacity-80 @max-md:hidden">{promotion.eyebrow}</span>}
      <span className="min-w-0 flex-1 font-display text-base font-medium leading-snug @3xl:text-base">{promotion.headline}</span>
      {promotion.ctaLabel && (
        <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold transition-opacity group-hover:opacity-80">
          {promotion.ctaLabel} <ArrowRight size={14} weight="bold" className="transition-transform group-hover:translate-x-0.5" />
        </span>
      )}
    </>
  );
  const className = cn("group relative isolate flex items-center gap-4 overflow-hidden rounded-2xl px-5 py-4 @3xl:px-6", look.surface);
  return preview || !promotion.href ? (
    <div className={className}>{inner}</div>
  ) : (
    <Link href={promotion.href} className={className}>
      {inner}
    </Link>
  );
}
