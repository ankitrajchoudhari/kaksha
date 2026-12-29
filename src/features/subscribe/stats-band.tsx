"use client";

import { useData } from "@/data/hooks";
import { plural } from "@/lib/format";

/** Four facts under the hero. The numbers come from settings, so they can't go out of date. */
export function StatsBand() {
  const { data: site } = useData("site.info", undefined);
  const facts = [
    { title: "Live weekend classes", text: "Ask your question while the class is on, and get an answer." },
    { title: site ? `${plural(site.recordingDays, "day")} of recordings` : "Recordings", text: "Missed a class? Watch it in your workshop room, as often as you like." },
    { title: "CPE credits", text: "Every workshop counts towards your professional hours." },
    { title: "Certificates anyone can check", text: site ? `Join at least ${site.thresholdPercent}% of the classes and it's yours, with a QR code.` : "Each one carries its own ID and a QR code." },
  ];
  return (
    <section aria-label="What you get" className="bg-[linear-gradient(100deg,#25124a,#1a1033)] text-chalk">
      <ul className="container-page grid gap-x-8 gap-y-6 py-7 sm:grid-cols-2 lg:grid-cols-4">
        {facts.map(({ title, text }) => (
          <li key={title}>
            <p className="font-bold">{title}</p>
            <p className="mt-1.5 text-sm">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
