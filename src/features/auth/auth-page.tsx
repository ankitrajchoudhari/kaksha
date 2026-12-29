import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Coin3d } from "@/components/art/coin";
import { ParticleWord } from "@/components/art/particle-word";
import { SUB_BRAND } from "@/config/brand";
import { CoinRate } from "@/features/wallet/coin-rate";
import { cn } from "@/lib/cn";

interface AuthPageProps {
  title: string;
  intro?: ReactNode;
  children: ReactNode;
  /** For /login and /signup: a signed-in person sees a short note while they are sent on, never the form. */
  guestOnly?: boolean;
}

export const AuthPage = ({ title, intro, children, guestOnly = false }: AuthPageProps) => (
  <>
    {guestOnly && (
      <main data-show="member" className="grid flex-1 place-items-center px-4 py-16 text-center [&~footer]:mt-0">
        <p role="status" className="text-muted">
          You&apos;re logged in, so we&apos;re taking you on.{" "}
          <Link href="/dashboard" className="font-medium text-ink underline underline-offset-2">
            Go to My classes
          </Link>
        </p>
      </main>
    )}
    <AuthForm title={title} intro={intro} guestOnly={guestOnly}>
      {children}
    </AuthForm>
  </>
);

const AuthForm = ({ title, intro, children, guestOnly }: AuthPageProps) => (
  <main id="main" data-show={guestOnly ? "guest" : undefined} className="relative grid flex-1 place-items-center overflow-hidden bg-wall px-4 py-8 md:py-14 [&~footer]:mt-0">
    <div className={cn("surface relative w-full overflow-hidden rounded-2xl", guestOnly ? "max-w-md lg:grid lg:max-w-[60rem] lg:grid-cols-2" : "max-w-md")}>
      {guestOnly && <CoinSide />}
      <div className="p-6 sm:p-9">
        <h1 className="text-[1.9rem]">{title}</h1>
        {intro && <p className="mt-3 text-muted">{intro}</p>}
        <div className="mt-7">{children}</div>
      </div>
    </div>
  </main>
);

/** What an account gets you, beside the form. Phone and tablet: one slim line above it. */
const CoinSide = () => (
  <aside className="flex items-center gap-3 bg-marigold-pale px-6 py-3 sm:px-9 lg:flex-col lg:justify-center lg:gap-0 lg:p-10 lg:text-center">
    <ParticleWord word={SUB_BRAND} className="mb-4 max-w-[19rem] max-lg:hidden" />
    <Coin3d className="w-12 shrink-0 lg:hidden" />
    <Image src="/images/coin/pile.webp" alt="" width={900} height={688} sizes="380px" priority draggable={false} className="w-full max-w-[17rem] select-none max-lg:hidden" />
    <p className="leading-snug lg:mt-7">
      <CoinRate className="block font-semibold lg:font-display lg:text-2xl lg:text-balance" />
      <span className="text-sm text-muted lg:mt-2 lg:block lg:text-base">Use them for any live workshop.</span>
    </p>
  </aside>
);
