import { describe, expect, it } from "vitest";
import { ACCOUNT_NAV, visibleTo } from "@/config/navigation";
import type { Role, User } from "@/domain/types";
import { memberHome } from "@/features/auth/next-path";
import { heroHighlights } from "@/features/home/highlights";

const person = (roles: Role[]) => ({ id: "usr_x", roles, active: true }) as User;
const menuFor = (roles: Role[]) => visibleTo(person(roles), ACCOUNT_NAV).map((item) => item.label);

describe("home hero for a signed-in person", () => {
  it("offers their own home, named by role, instead of Create a free account", () => {
    expect(memberHome(["learner"])).toEqual({ href: "/dashboard", label: "Go to My classes" });
    expect(memberHome(["instructor", "learner"])).toEqual({ href: "/teach", label: "Go to Teaching" });
    expect(memberHome(["admin"])).toEqual({ href: "/admin", label: "Go to Admin" });
    expect(memberHome(["support", "learner"])).toEqual({ href: "/admin", label: "Go to Admin" });
  });

  it("shows the course count as a plain number", () => {
    const [count] = heroHighlights(5, { recordingDays: 30, thresholdPercent: 75 });
    expect(count).toEqual({ value: "5", label: "Live courses on the timetable" });
    expect(heroHighlights(1, { recordingDays: 30, thresholdPercent: 75 })[0]).toEqual({ value: "1", label: "Live course on the timetable" });
    expect(heroHighlights(12, { recordingDays: 30, thresholdPercent: 75 }).map((item) => item.value)).toEqual(["12", "30", "75%"]);
  });
});

describe("account menu", () => {
  it("starts with My classes for everyone who learns", () => {
    expect(menuFor(["learner"])).toEqual(["My classes", "My certificates", "Wallet", "Profile"]);
  });

  it("adds Teaching and Admin by role", () => {
    expect(menuFor(["instructor", "learner"])).toContain("Teaching");
    expect(menuFor(["instructor", "learner"])).not.toContain("Admin");
    expect(menuFor(["admin"])).toEqual(["My classes", "My certificates", "Wallet", "Profile", "Teaching", "Admin"]);
    expect(menuFor(["support"])).toContain("Admin");
  });
});
