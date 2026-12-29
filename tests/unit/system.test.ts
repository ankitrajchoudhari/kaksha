import { mkdir, mkdtemp, readdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createReporter } from "@/data/error-reporter";
import type { DataClient } from "@/data/client";
import { DomainError } from "@/domain/errors";
import { cleanMessage, cleanPage, MAX_ERRORS } from "@/domain/site-errors";
import { DAY, istDate } from "@/domain/time";
import type { Database } from "@/services/context";
import { fixError, getSystem, reportError } from "@/services/system";
import { contextFor, freshDb, NOW } from "./helpers";

vi.mock("server-only", () => ({}));

let db: Database;
beforeEach(() => {
  db = freshDb();
});
const broke = (message = "x is not a function", page = "/courses") => reportError(contextFor(db, null), { area: "site", message, page, device: "Chrome, Android" });

describe("errors on the site", () => {
  it("leaves out what is about one person", () => {
    expect(cleanMessage("No mail for meera@example.com, +91 98765 43210")).toBe("No mail for (email), (number)");
    expect(cleanMessage("Failed https://a.com/x?token=abc now")).toBe("Failed https://a.com/x now");
    expect(cleanPage("/join/secret-token?x=1")).toBe("/join/…");
    expect(cleanPage("/courses?code=ABC#top")).toBe("/courses");
  });
  it("counts the same one, and opens it again after a fix", () => {
    broke();
    broke();
    const admin = contextFor(db, "jai");
    expect(getSystem(admin).errors).toMatchObject([{ count: 2, fixedAt: null }]);
    fixError(admin, { id: db.siteErrors[0]!.id });
    expect(db.siteErrors[0]!.fixedAt).not.toBeNull();
    broke();
    expect(db.siteErrors[0]).toMatchObject({ count: 3, fixedAt: null });
  });
  it("never grows past its limit, and is for staff only", () => {
    for (let at = 0; at < MAX_ERRORS + 20; at += 1) broke(`Fault ${"abcdefghij"[at % 10]}${at}`);
    expect(db.siteErrors).toHaveLength(MAX_ERRORS);
    expect(() => getSystem(contextFor(db, "meera"))).toThrow();
    expect(() => fixError(contextFor(db, "meera"), { id: db.siteErrors[0]!.id })).toThrow();
  });
  it("is sent once a minute at most, and never for a rule that said no", async () => {
    const command = vi.fn(async () => undefined);
    vi.stubGlobal("window", { location: { pathname: "/" }, setTimeout });
    vi.stubGlobal("navigator", { userAgent: "Chrome/1 Windows" });
    const report = createReporter({ command } as unknown as DataClient, "site");
    report(new Error("boom"));
    report(new Error("boom"));
    report(new DomainError("invalid", "Choose a workshop."));
    await Promise.resolve();
    expect(command).toHaveBeenCalledTimes(1);
    expect(command).toHaveBeenCalledWith("system.reportError", { area: "site", message: "boom", page: "/", device: "Chrome, Windows" });
    vi.unstubAllGlobals();
  });
});

describe("the daily copy on this computer", () => {
  it("is made once a day and only the last thirty stay", async () => {
    const { backUpOnce, listBackups } = await import("@/server/backups");
    const file = path.join(await mkdtemp(path.join(tmpdir(), "kaksha-")), "local.json");
    await writeFile(file, "{}");
    const folder = path.join(path.dirname(file), "backups");
    await mkdir(folder);
    const dayOf = (day: number) => istDate(new Date(NOW - day * DAY).toISOString());
    for (let day = 1; day <= 31; day += 1) await writeFile(path.join(folder, `local-${dayOf(day)}.json`), "{}");
    await backUpOnce(file, NOW);
    await backUpOnce(file, NOW + 1000);
    const names = await readdir(folder);
    expect(names).toHaveLength(30);
    expect(names).toContain(`local-${dayOf(0)}.json`);
    expect(names).not.toContain(`local-${dayOf(30)}.json`);
    expect(await listBackups(file)).toMatchObject({ count: 30, bytes: 2 });
  });
});
