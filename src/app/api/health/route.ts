import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** Reports only what is really checked. Each service gets its own probe when it is connected. */
export function GET() {
  return NextResponse.json({
    checks: { web: "ok", database: "not_connected", storage: "not_connected", email: "not_connected", jobs: "not_connected", backup: "not_connected" },
    checkedAt: new Date().toISOString(),
  });
}
