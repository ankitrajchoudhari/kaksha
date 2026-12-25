"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Empty, Load } from "@/components/ui/states";
import { useMe } from "@/data/hooks";
import { can, type Capability } from "@/domain/permissions";

/** Decides what to show. The services decide what is allowed, and check again on every call. */
export function Gate({ needs, children }: { needs: Capability; children: ReactNode }) {
  const me = useMe();
  const pathname = usePathname();
  const router = useRouter();
  const signedOut = me.data !== undefined && !me.data.user;

  useEffect(() => {
    if (signedOut) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [signedOut, router, pathname]);

  return (
    <Load query={me}>
      {({ user }) => {
        if (!user) return null;
        if (can(user, needs)) return children;
        return (
          <Empty title="Your account doesn't have access to this page" action={<ButtonLink href="/">Go to the home page</ButtonLink>}>
            Log in with a different account, or ask an admin to change your role.
          </Empty>
        );
      }}
    </Load>
  );
}
