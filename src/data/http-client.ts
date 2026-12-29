import { DomainError } from "@/domain/errors";
import type { Area } from "@/domain/permissions";
import type { DataClient } from "./client";

/** A read that takes longer than this counts as failed, so a stuck server never leaves a page loading for ever. */
export const QUERY_TIMEOUT = 15_000;
const NO_ANSWER = "The server didn't answer properly. Try again in a moment.";

/**
 * Talks to the real backend. The server exposes one endpoint per query and command:
 *   POST /api/query/catalog.list      POST /api/command/enrollment.enroll
 * and answers { data } or { error: { code, message } }.
 */
export function createHttpClient(baseUrl = "/api", area: Area = "site"): DataClient {
  // A backend on another origin (an admin subdomain calling the main API) needs the
  // session cookie sent across sites, and the server has to allow that origin.
  const credentials: RequestCredentials = /^https?:\/\//.test(baseUrl) ? "include" : "same-origin";
  async function post(path: string, input: unknown, signal?: AbortSignal) {
    const response = await fetch(`${baseUrl}/${path}`, {
      method: "POST",
      // The server keeps one session for each site and refuses a login on the wrong one.
      headers: { "Content-Type": "application/json", "X-Area": area },
      credentials,
      body: JSON.stringify(input ?? {}),
      signal,
    }).catch(() => {
      throw new Error(NO_ANSWER);
    });
    const payload = await response.json().catch(() => null);
    if (payload?.error) throw new DomainError(payload.error.code, payload.error.message);
    if (!response.ok || !payload) throw new Error(NO_ANSWER);
    return payload.data;
  }
  return {
    query: (name, input) => post(`query/${name}`, input, AbortSignal.timeout(QUERY_TIMEOUT)),
    // Never cut off or sent twice: the server may already have taken the coins.
    command: (name, input) => post(`command/${name}`, input),
    logIn: (credentials) => post("auth/login", credentials),
    logOut: () => post("auth/logout", {}),
  };
}
