import "server-only";
import { copyFile, mkdir, readdir, rename, rm, stat } from "node:fs/promises";
import path from "node:path";
import { istDate } from "@/domain/time";

/** How many days of copies are kept, here and on the real server (BACKUP_KEEP_DAYS). */
export const KEEP_DAYS = 30;
const NAME = /^local-(\d{4}-\d{2}-\d{2})\.json$/;

/** Copies the file once a day, the first time it is about to change, and lets copies older than the limit go. */
export async function backUpOnce(file: string, now: number) {
  const folder = path.join(path.dirname(file), "backups");
  const target = path.join(folder, `local-${istDate(new Date(now).toISOString())}.json`);
  if (await stat(target).catch(() => null)) return;
  await mkdir(folder, { recursive: true });
  // Under another name until it is complete, so half a copy never counts as one.
  await copyFile(file, `${target}.new`);
  await rename(`${target}.new`, target);
  const copies = (await readdir(folder)).filter((name) => NAME.test(name)).sort();
  for (const old of copies.slice(0, -KEEP_DAYS)) await rm(path.join(folder, old), { force: true });
}

export async function listBackups(file: string) {
  const folder = path.join(path.dirname(file), "backups");
  const names = (await readdir(folder).catch(() => [])).filter((name) => NAME.test(name)).sort();
  const latest = names.length ? await stat(path.join(folder, names.at(-1)!)).catch(() => null) : null;
  return { count: names.length, latestAt: latest ? latest.mtime.toISOString() : null, bytes: latest?.size ?? 0 };
}
