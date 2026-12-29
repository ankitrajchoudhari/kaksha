"use client";

import Link from "next/link";
import { Coin3d } from "@/components/art/coin";
import { ParticleWord } from "@/components/art/particle-word";
import { COMPANY, SUB_BRAND } from "@/config/brand";
import { FOOTER_NAV } from "@/config/navigation";
import { useAuth, useData, useSession } from "@/data/hooks";
import { logoTarget } from "@/data/session";
import { CoinRate } from "@/features/wallet/coin-rate";
import { Logo } from "./logo";

/**
 * Phone: brand, then link groups two to a row.
 * Tablet: brand on top, three groups across.
 * Desktop: brand on the left, groups on the right.
 */
export function Footer() {
  const { resetDemo } = useAuth();
  const site = useData("site.info", undefined);
  const session = useSession();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-chalk/15 bg-brand-deep text-chalk-soft">
      <div className="container-page grid gap-10 pb-8 pt-14 lg:grid-cols-[1.2fr_2fr] lg:gap-16">
        <div className="max-w-sm">
          <Logo tone="light" {...logoTarget(session.state, session.me.data?.user?.roles)} />
          <p className="mt-4 leading-relaxed">Live weekend classes from people who do the work, with recordings and certificates anyone can check.</p>
          <Link href="/#coins" className="group mt-5 flex w-fit items-center gap-3 transition-colors hover:text-chalk">
            <Coin3d className="w-14 shrink-0" />
            <span className="leading-snug">
              <span className="block font-semibold text-chalk">Pay with coins</span>
              <CoinRate />
            </span>
          </Link>
          {site.data && (
            <a href={`mailto:${site.data.organisation.contact}`} className="mt-4 inline-block font-medium text-accent-bright underline underline-offset-4 hover:text-chalk">
              {site.data.organisation.contact}
            </a>
          )}
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-3">
          {FOOTER_NAV.map((group) => (
            <div key={group.heading}>
              <p className="font-semibold text-chalk">{group.heading}</p>
              <ul className="mt-3 grid gap-1">
                {group.items.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="inline-block py-1 transition-colors hover:text-chalk">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="container-page pb-8 md:pb-10">
        <ParticleWord word={SUB_BRAND} tone="light" className="mx-auto max-w-[56rem]" />
      </div>
      <div className="container-page flex flex-wrap items-center justify-between gap-3 border-t border-chalk/15 py-6 text-sm text-chalk-soft">
        <p>© {year} {site.data?.organisation.name ?? COMPANY}</p>
        {resetDemo && (
          <p>
            Demo data stays in this browser.{" "}
            <button type="button" onClick={resetDemo} className="font-semibold text-accent-bright underline underline-offset-4 hover:text-chalk">
              Start over
            </button>
          </p>
        )}
      </div>
    </footer>
  );
}
