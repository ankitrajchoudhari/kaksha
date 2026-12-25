"use client";

import { useQuery } from "@tanstack/react-query";
import { SectionTitle } from "@/components/layout/page";
import { Button } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import { env } from "@/config/env";
import { useCommand } from "@/data/hooks";
import { toast } from "sonner";
import { plural } from "@/lib/format";

interface HealthReport {
  checks: Record<string, "ok" | "down" | "not_connected">;
}

const LABELS: Record<string, string> = { web: "Website", database: "Database", storage: "Recording storage", email: "Email", jobs: "Background jobs", backup: "Last backup" };

export function SystemHealth() {
  const health = useQuery<HealthReport>({
    queryKey: ["health"],
    queryFn: () => fetch("/api/health").then((response) => response.json()),
    refetchInterval: 60_000,
  });
  const run = useCommand("admin.runJobs", {
    onDone: ({ reminders, recordingsExpired, certificates }) =>
      toast.success(`${plural(reminders, "reminder")} sent, ${plural(recordingsExpired, "recording")} expired, ${plural(certificates, "certificate")} issued`),
  });
  return (
    <section>
      <SectionTitle
        action={
          <Button size="sm" variant="outline" busy={run.isPending} onClick={() => run.mutate()}>
            Run due jobs now
          </Button>
        }
      >
        System
      </SectionTitle>
      <ul className="border-t-2 border-ink/80">
        {Object.entries(health.data?.checks ?? {}).map(([key, state]) => (
          <li key={key} className="flex justify-between border-b border-line py-2.5">
            {LABELS[key] ?? key}
            {state === "ok" ? <Tag tone="good">Working</Tag> : state === "down" ? <Tag tone="bad">Down</Tag> : <Tag>Not connected</Tag>}
          </li>
        ))}
      </ul>
      {health.isError && <p className="text-ribbon">The health check didn&apos;t answer.</p>}
      {env.dataSource === "demo" && <p className="mt-3 text-muted">The demo has no server behind it, so these stay unconnected.</p>}
    </section>
  );
}
