"use client";

import { ShowFor } from "@/components/layout/session";
import { ButtonLink } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/states";
import { useSession } from "@/data/hooks";
import { memberHome } from "@/features/auth/next-path";

/** A way in that fits who is looking. */
export function OwnButton() {
  const session = useSession();
  const user = session.state === "member" ? session.me.data?.user : null;
  return (
    <>
      <ShowFor when="guest">
        <ButtonLink href="/signup" variant="outline">
          Create a free account
        </ButtonLink>
      </ShowFor>
      {user ? (
        <ButtonLink href={memberHome(user.roles).href} variant="outline">
          {memberHome(user.roles).label}
        </ButtonLink>
      ) : (
        <ShowFor when="member">
          {/* Its label depends on the person's role, so hold its place until we know it. */}
          <Skeleton className="h-12 w-44" />
        </ShowFor>
      )}
    </>
  );
}
