"use client";

import { Certificate, DoorOpen, EnvelopeOpen, FilmSlate, Ticket, type Icon } from "@phosphor-icons/react";
import { Reveal } from "@/components/ui/reveal";
import { Skeleton } from "@/components/ui/states";
import { useData } from "@/data/hooks";
import { plural } from "@/lib/format";
import type { SiteInfo } from "@/services/catalog";

/** What happens, in order. The numbers come from settings. */
const steps = (site: SiteInfo): { when: string; what: string; icon: Icon }[] => [
  { when: "The moment you enrol", what: "Your course room opens and every class date lands in your inbox.", icon: Ticket },
  {
    when: `${plural(Math.max(...site.reminderHours), "hour")} before class`,
    what: "You get a Join link that belongs to you. It works for one class.",
    icon: EnvelopeOpen,
  },
  { when: "Class time", what: "The link takes you into Google Meet and marks you present. Nobody calls a register.", icon: DoorOpen },
  { when: `For ${plural(site.recordingDays, "day")} after`, what: "Watch the recording in your course room, as often as you like.", icon: FilmSlate },
  {
    when: `${plural(site.certificateDelayHours, "hour")} after the last class`,
    what: `If you joined at least ${site.thresholdPercent}% of the classes, your certificate arrives.`,
    icon: Certificate,
  },
];

/** A quiet white tile with a hairline edge: the icon is drawn thin, in ink. */
const IconTile = ({ icon: TileIcon }: { icon: Icon }) => (
  <span className="relative z-10 grid size-12 shrink-0 place-items-center rounded-xl border border-line bg-linear-to-b from-paper to-canvas text-ink shadow-[0_1px_0_rgb(255_255_255)_inset,0_6px_16px_-8px_rgb(26_24_29/0.25)]">
    <TileIcon size={24} weight="light" />
  </span>
);

/**
 * Phone: a vertical timeline with a line joining the steps.
 * Tablet: numbered cards, two across.
 * Desktop: five steps in a row on one line.
 */
export function Journey() {
  const { data } = useData("site.info", undefined);
  return (
    <section className="container-page py-16 md:py-20 lg:py-28" aria-labelledby="journey">
      <Reveal className="max-w-2xl">
        <p className="eyebrow text-accent">How it works</p>
        <h2 id="journey" className="mt-2">
          After you enrol
        </h2>
      </Reveal>
      {!data ? (
        <Skeleton className="mt-10 h-72" />
      ) : (
        <ol className="relative mt-10 grid gap-0 md:grid-cols-2 md:gap-5 lg:mt-14 lg:grid-cols-5 lg:gap-0">
          <span aria-hidden className="absolute bottom-6 left-6 top-6 w-px bg-linear-to-b from-ink/20 via-ink/10 to-transparent md:hidden" />
          <span aria-hidden className="absolute left-6 right-[10%] top-6 hidden h-px bg-linear-to-r from-ink/20 via-ink/10 to-transparent lg:block" />
          {steps(data).map(({ when, what, icon: StepIcon }, index) => (
            <Reveal
              as="li"
              key={when}
              delay={index}
              className="relative flex gap-5 pb-8 last:pb-0 md:block md:rounded-2xl md:border md:border-line md:bg-paper md:p-6 md:shadow-card lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:pr-6 lg:shadow-none"
            >
              <IconTile icon={StepIcon} />
              <div className="pt-0.5 md:mt-5 md:pt-0 lg:mt-6">
                <p className="tabular font-display text-xs font-semibold tracking-[0.14em] text-accent">{String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-1">{when}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{what}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      )}
    </section>
  );
}
