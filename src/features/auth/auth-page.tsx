import type { ReactNode } from "react";

export const AuthPage = ({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) => (
  <main id="main" className="relative grid flex-1 place-items-center overflow-hidden bg-wall px-4 py-10 md:py-16 [&~footer]:mt-0">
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
