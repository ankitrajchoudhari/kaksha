"use client";

import { ArrowRight, ChartBar, ShieldCheck, Sparkle, type Icon } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import type { CategoryId } from "@/domain/types";
import { categoryHref } from "@/features/courses/catalog-url";
import { formatNumber } from "@/lib/format";
import { subjectLine, useShop } from "./open-courses";
import { Chip } from "./product-card";

const CAREERS: { role: string; category: CategoryId; photo: string; position: string; icon: Icon; color: string }[] = [
  { role: "Security analyst", category: "security", photo: "/images/subscribe/learner.webp", position: "object-[50%_18%]", icon: ShieldCheck, color: "#2f6b57" },
  { role: "Data analyst", category: "data", photo: "/images/subscribe/students.webp", position: "object-[50%_32%]", icon: ChartBar, color: "#8a4a78" },
  { role: "AI engineer", category: "ai", photo: "/images/home/ai-class.webp", position: "object-[62%_70%]", icon: Sparkle, color: "#3f4a8c" },
];

export function CareerCards() {
  const { catalog, recharge } = useShop();
  return (
    <section className="container-page pb-14" aria-labelledby="careers">
      <h2 id="careers">
        Ready to <em>reimagine</em> your <strong>career</strong>?
      </h2>
      <p className="mt-2 text-muted">Start with the skills these jobs ask for, one weekend at a time.</p>
      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {CAREERS.map(({ role, category, photo, position, icon: RoleIcon, color }) => {
          const line = subjectLine(catalog.data?.courses, recharge, [category]);
          const hours = catalog.data?.courses.filter((course) => course.category === category).reduce((sum, course) => sum + course.totalHours, 0);
          return (
            <li key={role}>
              <Link href={categoryHref(category)} className="group block h-full rounded-2xl border border-line bg-paper p-2.5 transition-[background-color,box-shadow] duration-200 hover:bg-wall/70 hover:shadow-card">
                <span className="relative block aspect-[16/9] overflow-hidden rounded-xl" style={{ backgroundColor: color }}>
                  <RoleIcon aria-hidden size={150} weight="thin" className="absolute -left-3 top-1/2 -translate-y-1/2 text-chalk/60" />
                  {/* The photo fades into the colour, so three very different pictures look like one set. */}
                  <span className="absolute inset-y-0 right-0 w-[72%] [mask-image:linear-gradient(90deg,transparent,#000_38%)]">
                    <Image src={photo} alt="" fill sizes="(min-width:768px) 300px, 70vw" className={`object-cover ${position}`} draggable={false} />
                  </span>
                </span>
                <span className="block px-1.5 pb-2 pt-3.5">
                  <span className="block text-lg font-semibold transition-colors group-hover:text-brand">{role}</span>
                  <span className="mt-2.5 flex min-h-6 flex-wrap gap-1.5">
                    {line && <Chip>{line}</Chip>}
                    {hours ? <Chip>{formatNumber(hours)} total hours</Chip> : null}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <Link href="/courses" className="group mt-5 inline-flex h-11 items-center gap-2 font-semibold text-accent transition-colors hover:text-brand-bright">
        All workshops <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
      </Link>
    </section>
  );
}
