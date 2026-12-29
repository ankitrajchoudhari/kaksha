"use client";

import { Coins } from "@/components/art/coin";
import { SectionTitle } from "@/components/layout/page";
import { Load } from "@/components/ui/states";
import { useData, useSession } from "@/data/hooks";
import { formatDate } from "@/lib/format";

/** Who came with this person's code, and what it earned. Guests see nothing here. */
export function MyFriends() {
  return useSession().state === "member" ? <Friends /> : null;
}

function Friends() {
  const query = useData("referral.mine", undefined);
  return (
    <section className="container-page pb-20">
      <Load query={query}>
        {({ friends, earned }) => (
          <>
            <SectionTitle action={<Coins amount={earned} size={22} className="text-xl font-bold" />}>Your friends</SectionTitle>
            {friends.length === 0 ? (
              <p className="rounded-xl border border-dashed border-wall-deep bg-canvas p-6 text-muted">Nobody has used your code yet. Send it to someone who would enjoy a workshop.</p>
            ) : (
              <ul className="border-t-2 border-ink/80">
                {friends.map((friend) => (
                  <li key={friend.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-line py-3">
                    <span>
                      <span className="font-semibold">{friend.name}</span> <span className="text-muted">signed up {formatDate(friend.joinedAt)}</span>
                    </span>
                    {friend.coins === null ? <span className="text-muted">Waiting for their first workshop</span> : <Coins amount={friend.coins} signed />}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </Load>
    </section>
  );
}
