"use client";

import { ArrowDown, ArrowUp, BookOpenText, CalendarDots, Gift, ImageSquare, Tag as TagIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { Coins } from "@/components/art/coin";
import { ButtonLink } from "@/components/ui/button";
import { Load, Skeleton } from "@/components/ui/states";
import { useData } from "@/data/hooks";
import { cn } from "@/lib/cn";
import { formatDateTime, formatNumber, formatRupees, plural } from "@/lib/format";
import type { OutputOf, queries } from "@/services";
import type { Period, Trends } from "@/services/trends";
import { AdminTitle } from "./admin-shell";
import { Panel, TrendChart } from "./trend-chart";

const PERIOD_NAMES: [Period, string][] = [
  [7, "7 days"],
  [30, "30 days"],
  [91, "3 months"],
];

/** The things an admin does most, one press away. */
const SHORTCUTS = [
  { href: "/admin/courses", label: "Add a workshop", icon: BookOpenText },
  { href: "/admin/promotions", label: "Change a banner", icon: ImageSquare },
  { href: "/admin/coupons", label: "Make a coupon", icon: TagIcon },
  { href: "/admin/free-places", label: "Give a free place", icon: Gift },
  { href: "/admin/sessions", label: "See the classes", icon: CalendarDots },
];

type OverviewData = OutputOf<(typeof queries)["admin.overview"]>;

export function Overview() {
  const [days, setDays] = useState<Period>(30);
  const query = useData("admin.overview", undefined);
  return (
    <Load query={query}>
      {(data) => (
        <>
          <AdminTitle
            action={
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                <p className="flex items-center gap-2 text-sm font-medium text-muted">
                  <span aria-hidden className="size-2.5 rounded-full bg-[#1f9d55]" /> Live, updates by itself
                </p>
                <div role="radiogroup" aria-label="Period" className="flex rounded-lg border border-line bg-paper p-1">
                  {PERIOD_NAMES.map(([value, name]) => (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={days === value}
                      onClick={() => setDays(value)}
                      className={cn("h-8 rounded-md px-3 text-sm font-medium transition-colors", days === value ? "bg-brand text-chalk" : "text-muted hover:text-ink")}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>
            }
          >
            Overview
          </AdminTitle>

          <div className="grid gap-5">
            <ToDo data={data} />
            <nav aria-label="Shortcuts" className="flex flex-wrap gap-2.5">
              {SHORTCUTS.map(({ href, label, icon: ShortcutIcon }) => (
                <Link key={href} href={href} className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-paper px-3.5 text-sm font-medium transition-colors hover:border-brand hover:text-accent">
                  <ShortcutIcon size={18} /> {label}
                </Link>
              ))}
            </nav>
            <TrendSection days={days} />
            <div className="grid items-start gap-5 xl:grid-cols-2">
              <ByWorkshop rows={data.byCourse} />
              <Activity rows={data.activity} />
              <NextClasses rows={data.upcoming} />
              <CoinTotals data={data} />
            </div>
          </div>
        </>
      )}
    </Load>
  );
}

/** What is waiting for a person, first on the page. */
function ToDo({ data }: { data: OverviewData }) {
  if (!data.waiting.length && !data.newFeedback && !data.openErrors) return null;
  return (
    <section aria-label="Waiting for you" className="rounded-xl border border-brand/30 bg-accent-pale p-5 md:px-6">
      <h2 className="text-lg font-semibold">{data.waiting.length ? `${plural(data.waiting.length, "workshop")} waiting for you` : "Waiting for you"}</h2>
      <ul className="mt-2 divide-y divide-brand/15">
        {data.waiting.map((course) => (
          <li key={course.id} className="flex flex-wrap items-center justify-between gap-3 py-3 last:pb-0">
            <span>
              <span className="block font-semibold">{course.title}</span>
              <span className="text-sm text-muted">
                Workshop by {course.instructors.join(" and ")}
                {course.submittedAt && `, sent ${formatDateTime(course.submittedAt)}`}
              </span>
            </span>
            <ButtonLink href={`/admin/approvals/${course.id}`} size="sm">
              Review
            </ButtonLink>
          </li>
        ))}
        {data.openErrors > 0 && (
          <li className="flex flex-wrap items-center justify-between gap-3 py-3 last:pb-0">
            <span className="font-semibold">{plural(data.openErrors, "error")} on the site to look at</span>
            <ButtonLink href="/admin/health" variant="outline" size="sm">
              Open system health
            </ButtonLink>
          </li>
        )}
        {data.newFeedback > 0 && (
          <li className="flex flex-wrap items-center justify-between gap-3 py-3 last:pb-0">
            <span className="font-semibold">{plural(data.newFeedback, "learner review")} you can publish</span>
            <ButtonLink href="/admin/feedback" variant="outline" size="sm">
              Open feedback
            </ButtonLink>
          </li>
        )}
      </ul>
    </section>
  );
}

function TrendSection({ days }: { days: Period }) {
  const query = useData("admin.trends", { days });
  return (
    <Load
      query={query}
      skeleton={
        <div className="grid gap-5 xl:grid-cols-2">
          <Skeleton className="h-32 rounded-xl xl:col-span-2" />
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      }
    >
      {(trends) => (
        <>
          <dl className="grid grid-cols-2 gap-4 md:gap-5 xl:grid-cols-4">
            <Figure label="Recharges" value={formatRupees(trends.now.rupees)} now={trends.now.rupees} before={trends.before.rupees} days={days} />
            <Figure label="Enrolments" value={formatNumber(trends.now.enrolments)} now={trends.now.enrolments} before={trends.before.enrolments} days={days} />
            <Figure label="New learners" value={formatNumber(trends.now.learners)} now={trends.now.learners} before={trends.before.learners} days={days} />
            <Figure label="Certificates" value={formatNumber(trends.now.certificates)} now={trends.now.certificates} before={trends.before.certificates} days={days} />
          </dl>
          <div className="grid items-start gap-5 xl:grid-cols-2">
            <TrendChart title="Recharges" total={formatRupees(trends.now.rupees)} points={trends.points} measure="rupees" show={formatRupees} />
            <TrendChart title="Enrolments" total={formatNumber(trends.now.enrolments)} points={trends.points} measure="enrolments" show={formatNumber} />
          </div>
          <Sources sources={trends.sources} />
        </>
      )}
    </Load>
  );
}

/** One number, and whether it went up or down against the same number of days before. */
function Figure({ label, value, now, before, days }: { label: string; value: string; now: number; before: number; days: Period }) {
  const change = now - before;
  const Arrow = change >= 0 ? ArrowUp : ArrowDown;
  return (
    <div className="flex flex-col rounded-xl border border-line bg-paper p-4 md:p-5">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 text-2xl font-semibold md:text-[1.75rem]">{value}</dd>
      <dd className="mt-1.5 text-sm text-muted">
        {change === 0 ? (
          `Same as the ${days} days before`
        ) : before === 0 ? (
          `None in the ${days} days before`
        ) : (
          <>
            <span className={cn("inline-flex items-center gap-1 font-semibold", change > 0 ? "text-[#14532d]" : "text-ribbon")}>
              <Arrow size={14} weight="bold" aria-hidden />
              {formatNumber(Math.round((Math.abs(change) / before) * 100))}% {change > 0 ? "up" : "down"}
            </span>{" "}
            on the {days} days before
          </>
        )}
      </dd>
    </div>
  );
}

const SOURCES = [
  ["paid", "Paid with coins", "#6440b4"],
  ["partner", "Partner link", "#c98a00"],
  ["complimentary", "Free place", "#00917f"],
] as const;

function Sources({ sources }: { sources: Trends["sources"] }) {
  const total = sources.paid + sources.partner + sources.complimentary;
  return (
    <Panel title="How people joined">
      {total === 0 ? (
        <p className="text-muted">Nobody enrolled in this period.</p>
      ) : (
        <>
          <div aria-hidden className="flex h-7 gap-0.5">
            {SOURCES.map(([key, , colour]) => sources[key] > 0 && <span key={key} className="min-w-1.5 rounded" style={{ flexGrow: sources[key], background: colour }} />)}
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
            {SOURCES.map(([key, name, colour]) => (
              <li key={key} className="flex items-center gap-2">
                <span aria-hidden className="size-3 rounded-sm" style={{ background: colour }} />
                {name}
                <span className="font-semibold">{formatNumber(sources[key])}</span>
                <span className="text-sm text-muted">{Math.round((sources[key] / total) * 100)}%</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Panel>
  );
}

function ByWorkshop({ rows }: { rows: OverviewData["byCourse"] }) {
  const sorted = rows.toSorted((a, b) => b.total - a.total).slice(0, 8);
  const busiest = Math.max(1, ...sorted.map((course) => course.total));
  return (
    <Panel
      title="Learners in each workshop"
      aside={
        <Link href="/admin/reports" className="text-sm font-semibold text-accent underline underline-offset-4">
          Full report
        </Link>
      }
    >
      <ul className="grid gap-3.5">
        {sorted.map((course) => (
          <li key={course.id}>
            <div className="flex justify-between gap-4 leading-snug">
              <span>{course.title}</span>
              <span className="tabular font-semibold">{formatNumber(course.total)}</span>
            </div>
            <div aria-hidden className="mt-1.5 h-2.5 rounded bg-wall">
              <div className="h-full rounded bg-brand" style={{ width: `${(course.total / busiest) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

const Activity = ({ rows }: { rows: OverviewData["activity"] }) => (
  <Panel title="Latest activity">
    <ul className="-my-2.5 max-h-[26rem] divide-y divide-line overflow-y-auto">
      {rows.map((row) => (
        <li key={row.id} className="flex justify-between gap-x-6 py-2.5 leading-snug">
          <span>
            <span className="font-semibold">{row.who}</span> {row.what}
          </span>
          <span className="shrink-0 whitespace-nowrap text-right text-sm text-muted">{formatDateTime(row.at)}</span>
        </li>
      ))}
    </ul>
  </Panel>
);

const NextClasses = ({ rows }: { rows: OverviewData["upcoming"] }) => (
  <Panel title="Next classes">
    <ul className="-my-2.5 divide-y divide-line">
      {rows.map((session) => (
        <li key={session.id} className="grid grid-cols-[1fr_auto] gap-x-4 py-2.5 leading-snug">
          <span>
            <span className="block font-semibold">{session.title}</span>
            <span className="text-sm text-muted">{session.course}</span>
          </span>
          <span className="text-right text-sm">
            <span className="block">{formatDateTime(session.startsAt)}</span>
            <span className="text-muted">{plural(session.learners, "learner")}</span>
          </span>
        </li>
      ))}
    </ul>
  </Panel>
);

const CoinTotals = ({ data }: { data: OverviewData }) => (
  <Panel title="Money and coins, in all">
    <dl className="-my-2.5 divide-y divide-line">
      {[
        ["Recharges today", formatRupees(data.revenueToday)],
        ["Recharges this month", formatRupees(data.revenueMonth)],
        ["Coins sold", <Coins key="sold" amount={data.coinsSold} />],
        ["Coins spent on workshops", <Coins key="spent" amount={data.coinsSpent} />],
        ["Coins still in wallets", <Coins key="held" amount={data.coinsHeld} />],
      ].map(([label, value]) => (
        <div key={String(label)} className="flex items-baseline justify-between py-2.5">
          <dt>{label}</dt>
          <dd className="tabular text-lg font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  </Panel>
);
