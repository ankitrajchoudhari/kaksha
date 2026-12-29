import type { Context, Database, Ports } from "@/services/context";
import { commands, queries } from "@/services";
import { runDueJobs } from "@/services/jobs";
import { areaOf, requireArea, type Area } from "@/domain/permissions";
import type { DataClient } from "../client";
import { DEMO_ADMIN_SESSION_KEY, DEMO_SESSION_KEY } from "../session";
import { openDatabase } from "./prepare";
import { seedPromotions } from "./seed";

const DATABASE_KEY = "kaksha.demo.database.v1";
/** Set once this browser has been given the sample home page slides, so deleting them stays deleted. */
const HOME_SLIDES_KEY = "kaksha.demo.home-slides";

const ports: Ports = {
  // An address that can't lead into a stranger's meeting.
  meet: { createLink: async (session) => `https://meet.example.com/${session.id}` },
  announcers: [],
};

const newId = (prefix: string) => `${prefix}_${crypto.randomUUID().replaceAll("-", "").slice(0, 16)}`;

function contextFor(db: Database, userId: string | null, area: Area = "site"): Context {
  return {
    db,
    actor: db.users.find((user) => user.id === userId && user.active && areaOf(user) === area) ?? null,
    now: Date.now(),
    appUrl: window.location.origin,
    ports,
    newId,
  };
}

/** This browser's storage. When it is full or blocked, the demo goes on in memory until the page is closed. */
function browserStore() {
  const memory = new Map<string, string | null>();
  const change = (key: string, value: string | null) => {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
      memory.delete(key);
    } catch {
      memory.set(key, value);
    }
  };
  return {
    get(key: string): string | null {
      const kept = memory.get(key);
      if (kept !== undefined) return kept;
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    set: change,
    remove: (key: string) => change(key, null),
  };
}

/**
 * Runs the real services against a database kept in this browser. It exists so the whole
 * product can be clicked through before there is a server. It is not a security boundary.
 */
export function createDemoClient(area: Area = "site"): DataClient {
  const SESSION_KEY = area === "admin" ? DEMO_ADMIN_SESSION_KEY : DEMO_SESSION_KEY;
  const store = browserStore();
  const write = (db: Database) => store.set(DATABASE_KEY, JSON.stringify(db));

  function load(): Database {
    const saved = store.get(DATABASE_KEY);
    const db = openDatabase(saved, Date.now());
    // Browsers that saved the demo before the home carousel existed get its sample slides once.
    if (!store.get(HOME_SLIDES_KEY)) {
      if (!db.promotions.some((row) => row.placement === "home" && !row.builtIn)) {
        db.promotions.push(...seedPromotions(db, Date.now()).filter((row) => row.placement === "home" && !row.builtIn));
      }
      store.set(HOME_SLIDES_KEY, "1");
    }
    // Stands in for the background worker: catch up on anything that fell due.
    runDueJobs(contextFor(db, null));
    // Every screen reads through here, and most reads change nothing, so skip the slow save when they don't.
    const next = JSON.stringify(db);
    if (next !== saved) store.set(DATABASE_KEY, next);
    return db;
  }

  const signedInAs = () => store.get(SESSION_KEY);

  return {
    async query(name, input) {
      const handler = queries[name] as (ctx: Context, input: unknown) => never;
      return structuredClone(handler(contextFor(load(), signedInAs(), area), input));
    },
    async command(name, input) {
      // Handlers change a private copy. It is only saved if nothing threw.
      const db = load();
      const handler = commands[name] as (ctx: Context, input: unknown) => never;
      const result = await handler(contextFor(db, signedInAs(), area), input);
      write(db);
      return result;
    },
    async logIn({ email }) {
      const { userId, roles } = commands["account.find"](contextFor(load(), null), { email });
      requireArea({ roles }, area);
      store.set(SESSION_KEY, userId);
    },
    async logOut() {
      store.remove(SESSION_KEY);
    },
    reset() {
      for (const key of [DATABASE_KEY, DEMO_SESSION_KEY, DEMO_ADMIN_SESSION_KEY]) store.remove(key);
    },
  };
}
