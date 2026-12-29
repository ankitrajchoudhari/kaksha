"use client";

import { priceNow } from "@/services/catalog";
import { CaretRight, TrendUp } from "@phosphor-icons/react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { CATEGORIES } from "@/config/catalog";
import type { CategoryId } from "@/domain/types";
import { categoryHref } from "@/features/courses/catalog-url";
import { formatRupees, plural } from "@/lib/format";
import { inRupees, subjectLine, useShop } from "./open-courses";

const GROUPS: { heading: string; ids: CategoryId[] }[] = [
  { heading: "Technology", ids: ["security", "data", "cloud"] },
  { heading: "Business", ids: ["finance", "leadership"] },
];
/** Coins, like the course list's own filter. */
const PRICES = [200, 300, 400];

const SkillLink = ({ href, label, note }: { href: string; label: string; note: string | null }) => (
  <li>
    <Link href={href} className="inline-flex items-center gap-2 font-semibold text-accent transition-colors hover:text-brand-bright">
      {label} <CaretRight size={12} weight="bold" />
    </Link>
    <p className="min-h-6 text-sm text-muted">{note}</p>
  </li>
);

/** Subjects and prices as plain links, with real counts from the course list. */
export function PopularSkills() {
  const { catalog, recharge } = useShop();
  const courses = catalog.data?.courses;
  return (
    <section className="bg-wall py-14" aria-labelledby="popular-skills">
      <div className="container-page">
        <h2 id="popular-skills" className="border-b border-wall-deep pb-4">
          <em>Popular</em> <strong>skills</strong>
        </h2>
        <div className="mt-7 grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <h3 className="text-2xl">Start with artificial intelligence</h3>
            <ul className="mt-3">
              <SkillLink href={categoryHref("ai")} label="See AI workshops" note={subjectLine(courses, recharge, ["ai"])} />
            </ul>
            <ButtonLink href="/courses" variant="outline" size="sm" className="mt-5">
              Show all skills <TrendUp size={16} />
            </ButtonLink>
          </div>
          {GROUPS.map(({ heading, ids }) => (
            <div key={heading}>
              <h3>{heading}</h3>
              <ul className="mt-3 grid gap-3">
                {ids.map((id) => (
                  <SkillLink key={id} href={categoryHref(id)} label={CATEGORIES[id].label} note={subjectLine(courses, recharge, [id])} />
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h3>By price</h3>
            <ul className="mt-3 grid gap-3">
              {PRICES.map((coins) => (
                <SkillLink
                  key={coins}
                  href={`/courses?maxPrice=${coins}`}
                  label={recharge ? `${formatRupees(inRupees(coins, recharge))} or less` : `${coins} coins or less`}
                  note={courses ? plural(courses.filter((course) => priceNow(course) <= coins).length, "workshop") : null}
                />
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
