"use client";

import { Certificate, DoorOpen, EnvelopeOpen, FilmSlate, Ticket, type Icon } from "@phosphor-icons/react";
import { useData } from "@/data/hooks";
import type { SiteInfo } from "@/services/catalog";
import { plural } from "@/lib/format";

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

export function Journey() {
  const { data } = useData("site.info", undefined);
  if (!data) return <div className="h-96" />;
  return (
    <section className="container-page py-16 sm:py-24" aria-labelledby="journey">
      <h2 id="journey">After you enrol</h2>
      <ol className="mt-10 grid gap-8 lg:grid-cols-5 lg:gap-0">
        {steps(data).map(({ when, what, icon: StepIcon }) => (
          <li key={when} className="flex gap-5 lg:block">
            <div className="relative lg:pb-6">
              <span className="relative z-10 grid size-14 place-items-center rounded-full bg-board text-chalk">
                <StepIcon size={28} weight="duotone" />
              </span>
              <span aria-hidden className="absolute left-14 right-0 top-7 hidden h-0.5 bg-wall-deep lg:block" />
            </div>
            <div className="lg:pr-7">
              <h3>{when}</h3>
              <p className="mt-1.5 text-muted">{what}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
