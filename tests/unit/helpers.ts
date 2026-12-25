import { createSeed } from "@/data/demo/seed";
import type { Context, Database } from "@/services/context";

export const NOW = Date.parse("2026-12-25T11:00:00Z");

let counter = 0;

export function contextFor(db: Database, who: string | null, now = NOW): Context {
  return {
    db,
    actor: db.users.find((user) => user.id === `usr_${who}`) ?? null,
    now,
    appUrl: "https://kaksha.test",
    ports: { meet: { createLink: async (session) => `https://meet.test/${session.id}` }, announcers: [] },
    newId: (prefix) => `${prefix}_t${(counter += 1)}`,
  };
}

export const freshDb = () => createSeed(NOW);
export const courseBySlug = (db: Database, slug: string) => db.courses.find((course) => course.slug === slug)!;
