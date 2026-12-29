"use client";

import { CheckCircle, WarningCircle } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Load } from "@/components/ui/states";
import { Tag } from "@/components/ui/tag";
import { env } from "@/config/env";
import { useCommand, useData, useMe } from "@/data/hooks";
import { can } from "@/domain/permissions";
import type { SiteError } from "@/domain/site-errors";
import { addMs, DAY, istDate, istToUtc } from "@/domain/time";
import { cn } from "@/lib/cn";
import { formatDateTime, formatNumber, plural } from "@/lib/format";
import type { OutputOf, queries } from "@/services";
import { AdminTitle } from "./admin-shell";
import { Panel } from "./trend-chart";

type State = "ok" | "down" | "not_connected";
interface HealthReport {
  checks: Record<string, State>;
  backupAt?: string | null;
  backup?: { count: number; bytes: number; keepDays: number } | null;
}
interface Ping {
  at: number;
  /** Null when no answer came. */
  took: number | null;
}

const PING_EVERY = 10_000;
const PINGS = 30;
const SLOW = 1_500;
/** The real server's backup runs at 2:30 at night in India and is kept this long. */
const NIGHTLY = "02:30";
const KEEP_DAYS = 30;

const SERVICES: [key: string, name: string, work: string][] = [
  ["web", "Website", "Shows every page to visitors"],
  ["database", "Database", "Keeps accounts, coins, enrolments and everything you change here"],
  ["jobs", "Background jobs", "Sends reminders, ends old recordings and makes certificates"],
  ["email", "Email", "Sends sign-up links, invoices and class reminders"],
  ["storage", "Recording storage", "Keeps the class videos"],
  ["backup", "Backup", "Keeps a copy of the database in case something is lost"],
];

/** Asks the site if it is well every ten seconds, and remembers how fast each answer came. */
function useHealth() {
  const [pings, setPings] = useState<Ping[]>([]);
  const query = useQuery<HealthReport>({
    queryKey: ["health"],
    queryFn: async () => {
      const started = performance.now();
      const note = (took: number | null) => setPings((current) => [...current, { at: Date.now(), took }].slice(-PINGS));
      try {
        const response = await fetch("/api/health", { cache: "no-store", signal: AbortSignal.timeout(8_000) });
        // 503 still carries a report: it says which service is down.
        const report: HealthReport = await response.json();
        if (!report?.checks) throw new Error("No report");
        note(Math.round(performance.now() - started));
        return report;
      } catch (error) {
        note(null);
        throw error;
      }
    },
    retry: false,
    staleTime: 0,
    refetchInterval: PING_EVERY,
  });
  return { report: query.data, pings, down: pings.at(-1)?.took === null };
}

export function SystemHealth() {
  const { report, pings, down } = useHealth();
  const system = useData("admin.system", undefined);
  return (
    <>
      <AdminTitle intro="Is the site working, what is it doing, and what broke. This page checks again by itself.">System health</AdminTitle>
      <div className="grid gap-5">
        <Status report={report} down={down} pings={pings} open={system.data?.errors.filter((row) => !row.fixedAt).length ?? 0} />
        <div className="grid items-start gap-5 xl:grid-cols-2">
          <Services report={report} down={down} />
          <div className="grid gap-5">
            <Backup report={report} />
            <Speed pings={pings} />
          </div>
        </div>
        <Load query={system}>
          {(data) => (
            <>
              <Today today={data.today} />
              <Errors errors={data.errors} />
            </>
          )}
        </Load>
      </div>
    </>
  );
}

function Status({ report, down, pings, open }: { report?: HealthReport; down: boolean; pings: Ping[]; open: number }) {
  if (!pings.length) return <p role="status" className="rounded-xl border border-line bg-paper p-5 text-muted">Checking the site…</p>;
  const broken = SERVICES.filter(([key]) => report?.checks[key] === "down").map(([, name]) => name);
  const bad = down || broken.length > 0;
  const Icon = bad ? WarningCircle : CheckCircle;
  return (
    <div role="status" className={cn("flex items-start gap-3 rounded-xl border p-5", bad ? "border-ribbon/40 bg-ribbon-pale" : "border-[#1f9d55]/40 bg-[#e6f6ec]")}>
      <Icon aria-hidden size={28} weight="fill" className={bad ? "text-ribbon" : "text-[#1a7f45]"} />
      <div>
        <p className="text-lg font-semibold">{down ? "The site isn't answering" : broken.length ? `Not working: ${broken.join(", ")}` : "The site is working"}</p>
        <p className="text-sm text-muted">
          {open ? `${plural(open, "error")} to look at below. ` : "No open errors. "}
          Last checked {new Date(pings.at(-1)!.at).toLocaleTimeString("en-IN")}
        </p>
      </div>
    </div>
  );
}

const Services = ({ report, down }: { report?: HealthReport; down: boolean }) => (
  <Panel title="What is connected">
    <ul className="-my-3 divide-y divide-line">
      {SERVICES.map(([key, name, work]) => {
        // While the site doesn't answer, what it said before is no longer known to be true.
        const state = down ? (key === "web" ? "down" : undefined) : report?.checks[key];
        return (
          <li key={key} className="flex items-start justify-between gap-4 py-3">
            <span>
              <span className="block font-semibold">{name}</span>
              <span className="text-sm text-muted">{work}</span>
            </span>
            {state === "ok" ? <Tag tone="good">Working</Tag> : state === "down" ? <Tag tone="bad">Not working</Tag> : state ? <Tag>Not connected yet</Tag> : <Tag>Not known</Tag>}
          </li>
        );
      })}
    </ul>
    {env.dataSource === "local" && <p className="mt-6 text-sm text-muted">On this computer the database is one file. Email and recordings need the real server.</p>}
  </Panel>
);

const sizeOf = (bytes: number) => (bytes < 1_048_576 ? `${formatNumber(Math.max(1, Math.round(bytes / 1024)))} KB` : `${(bytes / 1_048_576).toFixed(1)} MB`);

function Backup({ report }: { report?: HealthReport }) {
  const state = report?.checks.backup;
  const local = env.dataSource === "local";
  const now = new Date().toISOString();
  const tonight = istToUtc(istDate(now), NIGHTLY);
  const next = tonight > now ? tonight : addMs(tonight, DAY);
  const { backup, backupAt } = report ?? {};
  const rows: [string, string][] = [
    ["Last backup", backupAt ? formatDateTime(backupAt) : "None yet"],
    // On this computer the copy is made by the first change of the day, so there is no exact time.
    ["Next backup", local ? "With the first change tomorrow" : state === "not_connected" ? "Not planned until it is connected" : formatDateTime(next)],
    ["Copies kept", backup ? `${backup.count} of at most ${backup.keepDays}, one a day` : `One a day for ${KEEP_DAYS} days`],
    ...(backup?.bytes ? ([["Size of the last one", sizeOf(backup.bytes)]] as [string, string][]) : []),
  ];
  return (
    <Panel title="Backup" aside={state === "ok" ? <Tag tone="good">Working</Tag> : state === "down" ? <Tag tone="bad">No recent backup</Tag> : <Tag>Not connected yet</Tag>}>
      <dl className="-my-2.5 divide-y divide-line">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-wrap items-baseline justify-between gap-x-4 py-2.5">
            <dt className="text-muted">{label}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      {local && <p className="mt-5 text-sm text-muted">These copies are in the folder .data/backups on this computer. The real server keeps its copies on another server, every night at 2:30.</p>}
    </Panel>
  );
}

function Speed({ pings }: { pings: Ping[] }) {
  const answers = pings.flatMap((ping) => ping.took ?? []);
  const usual = answers.toSorted((a, b) => a - b)[Math.floor(answers.length / 2)];
  const top = Math.max(200, ...answers);
  return (
    <Panel title="How fast the site answers" aside={<span className="text-xl font-semibold">{usual === undefined ? "…" : `${formatNumber(usual)} ms`}</span>}>
      <div aria-hidden className="flex h-20 items-end gap-0.5 border-b border-line">
        {Array.from({ length: PINGS }, (_, at) => {
          const ping = pings[at - (PINGS - pings.length)];
          return (
            <div
              key={at}
              title={ping && `${new Date(ping.at).toLocaleTimeString("en-IN")}: ${ping.took === null ? "no answer" : `${ping.took} ms`}`}
              className={cn("flex-1 rounded-t", !ping ? "bg-transparent" : ping.took === null ? "bg-ribbon" : "bg-brand")}
              style={{ height: ping ? `${ping.took === null ? 100 : Math.max(4, (ping.took / top) * 100)}%` : 0 }}
            />
          );
        })}
      </div>
      <p className="mt-3 text-sm text-muted">
        {answers.length} of {plural(pings.length, "check")} answered since you opened this page, one every 10 seconds.
        {usual !== undefined && usual > SLOW && " That is slow: pages will feel heavy."}
      </p>
    </Panel>
  );
}

type SystemData = OutputOf<(typeof queries)["admin.system"]>;

function Today({ today }: { today: SystemData["today"] }) {
  const mayRun = can(useMe().data?.user, "manage_settings");
  const run = useCommand("admin.runJobs", {
    onDone: ({ reminders, recordingsExpired, certificates }) =>
      toast.success(`${plural(reminders, "reminder")} sent, ${plural(recordingsExpired, "recording")} expired, ${plural(certificates, "certificate")} issued`),
  });
  const figures: [string, number][] = [
    ["Classes live now", today.liveClasses],
    ["Classes today", today.classes],
    [env.isDemo ? "Emails written today" : "Emails sent today", today.emails],
    ["Certificates made today", today.certificates],
    ["Recordings ready to watch", today.recordingsReady],
    ["Payments that failed today", today.failedPayments],
  ];
  return (
    <Panel
      title="What the site is doing"
      aside={
        mayRun && (
          <Button size="sm" variant="outline" busy={run.isPending} onClick={() => run.mutate()}>
            Run due jobs now
          </Button>
        )
      }
    >
      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-3 xl:grid-cols-6">
        {figures.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse justify-end">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="text-2xl font-semibold">{formatNumber(value)}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}

function Errors({ errors }: { errors: SiteError[] }) {
  const mayFix = can(useMe().data?.user, "manage_settings");
  const fix = useCommand("admin.fixError", { success: "Marked as fixed" });
  return (
    <Panel title="Errors on the site" aside={<Tag tone="good">Live</Tag>}>
      {errors.length === 0 ? (
        <p className="text-muted">Nothing has broken. If a page or request fails for anyone, it shows here within seconds.</p>
      ) : (
        <ul className="-my-4 divide-y divide-line">
          {errors.map((error) => (
            <li key={error.id} className={cn("flex flex-wrap items-start justify-between gap-x-6 gap-y-3 py-4", error.fixedAt && "opacity-65")}>
              <div className="min-w-0 flex-1 basis-72">
                <p className="break-words font-semibold">{error.message}</p>
                <p className="mt-1 text-sm text-muted">
                  {error.area === "admin" ? "Admin site" : "User site"}, page {error.page}, {error.device}
                </p>
                <p className="text-sm text-muted">
                  {plural(error.count, "time")}. {error.count > 1 && `First ${formatDateTime(error.firstAt)}, last `}
                  {formatDateTime(error.lastAt)}
                </p>
              </div>
              {error.fixedAt ? (
                <Tag tone="good">Fixed</Tag>
              ) : (
                mayFix && (
                  <Button size="sm" variant="outline" disabled={fix.isPending} onClick={() => fix.mutate({ id: error.id })}>
                    Mark as fixed
                  </Button>
                )
              )}
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
