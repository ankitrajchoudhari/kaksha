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

export function requireCapability(user: User | null, capability: Capability): User {
  if (!user) throw new DomainError("not_signed_in", "Log in to continue.");
  if (!can(user, capability)) throw new DomainError("forbidden", "Your account doesn't have access to this.");
  return user;
}
