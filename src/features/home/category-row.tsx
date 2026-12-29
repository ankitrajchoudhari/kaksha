"use client";

import { ArrowRight } from "@phosphor-icons/react";
import Link from "next/link";
import { SubjectPicture } from "@/components/art/subject-picture";
import { ArrowButton, Dots } from "@/components/ui/carousel";
import { COMPANY } from "@/config/brand";
import { CATEGORIES, CATEGORY_IDS } from "@/config/catalog";
import { categoryHref } from "@/features/courses/catalog-url";
import { usePages } from "@/lib/use-pages";

/**
 * What the site is for, beside a row of subject cards: a tall picture with its name in a white box.
 * Phone: the words, then one card and the edge of the next. Tablet: two cards. Desktop: words on
 * the left, three cards on the right.
 */
export function CategoryRow() {
  const { row, page, pages, go } = usePages();
  return (
    <section className="container-page grid items-center gap-x-5 gap-y-6 pb-14 pt-8 md:pt-10 lg:grid-cols-[18.25rem_minmax(0,1fr)]" aria-labelledby="subjects">
      <div>
        <h2 id="subjects" className="text-wrap lg:text-[1.875rem]">
          Learn <em>essential</em> skills for work and <strong>life</strong>
        </h2>
        <p className="mt-2 text-muted">{COMPANY} helps you build in-demand skills at the weekend, live, with people who do the job every day.</p>
      </div>
      <div className="min-w-0">
        <ul ref={row} className="no-scrollbar relative -m-1 flex snap-x snap-mandatory gap-[0.9375rem] overflow-x-auto p-1">
          {CATEGORY_IDS.map((id) => (
            <li key={id} className="w-[80%] shrink-0 snap-start scroll-ml-1 sm:w-[calc((100%-0.9375rem)/2)] lg:w-[calc((100%-1.875rem)/3)]">
              <Link href={categoryHref(id)} className="group relative flex h-[23.5rem] flex-col justify-end overflow-hidden rounded-2xl p-2">
                <SubjectPicture category={id} shape="tall" sizes="(min-width:1024px) 300px, (min-width:640px) 50vw, 80vw" className="object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]" />
                <span className="relative flex min-h-[5.4rem] flex-col justify-between rounded-lg bg-paper px-4 pb-3 pt-5 text-ink">
                  <span className="text-[1.0625rem] font-medium leading-snug transition-colors group-hover:text-brand">{CATEGORIES[id].label}</span>
                  <ArrowRight size={18} weight="regular" className="self-end transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {pages > 1 && (
          <div className="mt-5 flex items-center justify-center gap-4">
            <ArrowButton direction="previous" label="Previous subjects" onClick={() => go(page - 1)} />
            <Dots count={pages} index={page} label="subjects page" onPick={go} />
            <ArrowButton direction="next" label="Next subjects" onClick={() => go(page + 1)} />
          </div>
        )}
      </div>
    </section>
  );
}
