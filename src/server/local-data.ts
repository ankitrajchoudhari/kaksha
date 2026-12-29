import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "@/config/env";
import { openDatabase } from "@/data/demo/prepare";
import { areaOf, requireArea, type Area } from "@/domain/permissions";
import { commands, queries } from "@/services";
import type { Context, Database } from "@/services/context";
import { runDueJobs } from "@/services/jobs";

/**
 * The sample data in one file on this computer, so every browser and both ports see the same
 * thing as it happens. For trying the product out: it has no passwords and is never for the internet.
 */
const FOLDER = path.join(process.cwd(), ".data");
const FILE = path.join(FOLDER, "local.json");

const newId = (prefix: string) => `${prefix}_${crypto.randomUUID().replaceAll("-", "").slice(0, 16)}`;

const contextFor = (db: Database, userId: string | null, area: Area): Context => ({
  db,
  actor: db.users.find((user) => user.id === userId && user.active && areaOf(user) === area) ?? null,
  now: Date.now(),
  appUrl: env.appUrl,
  // An address that can't lead into a stranger's meeting.
  ports: { meet: { createLink: async (session) => `https://meet.example.com/${session.id}` }, announcers: [] },
  newId,
});

// One request at a time, so two people can never overwrite each other's change.
let queue: Promise<unknown> = Promise.resolve();
function inTurn<Result>(work: () => Promise<Result>): Promise<Result> {
  const result = queue.then(work);
  queue = result.catch(() => undefined);
  return result;
}

async function withDatabase<Result>(work: (db: Database) => Result | Promise<Result>): Promise<Result> {
  return inTurn(async () => {
    const saved = await readFile(FILE, "utf8").catch(() => null);
    const db = openDatabase(saved, Date.now());
    runDueJobs(contextFor(db, null, "site"));
    // If this throws, nothing is written.
    const result = await work(db);
    const next = JSON.stringify(db);
    if (next !== saved) {
      await mkdir(FOLDER, { recursive: true });
      await writeFile(`${FILE}.new`, next);
      await rename(`${FILE}.new`, FILE);
    }
    return result;
  });
}

type Handler = (ctx: Context, input: unknown) => unknown;

export const runLocal = (kind: "query" | "command", name: string, input: unknown, userId: string | null, area: Area) => {
  const handlers = (kind === "query" ? queries : commands) as unknown as Record<string, Handler>;
  if (!Object.hasOwn(handlers, name)) return null;
  return withDatabase((db) => handlers[name]!(contextFor(db, userId, area), input));
};

export const logInLocal = (email: string, area: Area) =>
  withDatabase((db) => {
    const { userId, roles } = commands["account.find"](contextFor(db, null, area), { email });
    requireArea({ roles }, area);
    return userId;
  });
