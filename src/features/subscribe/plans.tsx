"use client";

import { Check, Prohibit } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button";
import { SUBSCRIPTION } from "@/config/subscription";
import { useLowestPrice } from "@/features/offers/use-lowest-price";
import { formatRupees } from "@/lib/format";
import { SubscribeButton } from "./subscribe-button";

const Point = ({ no, children }: { no?: boolean; children: ReactNode }) => (
  <li className="flex gap-3 text-[0.9375rem]">
    {no ? <Prohibit size={17} className="mt-1 shrink-0" /> : <Check size={17} className="mt-1 shrink-0" />}
    <span>{children}</span>
  </li>
);

/** The plan beside buying one course at a time. Phone: the plan first. */
export function Plans() {
  const from = useLowestPrice();
  const monthly = SUBSCRIPTION.monthlyPriceInr;
  return (
    <section id="plans" aria-labelledby="plans-title" className="scroll-mt-16 bg-[#e9e9f3] py-14">
      <div className="container-page">
        <h2 id="plans-title" className="text-center text-2xl font-semibold">
          Choose a plan that works for you
        </h2>
        <div className="mx-auto mt-10 grid max-w-[54rem] gap-6 md:grid-cols-2">
          <div className="flex flex-col">
            <p className="mx-4 rounded-t-xl bg-brand-bright py-1 text-center text-xs font-bold text-chalk">{monthly ? "Best value" : "Opening soon"}</p>
            <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-brand-bright bg-paper shadow-card">
              <div className="bg-accent-pale px-5 py-5">
                <h3 className="text-xl font-semibold">
                  Personal <span className="text-brand">Plan</span>
                </h3>
                <p className="mt-0.5 text-sm text-brand">For learning all year</p>
              </div>
              <ul className="grid flex-1 content-start gap-3 px-5 py-6">
                <Point>
                  <strong>Every live workshop</strong> across AI, security, data, cloud, finance and leadership
                </Point>
                <Point>
                  <strong>Every recording</strong> in your workshop room
                </Point>
                <Point>
                  <strong>A certificate</strong> for each workshop you finish
                </Point>
                <Point>
                  <strong>No choosing</strong> between two workshops you want
                </Point>
              </ul>
              <div className="bg-accent-pale px-5 py-5">
                <p className="font-bold">{monthly ? `${formatRupees(monthly)} a month` : "Price announced at launch"}</p>
                <p className="mt-0.5 text-sm text-muted">{monthly ? "Billed monthly. Cancel anytime." : "Make a free account now and start with single workshops."}</p>
                <div className="mt-4">
                  <SubscribeButton className="w-full" />
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-col md:pt-7">
            <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-line bg-paper shadow-card">
              <div className="bg-canvas px-5 py-5">
                <h3 className="text-xl font-semibold">Buy individual workshops</h3>
                <p className="mt-0.5 text-sm text-muted">Learn one thing</p>
              </div>
              <ul className="grid flex-1 content-start gap-3 px-5 py-6">
                <Point>One live workshop, with its recordings</Point>
                <Point>A certificate when you finish</Point>
                <Point>Paid from your coin wallet, with no renewal</Point>
                <Point no>Other workshops are bought separately</Point>
              </ul>
              <div className="bg-canvas px-5 py-5">
                <p className="flex items-baseline justify-between gap-3">
                  <span className="font-bold">{from ? `From ${from}` : "Priced per workshop"}</span>
                  <span className="text-sm text-muted">One-time purchase</span>
                </p>
                <ButtonLink href="/courses" variant="outline" className="mt-4 w-full">
                  See all workshops
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
