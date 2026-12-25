import type { Role } from "@/domain/types";

/** Only ever goes to a page on this site, whatever the link says. */
export const safeNext = (next: string | null): string | null => (next && /^\/(?![/\\])/.test(next) ? next : null);

export const homeFor = (roles: Role[]): string => {
  if (roles.includes("admin") || roles.includes("support")) return "/admin";
  if (roles.includes("instructor")) return "/teach";
  return "/dashboard";
};
