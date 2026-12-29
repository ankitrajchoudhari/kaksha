import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/config/env";
import { DomainError } from "@/domain/errors";
import type { Area } from "@/domain/permissions";
import { logInLocal, recordFault, runLocal } from "@/server/local-data";

const cookieFor = (area: Area) => `kaksha.local.${area}`;
const fail = (status: number, code: string, message: string) => NextResponse.json({ error: { code, message } }, { status });

/** The shared sample data. It answers only in "local" mode and only to this computer. */
export async function POST(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const host = (request.headers.get("host") ?? "").replace(/:\d+$/, "");
  if (env.dataSource !== "local" || !["localhost", "127.0.0.1", "[::1]"].includes(host)) return fail(404, "not_found", "Not here.");
  const [kind, name = ""] = (await params).path;
  const area: Area = request.headers.get("x-area") === "admin" ? "admin" : "site";
  const input = await request.json().catch(() => ({}));
  try {
    if (kind === "auth") {
      const response = NextResponse.json({ data: null });
      if (name === "login") response.cookies.set(cookieFor(area), await logInLocal(String(input.email ?? ""), area), { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
      else response.cookies.delete(cookieFor(area));
      return response;
    }
    const answer = kind === "query" || kind === "command" ? runLocal(kind, name, input, request.cookies.get(cookieFor(area))?.value ?? null, area) : null;
    if (!answer) return fail(404, "not_found", "Not here.");
    return NextResponse.json({ data: (await answer) ?? null }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof DomainError) return fail(400, error.code, error.message);
    console.error(error);
    await recordFault(error, area, name);
    return fail(500, "invalid", "Something went wrong. Try again.");
  }
}
