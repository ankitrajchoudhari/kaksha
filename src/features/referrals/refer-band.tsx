"use client";

import { Copy, WhatsappLogo } from "@phosphor-icons/react";
import Image from "next/image";
import { toast } from "sonner";
import { ParticleWord } from "@/components/art/particle-word";
import { ShowFor } from "@/components/layout/session";
import { Button, ButtonLink } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/states";
import { COMPANY } from "@/config/brand";
import { useData, useSession } from "@/data/hooks";
import { can } from "@/domain/permissions";
import { cn } from "@/lib/cn";

/** Invite a friend. Everyone sees it; the code and the buttons that share it appear once someone is logged in. */
export function ReferBand({ className }: { className?: string }) {
  const session = useSession();
  const site = useData("site.info", undefined);
  const user = session.state === "member" ? session.me.data?.user : null;
  const reward = site.data?.referral;
  if (reward && reward.friend === 0 && reward.referrer === 0) return null;
  return (
    <section aria-labelledby="refer" className={cn("container-page py-12", className)}>
      <div className="grid items-center gap-6 overflow-hidden rounded-2xl border border-line bg-[#fefafb] px-6 pt-8 md:grid-cols-[minmax(0,1fr)_20rem] md:gap-10 md:px-10 md:pt-0 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="md:py-10">
          <ParticleWord word="Refer" className="max-w-[13rem] md:max-w-[19rem]" />
          <h2 id="refer" className="mt-4">
            Invite a friend, <strong>both earn coins</strong>
          </h2>
          {reward ? (
            <p className="mt-3 max-w-lg text-muted">
              Your friend gets {reward.friend} coins and you get {reward.referrer}, once they sign up with your code and join their first workshop of {reward.minimumPrice} coins or more.
            </p>
          ) : (
            <Skeleton className="mt-3 h-12 max-w-lg" />
          )}
          <div className="mt-6">
            <ShowFor when="guest">
              <ButtonLink href="/login?next=/refer" size="lg">
                Log in to get your code
              </ButtonLink>
            </ShowFor>
            {user && can(user, "learn") ? <MyCode friendCoins={reward?.friend ?? 0} /> : <ShowFor when="member"><Skeleton className="h-24 max-w-lg" /></ShowFor>}
          </div>
        </div>
        <Image src="/images/refer-a-friend.webp" alt="A person holding a sign that says refer a friend" width={560} height={615} className="mx-auto w-56 self-end md:w-full" />
      </div>
    </section>
  );
}

function MyCode({ friendCoins }: { friendCoins: number }) {
  const mine = useData("referral.mine", undefined).data;
  if (!mine) return <Skeleton className="h-24 max-w-lg" />;
  const text = `Join me at ${COMPANY}. Sign up with my code ${mine.code} and get ${friendCoins} coins with your first workshop: ${mine.url}`;
  const copy = async (value: string, done: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(done);
    } catch {
      toast.error("Copying didn't work. Select the code and copy it by hand.");
    }
  };
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div>
        <p className="text-sm font-semibold">Your code</p>
        <button type="button" onClick={() => copy(mine.code, "Code copied")} className="tabular mt-1.5 flex h-12 items-center gap-3 rounded-lg border-2 border-dashed border-brand bg-paper px-4 text-lg font-bold tracking-wide transition-colors hover:bg-wall">
          {mine.code} <Copy size={18} aria-label="Copy code" />
        </button>
      </div>
      <Button size="lg" onClick={() => copy(mine.url, "Link copied")}>
        Copy link
      </Button>
      <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center gap-2 rounded-lg border border-ink/25 bg-paper px-5 font-medium hover:border-ink/60">
        <WhatsappLogo size={22} /> WhatsApp
      </a>
    </div>
  );
}
