import { describe, expect, it } from "vitest";
import { ADMIN_NAV, showAdminSidebar, visibleTo } from "@/config/navigation";
import type { Role, User } from "@/domain/types";

const person = (roles: Role[]) => ({ id: "usr_x", roles, active: true }) as User;
const linkCount = (user: User | null) => ADMIN_NAV.flatMap((group) => visibleTo(user, group.items)).length;

describe("admin sidebar", () => {
  it("gives a learner no admin links, and so no sidebar", () => {
    expect(linkCount(person(["learner"]))).toBe(0);
    expect(showAdminSidebar(true, linkCount(person(["learner"])))).toBe(false);
  });

  it("keeps the sidebar for staff", () => {
    expect(showAdminSidebar(true, linkCount(person(["support", "learner"])))).toBe(true);
    expect(showAdminSidebar(true, linkCount(person(["admin"])))).toBe(true);
  });

  it("keeps the sidebar's place while the session is still loading", () => {
    expect(showAdminSidebar(false, 0)).toBe(true);
  });

  it("gives a deactivated admin no links", () => {
    expect(linkCount({ ...person(["admin"]), active: false })).toBe(0);
  });
});
