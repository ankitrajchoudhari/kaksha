"use client";

import Link from "next/link";
import { FOOTER_NAV } from "@/config/navigation";
import { useAuth, useData, useSession } from "@/data/hooks";
import { logoTarget } from "@/data/session";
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
    <footer className="mt-auto border-t border-chalk/10 bg-brand-deep text-chalk/75">
      <div className="container-page grid gap-10 pb-8 pt-14 lg:grid-cols-[1.2fr_2fr] lg:gap-16">
        <div className="max-w-sm">
          <Logo tone="light" {...logoTarget(session.state, session.me.data?.user?.roles)} />
          <p className="mt-4 leading-relaxed">Live weekend classes from people who do the work, with recordings and certificates anyone can check.</p>
          {site.data && (
            <a href={`mailto:${site.data.organisation.contact}`} className="mt-4 inline-block font-medium text-chalk underline decoration-chalk/25 underline-offset-4 transition-colors hover:decoration-chalk">
              {site.data.organisation.contact}
            </a>
          )}
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-3">
          {FOOTER_NAV.map((group) => (
            <div key={group.heading}>
              <p className="eyebrow text-chalk/50">{group.heading}</p>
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
      <div className="container-page flex flex-wrap items-center justify-between gap-3 border-t border-chalk/10 py-6 text-sm text-chalk/55">
        <p>© {year} {site.data?.organisation.name ?? "Kaksha"}</p>
        {resetDemo && (
          <p>
            Demo data stays in this browser.{" "}
            <button type="button" onClick={resetDemo} className="font-semibold text-chalk underline decoration-chalk/30 underline-offset-4 hover:decoration-chalk">
              Start over
            </button>
          </p>
        )}
      </div>
    </footer>
  );
}
