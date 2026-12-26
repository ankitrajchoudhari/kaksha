"use client";

import { ArrowRight } from "@phosphor-icons/react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Coins } from "@/components/art/coin";
import { CourseArt } from "@/components/art/course-art";
import { CourseCard, CourseCardSkeleton } from "@/features/courses/course-card";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { Load, Skeleton } from "@/components/ui/states";
import { CATEGORIES } from "@/config/catalog";
import { useData } from "@/data/hooks";
import { DAY, istDate } from "@/domain/time";
import { cn } from "@/lib/cn";
import { formatDayMonth, formatTime } from "@/lib/format";
import { NO_FILTERS } from "@/services/catalog-filters";
import type { CourseSummary } from "@/services/catalog";

const WEEKS_SHOWN = 8;

const saturdayOf = (iso: string) => {
  const day = Date.parse(`${istDate(iso)}T00:00:00Z`);
  return day - ((new Date(day).getUTCDay() + 1) % 7) * DAY;
};

interface TimetableRow {
  course: CourseSummary;
  startsAt: string;
  column: number;
  span: number;
  running: boolean;
}

/** Turns course dates into columns: one per weekend, starting with the coming one. */
function layOut(courses: CourseSummary[], now: number) {
  // Five days on is always inside the week of the coming (or current) weekend.
  const first = saturdayOf(new Date(now + 5 * DAY).toISOString());
  const weekends = Array.from({ length: WEEKS_SHOWN }, (_, i) => new Date(first + i * 7 * DAY).toISOString());
  const rows = courses.flatMap((course): TimetableRow[] => {
    if (!course.startsAt || !course.endsAt) return [];
    const from = Math.round((saturdayOf(course.startsAt) - first) / (7 * DAY));
    const to = Math.round((saturdayOf(course.endsAt) - first) / (7 * DAY));
    if (to < 0 || from >= WEEKS_SHOWN) return [];
    const column = Math.max(0, from);
    return [{ course, startsAt: course.startsAt, column, span: Math.min(WEEKS_SHOWN - 1, to) - column + 1, running: from < 0 }];
  });
  return { weekends, rows };
}

const whenLabel = ({ running, startsAt }: TimetableRow) => (running ? "On now" : `Starts ${formatDayMonth(startsAt)}`);

/** The category colour as a CSS variable, so every child can tint from it. */
const accent = (course: CourseSummary) => ({ "--accent": CATEGORIES[course.category].color }) as CSSProperties;

export function Timetable() {
  const catalog = useData("catalog.list", NO_FILTERS);
  return (
    <section className="py-16 md:py-20 lg:py-28" aria-labelledby="timetable">
      <Reveal className="container-page flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-accent">Timetable</p>
          <h2 id="timetable" className="mt-2">
            The next two months, weekend by weekend
          </h2>
        </div>
        <ButtonLink href="/courses" variant="outline" className="max-md:hidden">
          Search and filter <ArrowRight size={16} weight="bold" />
        </ButtonLink>
      </Reveal>
      <div className="mt-8 md:mt-10">
        <Load query={catalog} skeleton={<TimetableSkeleton />}>
          {({ courses }) => {
            const layout = layOut(courses, Date.now());
            return (
              <>
                <SwipeCards rows={layout.rows} />
                <GridCards rows={layout.rows} />
                <Calendar {...layout} />
              </>
            );
          }}
        </Load>
      </div>
      <div className="container-page mt-6 md:hidden">
        <ButtonLink href="/courses" variant="outline" className="w-full">
          Search and filter all courses
        </ButtonLink>
      </div>
    </section>
  );
}

/** Phone: a row of cards you swipe through, each snapping into place. */
function SwipeCards({ rows }: { rows: TimetableRow[] }) {
  return (
    <ul
      aria-label="Courses"
      className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-2 [contain:paint] md:hidden"
    >
      {rows.map((row) => (
        <li key={row.course.id} className="w-72 shrink-0 snap-start sm:w-80">
          <CourseCard course={row.course} />
        </li>
      ))}
    </ul>
  );
}

/** Tablet: two cards to a row. */
function GridCards({ rows }: { rows: TimetableRow[] }) {
  return (
    <ul aria-label="Courses" className="container-page hidden grid-cols-2 gap-5 md:grid lg:hidden">
      {rows.map((row, index) => (
        <Reveal as="li" key={row.course.id} delay={index % 2}>
          <CourseCard course={row.course} />
        </Reveal>
      ))}
    </ul>
  );
}

/** Cards on phones and tablets, the calendar's frame on desktops. */
function TimetableSkeleton() {
  return (
    <div role="status" aria-label="Loading the timetable">
      <div className="no-scrollbar flex gap-3 overflow-hidden px-4 md:hidden">
        {[0, 1].map((key) => (
          <div key={key} className="w-72 shrink-0">
            <CourseCardSkeleton />
          </div>
        ))}
      </div>
      <div className="container-page hidden grid-cols-2 gap-5 md:grid lg:hidden">
        {[0, 1, 2, 3].map((key) => (
          <CourseCardSkeleton key={key} />
        ))}
      </div>
      <div className="container-page hidden lg:block">
        <div className="surface grid gap-3 p-4">
          <Skeleton className="h-10" />
          {[1, 3, 2, 4, 3].map((column, key) => (
            <Skeleton key={key} className="h-20" style={{ marginLeft: `${column * 12.5 - 12.5}%`, width: "40%" }} />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Desktop: one column per weekend, each course a bar across the weekends it runs. */
function Calendar({ weekends, rows }: ReturnType<typeof layOut>) {
  return (
    <div className="container-page hidden lg:block">
      <div className="surface overflow-hidden">
        <div className="grid grid-cols-8 border-b border-line bg-canvas" aria-hidden>
          {weekends.map((saturday, index) => (
            <div key={saturday} className="border-r border-line px-4 py-3 last:border-r-0">
              <p className="eyebrow text-muted/70">{index === 0 ? "This weekend" : `Week ${index + 1}`}</p>
              <p className="mt-0.5 font-display text-[15px] font-semibold">{formatDayMonth(saturday)}</p>
            </div>
          ))}
        </div>
        <ul className="bg-[linear-gradient(to_right,transparent_calc(100%-1px),var(--color-line)_0)] bg-[length:12.5%_100%] py-2">
          {rows.map((row, index) => {
            const { course, column, span } = row;
            return (
              <Reveal as="li" key={course.id} delay={index} className="grid grid-cols-8 px-1 py-1.5">
                <Link
                  href={`/courses/${course.slug}`}
                  style={{ ...accent(course), gridColumn: `${column + 1} / span ${span}` }}
                  className="tint group relative mx-1 flex min-h-22 items-center gap-3 overflow-hidden rounded-xl border border-ink/5 p-3 pl-4 pr-4 text-ink transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <span aria-hidden className="absolute inset-y-2 left-0 w-1 rounded-full bg-[var(--accent)]" />
                  <span className={cn("relative size-16 shrink-0 transition-transform duration-500 group-hover:scale-110", span === 1 && "hidden")}>
                    <CourseArt category={course.category} />
                  </span>
                  <span className="relative min-w-0 flex-1 leading-tight">
                    <span className={cn("block font-display font-semibold leading-snug", span === 1 ? "text-[13px]" : "text-[15px]")}>{course.title}</span>
                    <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[13px] text-muted">
                      <Coins amount={course.priceCoins} size={15} />
                      {/* A one-weekend bar is too narrow for the date; the column header already says it. */}
                      {span > 1 && (
                        <span>
                          {whenLabel(row)}, {formatTime(row.startsAt)}
                        </span>
                      )}
                    </span>
                  </span>
                  <ArrowRight size={18} weight="bold" className={cn("relative shrink-0 text-[var(--accent)] opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100", span === 1 && "hidden")} />
                </Link>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
