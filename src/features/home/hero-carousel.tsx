"use client";

import { Carousel, type Slide } from "@/components/ui/carousel";
import { BUILT_IN_SLIDES } from "@/config/promotions";
import { useData } from "@/data/hooks";
import { HomeSlide, type HomeSlideData } from "./home-slide";

/** Shown until the real slides arrive, and if every one of them is switched off, so the page never starts with a hole. */
const FIRST_SLIDES: (HomeSlideData & { id: string })[] = BUILT_IN_SLIDES.map((slide) => ({ ...slide, style: "campaign", theme: "paper", eyebrow: "", imageUrl: null, offers: [], course: null }));

/** The top of the home page. Every slide is a row in Admin, Banners and promotions. */
export function HeroCarousel({ banner }: { banner: string | null }) {
  const live = useData("promotion.live", { placement: "home" }).data;
  const slides: Slide[] = (live?.length ? live : FIRST_SLIDES).map((promotion) => ({ id: promotion.id, content: <HomeSlide promotion={promotion} poster={banner} /> }));
  return (
    <div className="container-page pt-4 md:pt-5">
      <Carousel label="Featured" slides={slides} />
    </div>
  );
}
