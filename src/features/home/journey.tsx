"use client";

import { Skeleton } from "@/components/ui/states";
import { useData } from "@/data/hooks";
import { plural } from "@/lib/format";
import type { SiteInfo } from "@/services/catalog";

/** What happens, in order. The numbers come from settings. */
const steps = (site: SiteInfo) => [
  { when: "The moment you enrol", what: "Your workshop room opens and every class date lands in your inbox." },
  { when: `${plural(Math.max(...site.reminderHours), "hour")} before class`, what: "You get a Join link that belongs to you. It works for one class." },
  { when: "Class time", what: "The link takes you into Google Meet and marks you present. Nobody calls a register." },
  { when: `For ${plural(site.recordingDays, "day")} after`, what: "Watch the recording in your workshop room, as often as you like." },
  {
    when: `${plural(site.certificateDelayHours, "hour")} after the last class`,
    what: `If you joined at least ${site.thresholdPercent}% of the classes, your certificate arrives.`,
  },
];

/** A numbered list. Phone and tablet: the title above it. Desktop: the title on the left. */
export function Journey() {
  const { data } = useData("site.info", undefined);
  return (
    <section className="below-fold container-page grid gap-6 py-12 lg:grid-cols-[1fr_2fr] lg:gap-12" aria-labelledby="journey">
      <h2 id="journey" className="scroll-mt-24">
        What <em>happens</em> after you <strong>enrol</strong>
      </h2>
      {!data ? (
        <Skeleton className="h-96" />
      ) : (
        <ol className="surface divide-y divide-line">
          {steps(data).map(({ when, what }, index) => (
            <li key={when} className="flex gap-4 p-4 md:p-6">
              <span aria-hidden className="tabular grid size-8 shrink-0 place-items-center rounded-full bg-accent-pale text-sm font-semibold text-accent">
                {index + 1}
              </span>
              <div>
                <h3>{when}</h3>
                <p className="mt-1 text-muted">{what}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
