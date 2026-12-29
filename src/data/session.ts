import { homeFor, memberHome, safeNext } from "@/features/auth/next-path";
import type { Role, User } from "@/domain/types";

/**
 * One place that says whether someone is signed in. Every screen that changes with the
 * session (the header, the home page, /login, /signup) asks here, so they never disagree.
 */
export type SessionState = "loading" | "guest" | "member";

/** Where the demo keeps the signed-in account id. Only logging out removes it. */
export const DEMO_SESSION_KEY = "kaksha.demo.session";
/** The admin site has a session of its own. Logging in or out on one site never touches the other. */
export const DEMO_ADMIN_SESSION_KEY = "kaksha.demo.admin-session";

/** Set on <html> before the first paint, so CSS can show the right header straight away. */
export const SESSION_ATTRIBUTE = "data-session";

export const sessionState = (me: { user: User | null } | undefined): SessionState =>
  me === undefined ? "loading" : me.user ? "member" : "guest";

/** Pages that only make sense to someone who is not signed in. */
export const GUEST_ONLY_PATHS = ["/login", "/signup"] as const;

export const isGuestOnlyPath = (pathname: string) =>
  GUEST_ONLY_PATHS.some((path) => pathname === path || pathname === `${path}/`);

/** Where a signed-in person goes instead of /login or /signup: the page they asked for, or their own home. */
export const memberLanding = (search: string, roles: Role[]) =>
  safeNext(new URLSearchParams(search).get("next")) ?? homeFor(roles);

/**
 * Send a signed-in person away from /login and /signup, but only if they arrived already
 * signed in. When they sign in on that page, the form takes them on, so we don't navigate twice.
 */
export const shouldLeaveGuestPage = ({ pathname, state, wasGuestHere }: { pathname: string; state: SessionState; wasGuestHere: boolean }) =>
  state === "member" && isGuestOnlyPath(pathname) && !wasGuestHere;

export interface PageVisit {
  path: string;
  /** True once this visit has been seen signed out. */
  guest: boolean;
}

/** A new page starts a new visit; being seen as a guest on it is remembered until the page changes. */
export const nextVisit = (previous: PageVisit | null, pathname: string, state: SessionState): PageVisit => {
  const visit = previous?.path === pathname ? previous : { path: pathname, guest: false };
  return state === "guest" && !visit.guest ? { ...visit, guest: true } : visit;
};

/** What the stored session says before React has run. A missing or empty value means a guest. */
export const hintFromStorage = (stored: string | null): Exclude<SessionState, "loading"> => (stored ? "member" : "guest");

/**
 * Runs in <head> before the page paints. It reads only whether a demo session exists, never
 * who it is, and sets one attribute. If storage is blocked it does nothing and the page waits
 * for React instead.
 */
export const DEMO_SESSION_HINT_SCRIPT = `(function(){try{document.documentElement.setAttribute(${JSON.stringify(SESSION_ATTRIBUTE)},localStorage.getItem(${JSON.stringify(DEMO_SESSION_KEY)})?"member":"guest")}catch(e){}})();`;

/** Keeps the attribute in step after React knows, after logging in and after logging out. */
export function writeSessionHint(state: SessionState) {
  if (typeof document === "undefined" || state === "loading") return;
  document.documentElement.setAttribute(SESSION_ATTRIBUTE, state);
}

/**
 * Where the logo leads. A signed-in person stays inside their own part of the site (My
 * classes or Teaching); a guest, and anyone while the session is loading, goes to "/".
 * The home page itself stays open to everyone who types its address.
 */
export function logoTarget(state: SessionState, roles: Role[] | undefined): { href: string; label: string } {
  if (state !== "member" || !roles) return { href: "/", label: "DeepTrustxAI home" };
  const home = memberHome(roles);
  return { href: home.href, label: `DeepTrustxAI: ${home.label}` };
}
