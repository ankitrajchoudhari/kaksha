"use client";

import { ButtonLink } from "@/components/ui/button";
import { Classroom } from "@/components/three/lazy";
import { NO_FILTERS } from "@/services/catalog-filters";
import { useData } from "@/data/hooks";
import { formatTime, formatWeekday } from "@/lib/format";
import { useNow } from "@/lib/use-now";

function useBoardMessage() {
  const catalog = useData("catalog.list", NO_FILTERS);
  const now = useNow();
  const next = catalog.data?.courses.find((course) => course.startsAt && now !== null && Date.parse(course.startsAt) > now);
  if (!next?.startsAt) return { slug: null, message: { heading: "Next class", title: "See you on Saturday", when: "" } };
  return {
    slug: next.slug,
    message: { heading: "Next course", title: next.title, when: `${formatWeekday(next.startsAt)}, ${formatTime(next.startsAt)}` },
  };
}

export function Hero() {
  const { slug, message } = useBoardMessage();
  return (
    <section className="overflow-hidden border-b-[10px] border-board bg-wall">
      <div className="grid items-center lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="relative z-10 px-[clamp(1rem,4vw,2.5rem)] pb-2 pt-12 lg:py-20 min-[76rem]:pl-[calc((100vw-76rem)/2+2.5rem)]">
          <h1 className="text-[clamp(2.9rem,6.4vw,5.4rem)] leading-[0.92]">Weekend classes, taught live</h1>
          <p className="mt-6 max-w-md text-xl leading-normal text-muted">
            Learn from working professionals on Saturdays and Sundays. Miss a class and watch the recording. Finish with a certificate anyone
            can check.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/courses" size="lg">
              See courses
            </ButtonLink>
            {slug && (
              <ButtonLink href={`/courses/${slug}`} size="lg" variant="outline">
                See the next one
              </ButtonLink>
            )}
          </div>
        </div>
        <div className="h-[clamp(20rem,58vw,40rem)]" role="img" aria-label={`A classroom. The board says: ${message.heading}, ${message.title}, ${message.when}`}>
          <Classroom message={message} />
        </div>
      </div>
    </section>
  );
}
