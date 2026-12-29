import type { Context, Database, Ports } from "@/services/context";
import { COMPANY, SUB_BRAND } from "@/config/brand";
import { PLACEMENTS } from "@/domain/promotions";
import { commands, queries } from "@/services";
import { runDueJobs } from "@/services/jobs";
import type { DataClient } from "../client";
import { DEMO_SESSION_KEY } from "../session";
import { createSeed, seedPromotions } from "./seed";

const DATABASE_KEY = "kaksha.demo.database.v1";
const SESSION_KEY = DEMO_SESSION_KEY;
/** Set once this browser has been given the sample home page slides, so deleting them stays deleted. */
const HOME_SLIDES_KEY = "kaksha.demo.home-slides";

const ports: Ports = {
  // An address that can't lead into a stranger's meeting.
  meet: { createLink: async (session) => `https://meet.example.com/${session.id}` },
  announcers: [],
};

const newId = (prefix: string) => `${prefix}_${crypto.randomUUID().replaceAll("-", "").slice(0, 16)}`;

function contextFor(db: Database, userId: string | null): Context {
  return {
    db,
    actor: db.users.find((user) => user.id === userId && user.active) ?? null,
    now: Date.now(),
    appUrl: window.location.origin,
    ports,
    newId,
  };
}

/**
 * Runs the real services against a database kept in this browser. It exists so the whole
 * product can be clicked through before there is a server. It is not a security boundary.
 */
export function createDemoClient(): DataClient {
  const write = (db: Database) => localStorage.setItem(DATABASE_KEY, JSON.stringify(db));

  function load(): Database {
    const saved = localStorage.getItem(DATABASE_KEY);
    const db: Database = saved ? JSON.parse(saved) : createSeed(Date.now());
    // Browsers that saved the demo before promotions existed, or before they moved to the
    // dashboard, get the current sample ones.
    if (!db.promotions || db.promotions.some((row) => !PLACEMENTS.includes(row.placement))) db.promotions = seedPromotions(db, Date.now());
    // Browsers that saved the demo before the home carousel existed get its sample slides once.
    if (!localStorage.getItem(HOME_SLIDES_KEY)) {
      if (!db.promotions.some((row) => row.placement === "home")) {
        db.promotions.push(...seedPromotions(db, Date.now()).filter((row) => row.placement === "home"));
      }
      localStorage.setItem(HOME_SLIDES_KEY, "1");
    }
    // Browsers that saved the demo while the company was still called Kaksha.
    if (db.settings.organisationName === SUB_BRAND) db.settings.organisationName = COMPANY;
    // Stands in for the background worker: catch up on anything that fell due.
    runDueJobs(contextFor(db, null));
    // Every screen reads through here, and most reads change nothing, so skip the slow save when they don't.
    const next = JSON.stringify(db);
    if (next !== saved) localStorage.setItem(DATABASE_KEY, next);
    return db;
  }

  const signedInAs = () => localStorage.getItem(SESSION_KEY);

  return {
    async query(name, input) {
      const handler = queries[name] as (ctx: Context, input: unknown) => never;
      return structuredClone(handler(contextFor(load(), signedInAs()), input));
    },
    async command(name, input) {
      // Handlers change a private copy. It is only saved if nothing threw.
      const db = load();
      const handler = commands[name] as (ctx: Context, input: unknown) => never;
      const result = await handler(contextFor(db, signedInAs()), input);
      write(db);
      return result;
    },
    async logIn({ email }) {
      const { userId } = commands["account.find"](contextFor(load(), null), { email });
      localStorage.setItem(SESSION_KEY, userId);
    },
    async logOut() {
      localStorage.removeItem(SESSION_KEY);
    },
    reset() {
      localStorage.removeItem(DATABASE_KEY);
      localStorage.removeItem(SESSION_KEY);
    },
  };
}
