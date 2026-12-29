import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { marksWhileLoading, MAIN_NAV } from "@/config/navigation";
import { createDemoClient } from "@/data/demo/demo-client";
import {
  DEMO_SESSION_HINT_SCRIPT,
  DEMO_SESSION_KEY,
  SESSION_ATTRIBUTE,
  hintFromStorage,
  isGuestOnlyPath,
  logoTarget,
  memberLanding,
  nextVisit,
  sessionState,
  shouldLeaveGuestPage,
  type PageVisit,
  type SessionState,
} from "@/data/session";
import type { User } from "@/domain/types";

const learner = { id: "usr_meera", roles: ["learner"], active: true } as User;

/** A browser's localStorage, kept in memory. */
function memoryStorage() {
  const items = new Map<string, string>();
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, String(value)),
    removeItem: (key: string) => void items.delete(key),
    clear: () => items.clear(),
  };
}

describe("session state", () => {
  it("is loading until account.me answers, then guest or member", () => {
    expect(sessionState(undefined)).toBe("loading");
    expect(sessionState({ user: null })).toBe("guest");
    expect(sessionState({ user: learner })).toBe("member");
  });

  it("marks each header link with who it is for while loading", () => {
    const marks = Object.fromEntries(marksWhileLoading(MAIN_NAV).map(({ item, show }) => [item.href, show]));
    expect(marks).toEqual({ "/dashboard": "member", "/courses": undefined, "/verify": undefined });
  });
});

describe("guest-only pages", () => {
  it("knows /login and /signup, and nothing else", () => {
    expect(isGuestOnlyPath("/login")).toBe(true);
    expect(isGuestOnlyPath("/signup/")).toBe(true);
    for (const path of ["/", "/loginx", "/login/extra", "/reset-password", "/courses"]) expect(isGuestOnlyPath(path)).toBe(false);
  });

  it("sends a member to the page they asked for, or their own home", () => {
    expect(memberLanding("", ["learner"])).toBe("/dashboard");
    expect(memberLanding("?next=%2Fwallet", ["learner"])).toBe("/wallet");
    expect(memberLanding("", ["admin", "learner"])).toBe("/admin");
    expect(memberLanding("", ["instructor"])).toBe("/teach");
  });

  it("never follows a next link off the site", () => {
    for (const next of ["//evil.example", "https://evil.example", "/\\evil.example", "javascript:alert(1)"]) {
      expect(memberLanding(`?next=${encodeURIComponent(next)}`, ["learner"])).toBe("/dashboard");
    }
  });

  /** Plays the states the guard sees on one page, in order, and says whether it would redirect. */
  function play(pathname: string, states: SessionState[], start: PageVisit | null = null) {
    let visit = start;
    return states.map((state) => {
      visit = nextVisit(visit, pathname, state);
      return shouldLeaveGuestPage({ pathname, state, wasGuestHere: visit.guest });
    });
  }

  it("redirects someone who opens /login or /signup already logged in", () => {
    expect(play("/login", ["loading", "member"])).toEqual([false, true]);
    expect(play("/signup", ["loading", "member"])).toEqual([false, true]);
  });

  it("leaves a guest on the page, and lets the form move them on after they sign in there", () => {
    expect(play("/login", ["loading", "guest", "loading", "member"])).toEqual([false, false, false, false]);
  });

  it("redirects a member who comes back to /login later, after signing in there once", () => {
    const signedInHere = nextVisit(nextVisit(null, "/login", "guest"), "/login", "member");
    const elsewhere = nextVisit(signedInHere, "/dashboard", "member");
    expect(play("/login", ["member"], elsewhere)).toEqual([true]);
  });

  it("never redirects from other pages", () => {
    expect(play("/", ["member"])).toEqual([false]);
    expect(play("/courses", ["member"])).toEqual([false]);
  });
});

describe("session hint before the first paint", () => {
  it("reads only whether a session is stored", () => {
    expect(hintFromStorage(null)).toBe("guest");
    expect(hintFromStorage("")).toBe("guest");
    expect(hintFromStorage("usr_meera")).toBe("member");
  });

  function runScript(storage: { getItem: (key: string) => string | null }) {
    const attributes: Record<string, string> = {};
    const document = { documentElement: { setAttribute: (name: string, value: string) => void (attributes[name] = value) } };
    new Function("document", "localStorage", DEMO_SESSION_HINT_SCRIPT)(document, storage);
    return attributes;
  }

  it("sets data-session to member or guest from the stored session", () => {
    expect(runScript({ getItem: (key) => (key === DEMO_SESSION_KEY ? "usr_meera" : null) })).toEqual({ [SESSION_ATTRIBUTE]: "member" });
    expect(runScript({ getItem: () => null })).toEqual({ [SESSION_ATTRIBUTE]: "guest" });
  });

  it("does nothing, and doesn't throw, when storage is blocked", () => {
    const blocked = {
      getItem: () => {
        throw new Error("SecurityError");
      },
    };
    expect(runScript(blocked)).toEqual({});
  });
});

describe("demo session lifetime", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", memoryStorage());
    vi.stubGlobal("window", { location: { origin: "https://kaksha.test" } });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("survives a reload and a page change, and ends only on log out", async () => {
    const first = createDemoClient();
    expect((await first.query("account.me", undefined)).user).toBeNull();
    await first.logIn({ email: "learner@kaksha.demo", password: "x" });
    expect((await first.query("account.me", undefined)).user?.email).toBe("learner@kaksha.demo");

    // A reload makes a new client over the same storage.
    const afterReload = createDemoClient();
    expect((await afterReload.query("account.me", undefined)).user?.email).toBe("learner@kaksha.demo");
    // Reading other pages' data doesn't sign anyone out.
    await afterReload.query("catalog.list", { search: "", category: "", month: "", maxPrice: null });
    expect((await afterReload.query("account.me", undefined)).user?.email).toBe("learner@kaksha.demo");

    await afterReload.logOut();
    expect(localStorage.getItem(DEMO_SESSION_KEY)).toBeNull();
    expect((await createDemoClient().query("account.me", undefined)).user).toBeNull();
  });

  it("treats a stored session for a deactivated account as signed out", async () => {
    const client = createDemoClient();
    await client.logIn({ email: "learner@kaksha.demo", password: "x" });
    const db = JSON.parse(localStorage.getItem("kaksha.demo.database.v1")!);
    db.users.find((user: User) => user.email === "learner@kaksha.demo").active = false;
    localStorage.setItem("kaksha.demo.database.v1", JSON.stringify(db));
    expect(sessionState(await createDemoClient().query("account.me", undefined))).toBe("guest");
  });
});

describe("the logo", () => {
  it("takes a signed-in person to their own home, by role", () => {
    expect(logoTarget("member", ["learner"])).toEqual({ href: "/dashboard", label: "DeepTrustxAI: Go to My classes" });
    expect(logoTarget("member", ["instructor", "learner"]).href).toBe("/teach");
    expect(logoTarget("member", ["admin"]).href).toBe("/admin");
    expect(logoTarget("member", ["support", "learner"]).href).toBe("/admin");
  });

  it("goes to the home page for guests, and while the session is loading", () => {
    expect(logoTarget("guest", undefined)).toEqual({ href: "/", label: "DeepTrustxAI home" });
    expect(logoTarget("loading", undefined)).toEqual({ href: "/", label: "DeepTrustxAI home" });
    // Roles alone never count as signed in.
    expect(logoTarget("loading", ["admin"]).href).toBe("/");
  });

  it("leaves the home page open to a signed-in person who types its address", () => {
    expect(isGuestOnlyPath("/")).toBe(false);
    expect(shouldLeaveGuestPage({ pathname: "/", state: "member", wasGuestHere: false })).toBe(false);
  });
});
