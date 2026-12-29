import { DomainError } from "./errors";
import type { Role, User } from "./types";

export type Capability =
  | "learn"
  | "teach"
  | "review_courses"
  | "manage_money"
  | "manage_partners"
  | "manage_certificates"
  | "manage_settings"
  | "manage_promotions"
  | "view_admin"
  | "support_learners";

const GRANTS: Record<Role, Capability[]> = {
  learner: ["learn"],
  instructor: ["learn", "teach"],
  support: ["learn", "view_admin", "support_learners"],
  admin: [
    "learn",
    "teach",
    "view_admin",
    "support_learners",
    "review_courses",
    "manage_money",
    "manage_partners",
    "manage_certificates",
    "manage_settings",
    "manage_promotions",
  ],
};

export const can = (user: User | null | undefined, capability: Capability): boolean =>
  Boolean(user?.active && user.roles.some((role) => GRANTS[role].includes(capability)));

/** The two sites: one for learners and instructors, one for staff. An account belongs to exactly one of them. */
export type Area = "site" | "admin";
export const areaOf = (user: Pick<User, "roles">): Area => (user.roles.includes("admin") || user.roles.includes("support") ? "admin" : "site");

/** Refuses a login on the wrong site. A server must check the password first, so this never tells a stranger who is staff. */
export function requireArea(user: Pick<User, "roles">, area: Area) {
  if (areaOf(user) === area) return;
  throw new DomainError("forbidden", area === "admin" ? "This account can't open the admin site." : "Staff accounts can't log in here. Use the admin site.");
}

export function requireCapability(user: User | null, capability: Capability): User {
  if (!user) throw new DomainError("not_signed_in", "Log in to continue.");
  if (!can(user, capability)) throw new DomainError("forbidden", "Your account doesn't have access to this.");
  return user;
}
