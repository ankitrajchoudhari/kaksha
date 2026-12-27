import Link from "next/link";
import type { ReactNode } from "react";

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
  <main id="main" data-show={guestOnly ? "guest" : undefined} className="relative grid flex-1 place-items-center overflow-hidden bg-wall px-4 py-10 md:py-16 [&~footer]:mt-0">
    <div aria-hidden className="dot-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
    <div aria-hidden className="absolute -right-24 -top-24 size-80 rounded-full bg-brand/10 blur-3xl" />
    <div aria-hidden className="absolute -bottom-32 -left-20 size-96 rounded-full bg-marigold/15 blur-3xl" />
    <div className="surface relative w-full max-w-md animate-rise p-6 shadow-lift sm:p-9">
      <h1 className="text-[1.9rem]">{title}</h1>
      {intro && <p className="mt-3 text-muted">{intro}</p>}
      <div className="mt-7">{children}</div>
    </div>
  </main>
);
