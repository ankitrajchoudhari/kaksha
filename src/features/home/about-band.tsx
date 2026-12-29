import { ParticleWord } from "@/components/art/particle-word";
import { ButtonLink } from "@/components/ui/button";
import { COMPANY, SUB_BRAND } from "@/config/brand";
import { TrustedBy } from "@/features/subscribe/trusted-by";
import { OwnButton } from "./own-button";

/** Halfway down the home page: who is behind the workshops. The name in dots that move away from the pointer, a few words, then the partners. */
export const AboutBand = () => (
  <section aria-labelledby="about" className="bg-wall py-10 md:py-12">
    <div className="container-page grid items-center gap-6 md:grid-cols-2 md:gap-12">
      <ParticleWord word={SUB_BRAND} className="mx-auto max-w-[17rem] md:max-w-[26rem]" />
      <div className="max-md:text-center">
        <h2 id="about">
          Weekend classes, <strong>taught live</strong>
        </h2>
        <p className="mt-3 max-w-lg text-muted max-md:mx-auto">
          {SUB_BRAND}, by {COMPANY}. Learn from working professionals on Saturdays and Sundays. Miss a class and watch the recording.
        </p>
        <div className="mt-5 flex flex-wrap gap-3 max-md:justify-center">
          <ButtonLink href="/courses">Browse workshops</ButtonLink>
          <OwnButton />
        </div>
      </div>
    </div>
    <TrustedBy className="mt-10" />
  </section>
);
