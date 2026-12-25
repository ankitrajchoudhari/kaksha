"use client";

import Link from "next/link";
import { useAuth, useData } from "@/data/hooks";
import { Logo } from "./logo";

const LINKS = [
  { href: "/courses", label: "Courses" },
  { href: "/verify", label: "Check a certificate" },
  { href: "/teach", label: "Teach a course" },
  { href: "/contact", label: "Contact" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/refunds", label: "Refunds" },
];

export function Footer() {
  const { resetDemo } = useAuth();
  const site = useData("site.info", undefined);
  return (
    <footer className="mt-auto border-t-[10px] border-board bg-wall">
      <div className="container-page flex flex-wrap items-start gap-x-12 gap-y-6 py-10">
        <div>
          <Logo />
          <p className="mt-3 text-muted">{site.data?.organisation.contact}</p>
        </div>
        <nav aria-label="Footer" className="flex max-w-xl flex-wrap gap-x-6 gap-y-2 md:ml-auto">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="py-1 hover:underline">
              {link.label}
            </Link>
          ))}
        </nav>
        {resetDemo && (
          <p className="w-full border-t border-ink/15 pt-4 text-[15px] text-muted">
            This is a demo. People, courses and payments are made up and stay in this browser.{" "}
            <button type="button" onClick={resetDemo} className="font-semibold text-ink underline underline-offset-2">
              Start the demo over
            </button>
          </p>
        )}
      </div>
    </footer>
  );
}
