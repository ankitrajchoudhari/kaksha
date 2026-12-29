"use client";

import { CaretRight } from "@phosphor-icons/react";
import Link from "next/link";
import { BadgeArt } from "@/components/art/badge-art";
import { CATEGORIES } from "@/config/catalog";
import type { CategoryId } from "@/domain/types";
import { categoryHref } from "@/features/courses/catalog-url";
import { subjectLine, useShop } from "./open-courses";

const CARDS: { id: CategoryId; art: { from: string; to: string; seal: string; mark: string } }[] = [
  { id: "security", art: { from: "#f3c4bd", to: "#eaa39b", seal: "#fffaf8", mark: "#b4473c" } },
  { id: "ai", art: { from: "#4a4390", to: "#2f2a66", seal: "#7fd0cb", mark: "#26215a" } },
  { id: "finance", art: { from: "#bfe0dc", to: "#8fc4bf", seal: "#5a3f8f", mark: "#e9dcff" } },
];

export function CertifiedPanel() {
  const { catalog, recharge } = useShop();
  return (
    <section className="container-page pb-14" aria-labelledby="certified">
      <div className="grid items-center gap-8 rounded-3xl bg-brand-deep p-6 text-chalk md:p-10 lg:grid-cols-[1fr_1.7fr] lg:p-12">
        <div>
          <h2 id="certified">
            Get <em>certified</em> and get <strong>ahead</strong> in your career
          </h2>
          <p className="mt-3 text-chalk-soft">Take part in the live classes and earn a certificate with CPE credits and a QR code that anyone can check.</p>
          <Link href="/verify" className="mt-5 inline-flex h-11 items-center gap-1.5 font-semibold transition-colors hover:text-accent-bright">
            Check a certificate <CaretRight size={14} weight="bold" />
          </Link>
        </div>
        <ul className="grid gap-3 sm:grid-cols-3">
          {CARDS.map(({ id, art }) => (
            <li key={id}>
              <Link href={categoryHref(id)} className="group flex h-full rounded-2xl bg-[#3a3c50] p-2.5 transition-colors hover:bg-[#474a61] sm:flex-col">
                <span className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-xl sm:w-full">
                  <BadgeArt {...art} />
                </span>
                <span className="block p-3 sm:pb-4">
                  <span className="block text-lg font-semibold leading-snug">{CATEGORIES[id].label}</span>
                  <span className="mt-1 block min-h-5 text-sm text-chalk-soft">{subjectLine(catalog.data?.courses, recharge, [id])}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
