"use client";

import Link from "next/link";
import { Coins } from "@/components/art/coin";
import { SectionTitle } from "@/components/layout/page";
import { ButtonLink } from "@/components/ui/button";
import { Load } from "@/components/ui/states";
import { useData } from "@/data/hooks";
import { formatDateTime, formatNumber, formatRupees, plural } from "@/lib/format";
import { AdminTitle } from "./admin-shell";
import { SystemHealth } from "./system-health";

export function Overview() {
  const query = useData("admin.overview", undefined, { refreshEvery: 60_000 });
  return (
    <Load query={query}>
      {(data) => {
        const busiest = Math.max(1, ...data.byCourse.map((course) => course.total));
        return (
          <>
            <AdminTitle>Overview</AdminTitle>
            {data.waiting.length > 0 && (
              <section className="mb-10 rounded-lg border-2 border-ink p-5" aria-label="Waiting for approval">
                <h2 className="text-2xl">{plural(data.waiting.length, "course")} waiting for you</h2>
                <ul className="mt-3 divide-y divide-line">
                  {data.waiting.map((course) => (
                    <li key={course.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <span>
                        <span className="block text-lg font-semibold">{course.title}</span>
                        <span className="text-muted">
                          {course.instructors.join(" and ")}
                          {course.submittedAt && `, sent ${formatDateTime(course.submittedAt)}`}
                        </span>
                      </span>
                      <ButtonLink href={`/admin/approvals/${course.id}`}>Review</ButtonLink>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <div className="grid gap-x-12 gap-y-10 xl:grid-cols-2">
              <section>
                <SectionTitle>Money</SectionTitle>
                <dl className="border-t-2 border-ink/80">
                  {[
                    ["Recharges today", formatRupees(data.revenueToday)],
                    ["Recharges this month", formatRupees(data.revenueMonth)],
                    ["Coins sold", <Coins key="sold" amount={data.coinsSold} />],
                    ["Coins spent on courses", <Coins key="spent" amount={data.coinsSpent} />],
                    ["Coins still in wallets", <Coins key="held" amount={data.coinsHeld} />],
                  ].map(([label, value]) => (
                    <div key={String(label)} className="flex items-baseline justify-between border-b border-line py-2.5">
                      <dt>{label}</dt>
                      <dd className="tabular text-xl font-semibold">{value}</dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section>
                <SectionTitle>Next classes</SectionTitle>
                <ul className="border-t-2 border-ink/80">
                  {data.upcoming.map((session) => (
                    <li key={session.id} className="grid grid-cols-[1fr_auto] gap-x-4 border-b border-line py-2.5 leading-snug">
                      <span>
                        <span className="block font-semibold">{session.title}</span>
                        <span className="text-muted">{session.course}</span>
                      </span>
                      <span className="text-right">
                        <span className="block">{formatDateTime(session.startsAt)}</span>
                        <span className="text-muted">{plural(session.learners, "learner")}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <SectionTitle action={<Link href="/admin/reports" className="font-semibold underline underline-offset-4">Full report</Link>}>Enrolments by course</SectionTitle>
                <ul className="grid gap-3">
                  {data.byCourse.map((course) => (
                    <li key={course.id}>
                      <div className="flex justify-between gap-4 leading-snug">
                        <span>{course.title}</span>
                        <span className="tabular font-semibold">{formatNumber(course.total)}</span>
                      </div>
                      <div className="mt-1 h-2.5 rounded-[2px] bg-wall">
                        <div className="h-full rounded-[2px] bg-brand" style={{ width: `${(course.total / busiest) * 100}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              </section>

              <SystemHealth />
            </div>
          </>
        );
      }}
    </Load>
  );
}
