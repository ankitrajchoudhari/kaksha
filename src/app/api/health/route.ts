import { NextResponse } from "next/server";
import { env } from "@/config/env";
import { KEEP_DAYS } from "@/server/backups";
import { localHealth } from "@/server/local-data";

export const dynamic = "force-dynamic";

/** Reports only what is really checked. Each service gets its own probe when it is connected. */
export async function GET() {
  const local = env.dataSource === "local" ? await localHealth() : null;
  const none = "not_connected";
  return NextResponse.json(
    {
      checks: {
        web: "ok",
        database: local ? (local.readable ? "ok" : "down") : none,
        storage: none,
        email: none,
        jobs: local ? "ok" : none,
        backup: local ? (local.backups.count ? "ok" : "down") : none,
      },
      backupAt: local?.backups.latestAt ?? null,
      backup: local && { ...local.backups, keepDays: KEEP_DAYS },
      checkedAt: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
