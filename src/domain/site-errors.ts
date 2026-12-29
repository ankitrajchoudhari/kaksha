import type { Area } from "./permissions";
import type { Id, IsoDate } from "./types";

/** Something that broke on the site, once per kind, with how often it happened. */
export interface SiteError {
  id: Id;
  area: Area;
  /** What the browser or server said. */
  message: string;
  /** The page it happened on, without anything that is about one person. */
  page: string;
  /** Such as "Chrome, Android". */
  device: string;
  count: number;
  firstAt: IsoDate;
  lastAt: IsoDate;
  /** Set when an admin marked it as fixed. If it happens again it opens again. */
  fixedAt: IsoDate | null;
}

/** Older kinds make room for new ones. */
export const MAX_ERRORS = 100;

const cut = (text: string, most: number) => (text.length > most ? `${text.slice(0, most - 1)}…` : text);

/** Errors are read by staff, so email addresses, long codes and phone numbers in them are left out. */
export const cleanMessage = (message: string) =>
  cut(
    message
      .replace(/[^\s@"'(,;<]+@[^\s@"'),;>]+\.[^\s@"'),;>]+/g, "(email)")
      .replace(/data:[^\s"')]+/g, "(picture)")
      .replace(/\?[^\s"')]*/g, "")
      .replace(/\+?\d[\d -]{8,}\d/g, "(number)")
      .replace(/\b(?=[\w-]*\d)[\w-]{24,}\b/g, "(code)")
      .replace(/\s+/g, " ")
      .trim() || "Unknown error",
    300,
  );

/** The page without its query, and without the codes that open someone's class or certificate. */
export const cleanPage = (page: string) => cut((page.split(/[?#]/)[0] || "/").replace(/^\/(join|verify|reset-password)\/.+/, "/$1/…"), 120);

/** The kind of browser and computer, never the exact version, which could point at one person. */
export function deviceOf(userAgent: string) {
  const browser = /Edg\//.test(userAgent) ? "Edge" : /OPR\//.test(userAgent) ? "Opera" : /Firefox\//.test(userAgent) ? "Firefox" : /Chrome\//.test(userAgent) ? "Chrome" : /Safari\//.test(userAgent) ? "Safari" : "Other browser";
  const system = /Android/.test(userAgent) ? "Android" : /iPhone|iPad/.test(userAgent) ? "iPhone or iPad" : /Windows/.test(userAgent) ? "Windows" : /Mac OS/.test(userAgent) ? "Mac" : /Linux/.test(userAgent) ? "Linux" : "";
  return system ? `${browser}, ${system}` : browser;
}
