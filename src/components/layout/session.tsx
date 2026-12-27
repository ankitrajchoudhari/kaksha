"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { useSession } from "@/data/hooks";
import { memberLanding, nextVisit, shouldLeaveGuestPage, writeSessionHint, type PageVisit } from "@/data/session";

/**
 * Shows its children only to guests or only to signed-in people. While the session is still
 * loading, it renders them marked with data-show, and CSS keeps them hidden unless the hint on
 * <html> matches, so nobody sees the wrong version first.
 */
export function ShowFor({ when, children }: { when: "guest" | "member"; children: ReactNode }) {
  const { state } = useSession();
  if (state === "loading") {
    return (
      <div data-show={when} className="contents">
        {children}
      </div>
    );
  }
  return state === when ? children : null;
}

/** Mounted once in the root layout: keeps the hint current and sends members away from /login and /signup. */
export function SessionGuard() {
  const { state, me } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  // Whether this visit to the current page has been as a guest. A new page starts a new visit.
  const visit = useRef<PageVisit | null>(null);

  // Before paint, so a stale hint never shows the wrong header for a frame.
  useLayoutEffect(() => writeSessionHint(state), [state]);

  useEffect(() => {
    visit.current = nextVisit(visit.current, pathname, state);
    if (shouldLeaveGuestPage({ pathname, state, wasGuestHere: visit.current.guest })) {
      router.replace(memberLanding(window.location.search, me.data?.user?.roles ?? []));
    }
  }, [state, pathname, router, me.data]);

  return null;
}
