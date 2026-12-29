import { ParticleWord } from "@/components/art/particle-word";
import { ButtonLink } from "@/components/ui/button";
import { SUB_BRAND } from "@/config/brand";
import { OwnButton } from "./own-button";

/** The first thing on the home page: the name in dots that move away from the pointer, and what we do. */
export const Intro = () => (
  <section aria-labelledby="intro" className="container-page flex flex-col items-center pb-10 pt-6 text-center md:pb-12 md:pt-8">
    <ParticleWord word={SUB_BRAND} className="max-w-[47rem]" />
    <h1 id="intro" className="mt-3 text-[1.75rem] font-bold md:mt-4 md:text-[2.5rem]">
      Weekend classes, <span className="text-brand">taught live</span>
    </h1>
    <p className="mt-3 max-w-lg text-muted md:text-lg">Learn from working professionals on Saturdays and Sundays. Miss a class and watch the recording.</p>
    <div className="mt-6 flex flex-wrap justify-center gap-3">
      <ButtonLink href="/courses">Browse courses</ButtonLink>
      <OwnButton />
    </div>
  </section>
);
