"use client";

import Link from "next/link";
import { useMemo } from "react";
import { SubjectPicture } from "@/components/art/subject-picture";
import { Load, Skeleton } from "@/components/ui/states";
import { useData } from "@/data/hooks";
import { cn } from "@/lib/cn";
import { formatTime, formatTimeRange } from "@/lib/format";
import { useNow } from "@/lib/use-now";
import type { CourseSummary } from "@/services/catalog";
import { NO_FILTERS } from "@/services/catalog-filters";
import { onNow, weekendTimetable, type WeekendDay } from "./weekend";

const Waiting = () => (
  <div className="mt-6 grid gap-4 md:grid-cols-2">
    <Skeleton className="h-60" />
    <Skeleton className="h-60" />
  </div>
);

/** The weekend's classes on a pale band. Phone: Saturday, then Sunday. Tablet and up: side by side. */
export function LiveBand() {
  const catalog = useData("catalog.list", NO_FILTERS);
  return (
    <section className="bg-wall py-14" aria-labelledby="timetable">
      <div className="container-page">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="timetable" className="scroll-mt-24">
            Your <em>weekend</em> timetable, all <strong>live</strong>
          </h2>
          <Link href="/courses" className="font-medium text-accent transition-colors hover:text-brand-bright">
            All workshops
          </Link>
        </div>
        <Load query={catalog} skeleton={<Waiting />}>
          {({ courses }) => <Weekend courses={courses} />}
        </Load>
      </div>
    </section>
  );
}

/** Only this part follows the clock, and it only works the timetable out again when the clock or the courses change. */
function Weekend({ courses }: { courses: CourseSummary[] }) {
  const now = useNow();
  const view = useMemo(() => (now === null ? null : { live: onNow(courses, now), days: weekendTimetable(courses, now) }), [courses, now]);
  if (!view) return <Waiting />;
  return (
    <>
      {view.live.map((course) => (
        <Link key={course.id} href={`/courses/${course.slug}`} className="group mt-6 flex items-center gap-3 rounded-xl border border-line bg-paper px-4 py-3">
          <span aria-hidden className="size-2.5 shrink-0 animate-pulse-dot rounded-full bg-ribbon" />
          <span className="shrink-0 font-semibold text-ribbon">On now</span>
          <span className="min-w-0 flex-1 font-medium transition-colors group-hover:text-brand">{course.title}</span>
          <span className="shrink-0 text-sm text-muted max-sm:hidden">until {formatTime(course.currentEndsAt!)}</span>
        </Link>
      ))}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {view.days.map((day) => (
          <Day key={day.date} day={day} />
        ))}
      </div>
    </>
  );
}

const Day = ({ day }: { day: WeekendDay }) => (
  <div className="rounded-2xl border border-line bg-paper p-5 md:p-6">
    <h3 className="text-xl">{day.label}</h3>
    {day.classes.length === 0 ? (
      <p className="mt-4 text-muted">No classes on this day.</p>
    ) : (
      <ul className="-mx-2 mt-3 grid gap-1">
        {day.classes.map(({ course, startsAt, endsAt, status }) => (
          <li key={`${course.id}-${startsAt}`}>
            <Link href={`/courses/${course.slug}`} className={cn("group flex items-center gap-4 rounded-xl p-2 transition-colors hover:bg-wall/70", status === "ended" && "opacity-60")}>
              <span className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg">
                <SubjectPicture category={course.category} cover={course.coverUrl} sizes="96px" />
              </span>
              <span className="min-w-0">
                <span className="tabular block text-sm font-medium text-muted">
                  {formatTimeRange(startsAt, endsAt)}
                  {status === "ended" && ", finished"}
                </span>
                <span className="block font-semibold leading-snug transition-colors group-hover:text-brand">{course.title}</span>
                <span className="block truncate text-sm text-muted">{course.instructors.join(" and ")}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    )}
  </div>
);
