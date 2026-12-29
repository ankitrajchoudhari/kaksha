"use client";

import { Quotes } from "@phosphor-icons/react";
import { Stars } from "@/components/ui/stars";
import { useData } from "@/data/hooks";
import { cn } from "@/lib/cn";

const COLORS = ["bg-[#6440b4]", "bg-[#1f6b6a]", "bg-[#a3485f]"];

/** What learners told us, as published by an admin. On a workshop's page its own learners come first. */
export function Reviews({ courseId }: { courseId?: string }) {
  const reviews = useData("feedback.live", { courseId }).data ?? [];
  if (reviews.length === 0) return null;
  return (
    <section className="container-page py-14" aria-labelledby="reviews">
      <h2 id="reviews">
        Join others <em>transforming</em> their lives through <strong>learning</strong>
      </h2>
      <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {reviews.map((review, at) => (
          <li key={review.id}>
            <figure className="flex h-full flex-col rounded-2xl border border-line bg-wall/70 p-6 md:p-8">
              <div className="flex items-start justify-between">
                <Quotes aria-hidden size={44} weight="fill" className="text-[#c3b5e4]" />
                <Stars value={review.stars} size={24} />
              </div>
              <blockquote className="mt-4">
                {/* A few words are set large; a longer answer has to stay easy to read. */}
                <p className={cn("break-words", review.text.length <= 40 ? "font-display text-[2rem] font-semibold leading-tight" : "text-lg")}>{review.text}</p>
              </blockquote>
              <figcaption className="mt-auto flex items-center gap-3 pt-8">
                <span aria-hidden className={`grid size-12 shrink-0 place-items-center rounded-full text-lg font-semibold text-chalk ${COLORS[at % COLORS.length]}`}>
                  {review.name[0]?.toUpperCase()}
                </span>
                <span className="leading-snug">
                  <span className="block font-semibold">{review.name}</span>
                  {review.course && <span className="block text-sm text-muted">{review.course}</span>}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
