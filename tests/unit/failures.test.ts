import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDemoClient } from "@/data/demo/demo-client";
import { createHttpClient, QUERY_TIMEOUT } from "@/data/http-client";
import { DomainError } from "@/domain/errors";

const everything = { search: "", category: "", month: "", maxPrice: null } as const;
const DATABASE = "kaksha.demo.database.v1";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("the demo when the browser's storage fails", () => {
  const items = new Map<string, string>();
  const storage = {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  };
  beforeEach(() => {
    items.clear();
    vi.stubGlobal("window", { location: { origin: "https://kaksha.test" } });
    vi.stubGlobal("localStorage", storage);
  });

  it.each(["{cut off", "null", "[]", '{"users":[]}'])("starts over when the saved data is %s", async (damaged) => {
    items.set(DATABASE, damaged);
    expect((await createDemoClient().query("catalog.list", everything)).courses.length).toBeGreaterThan(0);
    expect(JSON.parse(items.get(DATABASE)!).users.length).toBeGreaterThan(0);
  });

  it.each([
    ["full", { ...storage, setItem: () => { throw new Error("QuotaExceededError"); } }],
    ["blocked", { getItem: () => { throw new Error("SecurityError"); }, setItem: () => { throw new Error("SecurityError"); }, removeItem: () => { throw new Error("SecurityError"); } }],
  ])("still logs in and out when storage is %s", async (_, broken) => {
    vi.stubGlobal("localStorage", broken);
    const client = createDemoClient();
    await client.logIn({ email: "learner@kaksha.demo", password: "x" });
    expect((await client.query("account.me", undefined)).user?.email).toBe("learner@kaksha.demo");
    await client.logOut();
    expect((await client.query("account.me", undefined)).user).toBeNull();
  });
});

describe("the HTTP client when the server fails", () => {
  const answerWith = (answer: () => Promise<Response>) => {
    const fetch = vi.fn((_url: string, _init: RequestInit) => answer());
    vi.stubGlobal("fetch", fetch);
    return fetch;
  };

  it("gives up on a slow read, but never on a change", async () => {
    const timeout = vi.spyOn(AbortSignal, "timeout");
    const fetch = answerWith(async () => Response.json({ data: null }));
    await createHttpClient().query("catalog.list", everything);
    expect(timeout).toHaveBeenCalledExactlyOnceWith(QUERY_TIMEOUT);
    expect(fetch.mock.calls[0]?.[1].signal).toBeInstanceOf(AbortSignal);
    await createHttpClient().logOut();
    await createHttpClient().command("account.find" as never, {} as never);
    expect(fetch.mock.calls[1]?.[1].signal).toBeUndefined();
    expect(fetch.mock.calls[2]?.[1].signal).toBeUndefined();
  });

  it.each([
    ["the connection drops", async () => { throw new TypeError("Failed to fetch"); }],
    ["the proxy answers 502 without JSON", async () => new Response("Bad gateway", { status: 502 })],
  ])("shows a plain message when %s, and sends it once", async (_, answer) => {
    const fetch = answerWith(answer as () => Promise<Response>);
    const failure = await createHttpClient().query("catalog.list", everything).catch((error: unknown) => error);
    expect(failure).not.toBeInstanceOf(DomainError);
    expect((failure as Error).message).toBe("The server didn't answer properly. Try again in a moment.");
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
