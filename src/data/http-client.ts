import { DomainError } from "@/domain/errors";
import type { DataClient } from "./client";

/**
 * Talks to the real backend. The server exposes one endpoint per query and command:
 *   POST /api/query/catalog.list      POST /api/command/enrollment.enroll
 * and answers { data } or { error: { code, message } }.
 */
export function createHttpClient(baseUrl = "/api"): DataClient {
  async function post(path: string, input: unknown) {
    const response = await fetch(`${baseUrl}/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(input ?? {}),
    });
    const payload = await response.json().catch(() => null);
    if (payload?.error) throw new DomainError(payload.error.code, payload.error.message);
    if (!response.ok || !payload) throw new Error("The server didn't answer properly. Try again in a moment.");
    return payload.data;
  }
  return {
    query: (name, input) => post(`query/${name}`, input),
    command: (name, input) => post(`command/${name}`, input),
    logIn: (credentials) => post("auth/login", credentials),
    logOut: () => post("auth/logout", {}),
  };
}
