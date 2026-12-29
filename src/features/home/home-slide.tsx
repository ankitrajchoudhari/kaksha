"use client";

import Image from "next/image";
import { SubjectPicture } from "@/components/art/subject-picture";
import { CoursePrice } from "@/components/ui/course-price";
import { PRICE_WORD, promotionLook } from "@/config/promotions";
import type { BuiltInSlide } from "@/domain/types";
import { useLowestPrice } from "@/features/offers/use-lowest-price";
import { BannerButton, PictureBanner } from "@/features/promotions/picture-banner";
import type { BannerData } from "@/features/promotions/promo-banner";
import { formatDayMonth, plural } from "@/lib/format";
import { HeroPanel } from "./hero-panel";

const HEADING = "text-[1.75rem] font-medium leading-tight @2xl:text-[2rem]";

export type HomeSlideData = BannerData & { builtIn?: BuiltInSlide };
interface SlideProps {
  promotion: HomeSlideData;
  preview?: boolean;
  /** A poster saved in public/banners, which takes the place of the padlock slide. */
  poster?: string | null;
}

/** One slide of the big carousel on the home page. The admin preview draws the same one. */
export function HomeSlide({ promotion, preview, poster }: SlideProps) {
  if (promotion.style === "picture") return <PictureBanner promotion={promotion} preview={preview} />;
  if (promotion.builtIn === "offer") return <OfferSlide promotion={promotion} preview={preview} />;
  if (promotion.builtIn === "workshop") return <WorkshopSlide promotion={promotion} preview={preview} poster={poster} />;
  return <PromotionSlide promotion={promotion} preview={preview} />;
}

/** Hands on a keyboard, under a search box drawn here so its words stay sharp and can be changed. */
const OfferSlide = ({ promotion, preview }: SlideProps) => (
  <HeroPanel
    className="bg-[#a9bdec]"
    slab="bg-[#9bb1e5]"
    art={
      <div className="absolute inset-x-0 bottom-0 mx-auto h-full max-w-[36rem] @2xl:left-auto @2xl:right-2 @2xl:w-full @6xl:right-6">
        <div className="absolute inset-x-[12%] top-[7%] z-10 flex h-[12%] min-h-7 items-center justify-between rounded-full bg-paper px-4 text-[0.8125rem] text-ink @2xl:px-6 @2xl:text-base">
          Learn something new
          <span className="h-[55%] w-px animate-pulse bg-ink" />
        </div>
        <Image src="/images/home/hands-keyboard.webp" alt="" fill priority sizes="(min-width:768px) 576px, 100vw" className="select-none object-contain object-bottom pt-[7%]" draggable={false} />
      </div>
    }
  >
    <Words promotion={promotion} preview={preview} />
  </HeroPanel>
);

/** The padlock on a colour of its own, so it reads as a banner and not as part of the page. */
function WorkshopSlide({ promotion, preview, poster }: SlideProps) {
  if (poster) {
    return (
      <div className="relative h-full min-h-72 overflow-hidden rounded-xl bg-wall">
        <h2 className="sr-only">{promotion.headline}</h2>
        <Image src={poster} alt="Workshop poster" fill sizes="(min-width:1024px) 1200px, 100vw" className="select-none object-contain" draggable={false} />
      </div>
    );
  }
  return (
    <HeroPanel
      className="bg-[#cbe9f2]"
      slab="bg-[#addbe8]"
      art={<Image src="/images/hero-lock.png" alt="" fill sizes="(min-width:768px) 420px, 60vw" className="select-none object-contain p-6 @2xl:p-8" draggable={false} />}
    >
      <Words promotion={promotion} preview={preview} />
    </HeroPanel>
  );
}

function Words({ promotion, preview }: SlideProps) {
  const price = useLowestPrice();
  const { body } = promotion;
  // Until the price is known, or when nothing is on sale, a sentence with a hole in it says nothing.
  const text = !body.includes(PRICE_WORD) ? body : price ? body.replaceAll(PRICE_WORD, price) : "Live workshops on Saturdays and Sundays";
  return (
    <>
      <h2 className={HEADING}>{promotion.headline}</h2>
      {text && <p className="mt-2 text-muted">{text}</p>}
      <BannerButton promotion={promotion} preview={preview} className="mt-5" />
    </>
  );
}

function PromotionSlide({ promotion, preview }: SlideProps) {
  const { course } = promotion;
  const art = promotion.imageUrl ? (
    // Admins can point at any address, so this stays a plain img rather than next/image.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={promotion.imageUrl} alt="" className="absolute inset-0 size-full object-contain p-6" />
  ) : (
    <div className="absolute inset-0 @2xl:[clip-path:polygon(32%_0,100%_0,100%_100%,0_100%)]">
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
      <BannerButton promotion={promotion} preview={preview} className="mt-5" />
    </HeroPanel>
  );
}
