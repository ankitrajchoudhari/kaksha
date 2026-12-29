"use client";

import Link from "next/link";
import { useState } from "react";
import { CoursePrice } from "@/components/ui/course-price";
import { SubjectPicture } from "@/components/art/subject-picture";
import { Load, Skeleton } from "@/components/ui/states";
import { CATEGORIES, CATEGORY_IDS } from "@/config/catalog";
import { useData } from "@/data/hooks";
import type { CategoryId } from "@/domain/types";
import { cn } from "@/lib/cn";
import { plural } from "@/lib/format";
import { NO_FILTERS } from "@/services/catalog-filters";

const SHOWN = 4;

/** Pick a subject on the left, see its courses on the right. Phone: one above the other. */
export function ExplorePanel() {
  const catalog = useData("catalog.list", NO_FILTERS);
  const [subject, setSubject] = useState<CategoryId | null>(null);
  return (
    <section aria-labelledby="explore" className="container-page pb-16">
      <div className="grid gap-8 rounded-2xl bg-[#c1e9ea] p-6 md:p-10 lg:grid-cols-2 lg:gap-10">
        <div>
          <h2 id="explore" className="text-[1.75rem]">
            Explore what you can learn next
          </h2>
          <p className="mt-3 max-w-md text-[0.9375rem]">From AI and security to finance and leadership, pick a subject and see what&apos;s open now.</p>
          <div role="group" aria-label="Subject" className="mt-6 flex flex-wrap gap-2.5">
            {[null, ...CATEGORY_IDS].map((id) => (
              <button
                key={id ?? "all"}
                type="button"
                aria-pressed={subject === id}
                onClick={() => setSubject(id)}
                className={cn("h-10 rounded-full border px-4 text-sm font-medium transition-colors", subject === id ? "border-[#0b3b47] bg-[#0b3b47] text-chalk" : "border-[#0b3b47]/70 hover:bg-paper/50")}
              >
                {id ? CATEGORIES[id].label : "All subjects"}
              </button>
            ))}
          </div>
        </div>
        <div className="min-h-64" aria-live="polite">
          <Load query={catalog} skeleton={<Skeleton className="h-64 opacity-50" />}>
            {({ courses }) => {
              const shown = courses.filter((course) => !subject || course.category === subject).slice(0, SHOWN);
              if (shown.length === 0) return <p className="rounded-xl bg-paper p-5">Nothing open in this subject right now. New workshops are added through the year.</p>;
              return (
                <ul className="grid gap-4 sm:grid-cols-2">
                  {shown.map((course) => (
                    <li key={course.id}>
                      <Link href={`/courses/${course.slug}`} className="group flex h-full gap-3 rounded-xl bg-paper p-3.5 transition-shadow hover:shadow-card">
                        <span className="relative size-11 shrink-0 overflow-hidden rounded-md">
                          <SubjectPicture category={course.category} sizes="90px" />
                        </span>
                        <span>
                          <span className="block text-[0.9375rem] font-bold leading-snug transition-colors group-hover:text-brand">{course.title}</span>
                          <span className="mt-1 block text-xs text-muted">{course.instructors.join(" and ")}</span>
                          <span className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs font-medium">
                            <span className="rounded bg-brand px-2 py-0.5 font-bold text-chalk">Live</span>
                            <span className="rounded bg-[#c1e9ea] px-2 py-0.5 font-bold text-[#0b3b47]">{course.level}</span>
                            <span className="rounded border border-line px-2 py-0.5 text-muted">{plural(course.sessionCount, "class", "classes")}</span>
                            <CoursePrice course={course} size={14} className="text-xs" />
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              );
            }}
          </Load>
        </div>
      </div>
    </section>
  );
}
