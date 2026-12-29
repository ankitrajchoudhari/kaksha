"use client";

import Image from "next/image";
import { CoursePrice } from "@/components/ui/course-price";
import { SubjectPicture } from "@/components/art/subject-picture";
import { ButtonLink } from "@/components/ui/button";
import { Carousel, type Slide } from "@/components/ui/carousel";
import { COMPANY } from "@/config/brand";
import { promotionLook } from "@/config/promotions";
import { useData } from "@/data/hooks";
import { useLowestPrice } from "@/features/offers/use-lowest-price";
import { formatDayMonth, plural } from "@/lib/format";
import type { PromotionView } from "@/services/promotions";
import { HeroPanel } from "./hero-panel";

const HEADING = "text-[1.75rem] font-medium leading-tight md:text-[2rem]";
const WORKSHOP_TITLE = "Join our next workshop";

/** The top of the home page: the price offer, the workshop, then the live promotions for "home". */
export function HeroCarousel({ banner }: { banner: string | null }) {
  const promotions = useData("promotion.live", { placement: "home" }).data ?? [];
  const slides: Slide[] = [
    { id: "offer", content: <OfferSlide /> },
    { id: "workshop", content: <WorkshopSlide banner={banner} /> },
    ...promotions.map((promotion) => ({ id: promotion.id, content: <PromotionSlide promotion={promotion} /> })),
  ];
  return (
    <div className="container-page max-md:pt-4">
      <Carousel label="Featured" slides={slides} />
    </div>
  );
}

/** Hands on a keyboard, under a search box drawn here so its words stay sharp and can be changed. */
function OfferSlide() {
  const price = useLowestPrice();
  return (
    <HeroPanel
      className="bg-[#a9bdec]"
      slab="bg-[#9bb1e5]"
      art={
        <div className="absolute inset-x-0 bottom-0 mx-auto h-full max-w-[36rem] md:left-auto md:right-2 xl:right-6 md:w-full">
          <div className="absolute inset-x-[12%] top-[7%] z-10 flex h-[12%] min-h-7 items-center justify-between rounded-full bg-paper px-4 text-[0.8125rem] text-ink md:px-6 md:text-base">
            Learn something new
            <span className="h-[55%] w-px animate-pulse bg-ink" />
          </div>
          <Image src="/images/home/hands-keyboard.webp" alt="" fill priority sizes="(min-width:768px) 576px, 100vw" className="select-none object-contain object-bottom pt-[7%]" draggable={false} />
        </div>
      }
    >
      <h2 className={HEADING}>Your weekend, well spent!</h2>
      <p className="mt-2 text-muted">{price ? `Top live workshops from ${price} when you join ${COMPANY}` : "Live workshops on Saturdays and Sundays"}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <ButtonLink href="/courses" size="sm">
          Browse workshops
        </ButtonLink>
      </div>
    </HeroPanel>
  );
}

/** A poster saved in public/banners is shown whole and carries its own words. Without one, the padlock stands in. */
function WorkshopSlide({ banner }: { banner: string | null }) {
  if (banner) {
    return (
      <div className="relative h-full min-h-72 overflow-hidden bg-wall max-md:rounded-xl">
        <h2 className="sr-only">{WORKSHOP_TITLE}</h2>
        <Image src={banner} alt="Workshop poster" fill sizes="(min-width:1024px) 1200px, 100vw" className="select-none object-contain" draggable={false} />
      </div>
    );
  }
  return (
    <HeroPanel
      className="bg-canvas"
      slab="bg-wall-deep"
      art={<Image src="/images/hero-lock.png" alt="" fill sizes="(min-width:768px) 420px, 60vw" className="select-none object-contain p-6 md:p-8" draggable={false} />}
    >
      <h2 className={HEADING}>{WORKSHOP_TITLE}</h2>
      <p className="mt-2 text-muted">See what&apos;s on this Saturday and Sunday, and pick a class that fits.</p>
      <ButtonLink href="/#timetable" size="sm" className="mt-5">
        See the timetable
      </ButtonLink>
    </HeroPanel>
  );
}

function PromotionSlide({ promotion }: { promotion: PromotionView }) {
  const { course } = promotion;
  const art = promotion.imageUrl ? (
    // Admins can point at any address, so this stays a plain img rather than next/image.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={promotion.imageUrl} alt="" className="absolute inset-0 size-full object-contain p-6" />
  ) : (
    <div className="absolute inset-0 md:[clip-path:polygon(32%_0,100%_0,100%_100%,0_100%)]">
      <SubjectPicture category={course?.category ?? "ai"} cover={course?.coverUrl} sizes="(min-width:768px) 700px, 100vw" />
    </div>
  );
  return (
    <HeroPanel className={promotionLook(promotion.theme).surface} art={art}>
      {promotion.eyebrow && <p className="text-sm font-medium text-accent">{promotion.eyebrow}</p>}
      <h2 className={HEADING}>{promotion.headline}</h2>
      {promotion.body && <p className="mt-2 text-muted">{promotion.body}</p>}
      {course && (
        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
          <CoursePrice course={course} size={18} className="text-base text-ink" />
          {course.startsAt && <span>Starts {formatDayMonth(course.startsAt)}</span>}
          <span>{plural(course.sessionCount, "class", "classes")}</span>
        </p>
      )}
      {promotion.offers.length > 0 && (
        <ul className="mt-3 divide-y divide-line border-y border-line text-sm">
          {promotion.offers.map((offer, at) => (
            <li key={`${offer.title}-${at}`} className="flex justify-between gap-4 py-1.5">
              <span className="font-medium">{offer.title}</span>
              <span className="shrink-0 text-muted">{offer.note}</span>
            </li>
          ))}
        </ul>
      )}
      {promotion.ctaLabel && promotion.href && (
        <ButtonLink href={promotion.href} size="sm" className="mt-5">
          {promotion.ctaLabel}
        </ButtonLink>
      )}
    </HeroPanel>
  );
}
