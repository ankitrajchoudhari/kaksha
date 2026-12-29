"use client";

import { createContext, useContext, useEffect } from "react";
import { DomainError } from "@/domain/errors";
import type { Area } from "@/domain/permissions";
import { deviceOf } from "@/domain/site-errors";
import type { DataClient } from "./client";

/** `request` names the query or command that failed, if one did. */
export type Report = (error: unknown, request?: string) => void;

const AGAIN = 60_000;
const RETRY = 15_000;
const MOST_WAITING = 10;
/** Noise from the browser itself, from extensions, and requests that were only cancelled. */
const IGNORED = /ResizeObserver loop|^Script error\.?$|AbortError|chrome-extension:|moz-extension:|NEXT_REDIRECT|NEXT_NOT_FOUND/;

/**
 * Tells the admin site what broke. The same error counts at most once a minute from one tab. While
 * the server can't be reached, errors wait and are sent when it is back. Reporting never breaks a page.
 */
export function createReporter(client: DataClient, area: Area): Report {
  const last = new Map<string, number>();
  const waiting: { area: Area; message: string; page: string; device: string }[] = [];
  let timer: number | undefined;

  async function send() {
    timer = undefined;
    while (waiting.length) {
      try {
        await client.command("system.reportError", waiting[0]!);
        waiting.shift();
      } catch (reason) {
        // A server that says no, such as one that doesn't take reports yet, will say no again.
        if (reason instanceof DomainError) waiting.length = 0;
        else timer = window.setTimeout(send, RETRY);
        return;
      }
    }
  }

  return (error, request) => {
    // A rule that said no is an answer, not a fault.
    if (typeof window === "undefined" || error instanceof DomainError) return;
    const said = error instanceof Error ? (error.name === "Error" ? error.message : `${error.name}: ${error.message}`) : String(error);
    if (IGNORED.test(said)) return;
    const message = request ? `${request}: ${said}` : said;
    const page = window.location.pathname;
    const key = `${page} ${message}`;
    if (Date.now() - (last.get(key) ?? -AGAIN) < AGAIN || waiting.length >= MOST_WAITING) return;
    last.set(key, Date.now());
    waiting.push({ area, message, page, device: deviceOf(navigator.userAgent) });
    if (waiting.length === 1 && timer === undefined) void send();
  };
}

const ReportContext = createContext<Report>(() => {});
/** For error pages: what they show never reaches the window's own error event. */
export const useReport = () => useContext(ReportContext);

export function ErrorReporter({ report, children }: { report: Report; children: React.ReactNode }) {
  useEffect(() => {
    const onError = (event: ErrorEvent) => {
      if (/^(chrome|moz|safari-web)-extension:/.test(event.filename)) return;
      report(event.error ?? event.message);
    };
    const onRejection = (event: PromiseRejectionEvent) => report(event.reason);
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, [report]);
  return <ReportContext value={report}>{children}</ReportContext>;
}
