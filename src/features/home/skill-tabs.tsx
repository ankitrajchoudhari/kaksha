"use client";

import { priceNow } from "@/services/catalog";
import * as Tabs from "@radix-ui/react-tabs";
import { ArrowRight } from "@phosphor-icons/react";
import Link from "next/link";
import { CardRow } from "@/components/ui/card-row";
import { Load } from "@/components/ui/states";
import type { CategoryId } from "@/domain/types";
import { formatRupees } from "@/lib/format";
import { useNow } from "@/lib/use-now";
import type { CourseSummary } from "@/services/catalog";
import { inRupees, trending, useShop, type Recharge } from "./open-courses";
import { ProductCard, ProductRowSkeleton } from "./product-card";

const TECHNOLOGY: CategoryId[] = ["ai", "security", "data", "cloud"];
const BUSINESS: CategoryId[] = ["finance", "leadership", "data"];
/** Coins. The course list has the same filter, so the link under the tab shows exactly these. */
const LOW_PRICE = 200;

interface Tab {
  id: string;
  label: string;
  fits: (course: CourseSummary) => boolean;
  href?: string;
}

const tabsFor = (recharge: Recharge): Tab[] => [
  { id: "popular", label: "Popular", fits: () => true },
  { id: "technology", label: "Technology", fits: (course) => TECHNOLOGY.includes(course.category) },
  { id: "business", label: "Business", fits: (course) => BUSINESS.includes(course.category) },
  { id: "beginner", label: "Beginner friendly", fits: (course) => course.level === "Beginner" },
  { id: "price", label: `${formatRupees(inRupees(LOW_PRICE, recharge))} or less`, fits: (course) => priceNow(course) <= LOW_PRICE, href: `/courses?maxPrice=${LOW_PRICE}` },
];

/** Courses sorted into tabs, each card with its own Add to cart. */
export function SkillTabs() {
  const { catalog, recharge } = useShop();
  const now = useNow();
  return (
    <section className="container-page py-14" aria-labelledby="skills">
      <h2 id="skills">
        Skills to <em>transform</em> your career and <strong>life</strong>
      </h2>
      <p className="mt-2 text-muted">From technical topics to skills for the workplace, taught live by people who do the job.</p>
      <Load query={catalog} skeleton={<div className="mt-16"><ProductRowSkeleton /></div>}>
        {({ courses }) => {
          if (now === null || !recharge) return <div className="mt-16"><ProductRowSkeleton /></div>;
          const open = trending(courses, now);
          const tabs = tabsFor(recharge).map((tab) => ({ ...tab, courses: open.filter(tab.fits) })).filter((tab) => tab.courses.length > 0);
          if (tabs.length === 0) return <p className="mt-6 text-muted">New workshops are added through the year.</p>;
          return (
            <Tabs.Root defaultValue="popular">
              <Tabs.List aria-label="Kinds of workshop" className="no-scrollbar mt-5 flex gap-6 overflow-x-auto border-b border-line">
                {tabs.map((tab) => (
                  <Tabs.Trigger key={tab.id} value={tab.id} className="h-11 shrink-0 border-b-2 border-transparent font-medium text-muted transition-colors hover:text-ink data-[state=active]:border-ink data-[state=active]:text-ink">
                    {tab.label}
                  </Tabs.Trigger>
                ))}
              </Tabs.List>
              {tabs.map((tab) => (
                <Tabs.Content key={tab.id} value={tab.id} className="pt-5">
                  <CardRow label={`${tab.label} workshops`}>
                    {tab.courses.map((course) => (
                      <ProductCard key={course.id} course={course} recharge={recharge} now={now} withCart />
                    ))}
                  </CardRow>
                  <Link href={tab.href ?? "/courses"} className="group mt-5 inline-flex h-11 items-center gap-2 font-semibold text-accent transition-colors hover:text-brand-bright">
                    {tab.href ? `Show all workshops at ${tab.label}` : "Show all workshops"}
                    <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                  </Link>
                </Tabs.Content>
              ))}
            </Tabs.Root>
          );
        }}
      </Load>
    </section>
  );
}
