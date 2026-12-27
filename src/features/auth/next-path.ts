import type { Role } from "@/domain/types";

/** A stand-in origin: a "next" address is only accepted if it resolves to a page here. */
const BASE = "https://kaksha.invalid";

/**
 * Only ever goes to a page on this site, whatever the link says. Browsers drop tabs and line
 * breaks from an address and read \ as /, so "/\t/evil.com" means "//evil.com", another site.
 * Any control character or backslash is refused, the rest is resolved the way a browser would,
 * and only an address that stays on this site comes back, as path, query and fragment.
 */
export function safeNext(next: string | null): string | null {
  if (!next || !next.startsWith("/")) return null;
  if (/[\u0000-\u001f\u007f\\]/.test(next)) return null;
  let url: URL;
  try {
    url = new URL(next, BASE);
  } catch {
    return null;
  }
  if (url.origin !== BASE) return null;
  // An encoded "//" stays on this site in the browser, but refuse it in case anything decodes it later.
  let decoded: string;
  try {
    decoded = decodeURIComponent(url.pathname);
  } catch {
    return null;
  }
  if (/^\/[/\\]/.test(decoded)) return null;
  return `${url.pathname}${url.search}${url.hash}`;
}

export const homeFor = (roles: Role[]): string => {
  if (roles.includes("admin") || roles.includes("support")) return "/admin";
  if (roles.includes("instructor")) return "/teach";
  return "/dashboard";
};

/** The button that takes a signed-in person to their own home, named for where it goes. */
export const memberHome = (roles: Role[]): { href: string; label: string } => {
  const href = homeFor(roles);
  const label = href === "/admin" ? "Go to Admin" : href === "/teach" ? "Go to Teaching" : "Go to My classes";
  return { href, label };
};
