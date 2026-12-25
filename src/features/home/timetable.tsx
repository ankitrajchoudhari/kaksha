"use client";

import Link from "next/link";
import { Coins } from "@/components/art/coin";
import { CourseArt } from "@/components/art/course-art";
import { ButtonLink } from "@/components/ui/button";
import { Load, Skeleton } from "@/components/ui/states";
import type { CategoryId } from "@/domain/types";
import { NO_FILTERS } from "@/services/catalog-filters";
import type { CourseSummary } from "@/services/catalog";
import { useData } from "@/data/hooks";
import { DAY, istDate } from "@/domain/time";
import { cn } from "@/lib/cn";
import { formatDayMonth, formatTime, plural } from "@/lib/format";

const WEEKS_SHOWN = 8;

const BAR_COLOR: Record<CategoryId, string> = {
  security: "bg-[#263a66] text-white",
  data: "bg-board text-white",
  ai: "bg-[#3d6d8c] text-white",
  cloud: "bg-[#56657a] text-white",
  finance: "bg-[#7b2f52] text-white",
  leadership: "bg-[#8a5a2c] text-white",
};

const saturdayOf = (iso: string) => {
  const day = Date.parse(`${istDate(iso)}T00:00:00Z`);
  return day - ((new Date(day).getUTCDay() + 1) % 7) * DAY;
};

/** Turns course dates into columns: one per weekend, starting with the coming one. */
function layOut(courses: CourseSummary[], now: number) {
  // Five days on is always inside the week of the coming (or current) weekend.
  const first = saturdayOf(new Date(now + 5 * DAY).toISOString());
  const weekends = Array.from({ length: WEEKS_SHOWN }, (_, i) => new Date(first + i * 7 * DAY).toISOString());
  const rows = courses.flatMap((course) => {
    if (!course.startsAt || !course.endsAt) return [];
    const from = Math.round((saturdayOf(course.startsAt) - first) / (7 * DAY));
    const to = Math.round((saturdayOf(course.endsAt) - first) / (7 * DAY));
    if (to < 0 || from >= WEEKS_SHOWN) return [];
    return [{ course, startsAt: course.startsAt, column: Math.max(0, from), span: Math.min(WEEKS_SHOWN - 1, to) - Math.max(0, from) + 1, running: from < 0 }];
  });
  return { weekends, rows };
}

export function Timetable() {
  const catalog = useData("catalog.list", NO_FILTERS);
  return (
    <section className="container-page py-16 sm:py-24" aria-labelledby="timetable">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="timetable">The timetable</h2>
          <p className="mt-2 text-lg text-muted">Every course for the next two months, weekend by weekend.</p>
        </div>
        <ButtonLink href="/courses" variant="outline">
          Search and filter
        </ButtonLink>
      </div>
      <div className="mt-8">
        <Load query={catalog} skeleton={<Skeleton className="h-112" />}>
          {({ courses }) => {
            const { weekends, rows } = layOut(courses, Date.now());
            return (
              <div className="lg:border-l lg:border-line">
                <div className="hidden grid-cols-8 lg:grid" aria-hidden>
                  {weekends.map((saturday) => (
                    <div key={saturday} className="border-r border-line border-b-2 border-b-ink/80 px-3 pb-2 font-semibold">
                      {formatDayMonth(saturday)}
                    </div>
                  ))}
                </div>
                <ul className="grid gap-3 lg:gap-0">
                  {rows.map(({ course, startsAt, column, span, running }) => (
                    <li
                      key={course.id}
                      className="lg:grid lg:grid-cols-8 lg:border-b lg:border-line lg:bg-[linear-gradient(to_right,transparent_calc(100%-1px),var(--color-line)_0)] lg:bg-[length:12.5%_100%] lg:py-2"
                    >
                      <Link
                        href={`/courses/${course.slug}`}
                        style={{ gridColumn: `${column + 1} / span ${span}` }}
                        className={`flex min-h-26 items-center gap-3 rounded-md p-3 pr-4 hover:brightness-110 lg:mr-px ${BAR_COLOR[course.category]}`}
                      >
                        <span className={cn("size-18 shrink-0", span === 1 && "lg:hidden")}>
                          <CourseArt category={course.category} />
                        </span>
                        <span className="min-w-0 flex-1 leading-tight">
                          <span className="block text-lg font-bold leading-[1.1] [font-stretch:88%]">{course.title}</span>
                          <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[15px]">
                            <Coins amount={course.priceCoins} size={16} />
                            <span>
                              {running ? "On now" : `Starts ${formatDayMonth(startsAt)}`}, {formatTime(startsAt)}
                            </span>
                            <span className="lg:hidden">{plural(course.sessionCount, "class", "classes")}</span>
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          }}
        </Load>
      </div>
    </section>
  );
}
