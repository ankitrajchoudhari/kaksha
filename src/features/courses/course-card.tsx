"use client";

import { ArrowRight, BookOpenText } from "@phosphor-icons/react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Coins } from "@/components/art/coin";
import { CourseArt } from "@/components/art/course-art";
import { ButtonLink } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/states";
import { Tag } from "@/components/ui/tag";
import { CATEGORIES } from "@/config/catalog";
import { classStatus, courseRun, type CourseRun } from "@/domain/schedule";
import { cn } from "@/lib/cn";
import { formatDayMonth, formatTime, plural } from "@/lib/format";
import { useNow } from "@/lib/use-now";
import type { CourseSummary } from "@/services/catalog";

const FEW_SEATS = 10;

/** The small badge on the picture: the most urgent thing about the course, if anything. */
function badgeFor(course: CourseSummary, now: number) {
  if (course.enrolled) return { tone: "good" as const, text: "You're enrolled" };
  if (course.seatsLeft === 0) return { tone: "bad" as const, text: "Full" };
  if (course.seatsLeft !== null && course.seatsLeft <= FEW_SEATS) return { tone: "warn" as const, text: `${plural(course.seatsLeft, "seat")} left` };
  // Only while a class is really on, not on the days between a course's classes.
  if (classStatus(course, now) === "live") return { tone: "live" as const, text: "On now" };
  return null;
}

/** "Ongoing | Started 5 Dec" or "Starts 2 Jan, 11:00 am". */
function RunLine({ course, run }: { course: CourseSummary; run: CourseRun }) {
  if (!course.startsAt) return <span className="text-muted">Dates to be announced</span>;
  const dot = run === "ongoing" ? "bg-ribbon animate-pulse-dot" : run === "finished" ? "bg-ink/30" : "bg-accent";
  const label = { ongoing: "Ongoing", upcoming: "Upcoming", finished: "Finished" }[run];
  const when = run === "upcoming" ? `Starts ${formatDayMonth(course.startsAt)}, ${formatTime(course.startsAt)}` : `Started ${formatDayMonth(course.startsAt)}`;
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span aria-hidden className={cn("size-2 shrink-0 rounded-full", dot)} />
      <span className="font-medium text-ink">{label}</span>
      <span aria-hidden className="h-3.5 w-px bg-line" />
      <span className="truncate text-muted">{when}</span>
    </span>
  );
}

/**
 * A boxed course card: picture, subject and language, title, when it runs, price and two
 * ways in. One card for the home page and the course list, at every screen size.
 */
export function CourseCard({ course, className }: { course: CourseSummary; className?: string }) {
  const now = useNow();
  const run = courseRun(course.startsAt, course.endsAt, now ?? 0);
  const badge = now === null ? null : badgeFor(course, now);
  const { label, color } = CATEGORIES[course.category];
  const href = `/courses/${course.slug}`;

  return (
    <article
      style={{ "--accent": color } as CSSProperties}
      className={cn("surface lift group relative flex h-full flex-col overflow-hidden", className)}
    >
      <div className="tint relative flex h-40 items-center justify-center p-6 md:h-44">
        <div aria-hidden className="dot-grid absolute inset-0 opacity-60" />
        <CourseArt
          category={course.category}
          className="relative h-full w-auto drop-shadow-[0_12px_14px_rgb(26_24_29/0.18)] transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-105"
        />
        {badge && (
          <span className="absolute left-3 top-3">
            <Tag tone={badge.tone} className="shadow-xs">
              {badge.tone === "live" && <span className="size-1.5 rounded-full bg-white" />}
              {badge.text}
            </Tag>
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="eyebrow truncate text-[var(--accent)]">{label}</p>
          <span className="shrink-0 rounded-md border border-line px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-muted">{course.language}</span>
        </div>
        <h3 className="mt-2 text-lg leading-snug">
          <Link href={href} className="outline-none after:absolute after:inset-0 focus-visible:underline">
            {course.title}
          </Link>
        </h3>
        <div className="mt-3 grid gap-2 text-sm">
          <span className="flex items-center gap-2 text-muted">
            <BookOpenText size={16} weight="light" className="shrink-0 text-ink" />
            {course.level} · {plural(course.sessionCount, "class", "classes")}
          </span>
          <RunLine course={course} run={run} />
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <Coins amount={course.priceCoins} size={22} className="text-xl font-bold" />
            <p className="mt-0.5 text-xs text-muted">{course.cpeCredits} CPE credits</p>
          </div>
          <div className="flex items-center gap-2">
            <ButtonLink href={course.enrolled ? `/learn/${course.slug}` : `${href}#enrol`} size="sm" className="relative z-10 h-10 px-5">
              {course.enrolled ? "Open" : "Enrol"}
            </ButtonLink>
            {/* The whole card already opens the course through the title link, so this arrow is only a cue. */}
            <span
              aria-hidden
              className="grid size-10 place-items-center rounded-full border border-ink/15 text-ink transition-colors group-hover:border-ink/40 group-hover:bg-canvas"
            >
              <ArrowRight size={16} weight="bold" className="transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

/** The same box, grey and shimmering, while the list loads. */
export function CourseCardSkeleton() {
  return (
    <div aria-hidden className="surface flex h-full flex-col overflow-hidden">
      <Skeleton className="h-40 rounded-none md:h-44" />
      <div className="grid gap-3 p-5">
        <div className="flex justify-between">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-4 w-14" />
        </div>
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-3.5 w-1/2" />
        <Skeleton className="h-3.5 w-3/4" />
        <div className="mt-3 flex items-end justify-between">
          <Skeleton className="h-6 w-16" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-20 rounded-full" />
            <Skeleton className="size-10 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** A grid of skeleton cards, laid out like the real grid. */
export function CourseGridSkeleton({ count = 6, className }: { count?: number; className?: string }) {
  return (
    <div role="status" aria-label="Loading courses" className={className}>
      {Array.from({ length: count }, (_, i) => (
        <CourseCardSkeleton key={i} />
      ))}
    </div>
  );
}
