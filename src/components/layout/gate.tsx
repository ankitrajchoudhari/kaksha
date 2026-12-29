"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Empty, Load } from "@/components/ui/states";
import { useMe } from "@/data/hooks";
import { useArea } from "@/data/provider";
import { can, type Capability } from "@/domain/permissions";

export const NO_ACCESS_TITLE = "No access | DeepTrustxAI";

/** Decides what to show. The services decide what is allowed, and check again on every call. */
export function Gate({ needs, children }: { needs: Capability; children: ReactNode }) {
  const me = useMe();
  const pathname = usePathname();
  const logIn = useArea() === "admin" ? "/admin/login" : "/login";
  const router = useRouter();
  const signedOut = me.data !== undefined && !me.data.user;

  useEffect(() => {
    if (signedOut) router.replace(`${logIn}?next=${encodeURIComponent(pathname)}`);
  }, [signedOut, router, pathname, logIn]);

  return (
    <Load query={me}>
      {({ user }) => {
        if (!user) return null;
        if (can(user, needs)) return children;
        return <NoAccess />;
      }}
    </Load>
  );
}

/** Centred and no wider than a card, with a tab title that says what happened instead of the page's name. */
function NoAccess() {
  useEffect(() => {
    const previous = document.title;
    document.title = NO_ACCESS_TITLE;
    return () => {
      document.title = previous;
    };
  }, []);
  return (
    <Empty
      className="mx-auto my-8 w-full max-w-xl"
      title="Your account doesn't have access to this page"
      action={<ButtonLink href="/">Go to the home page</ButtonLink>}
    >
      Log out and log in with a different account, or ask an admin to change your role.
    </Empty>
  );
}
