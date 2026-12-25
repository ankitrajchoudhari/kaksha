import type { ReactNode } from "react";

export const AuthPage = ({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) => (
  <main id="main" className="grid flex-1 place-items-center bg-wall px-4 py-14 [&~footer]:mt-0">
    <div className="w-full max-w-md rounded-lg bg-paper p-6 shadow-lift sm:p-9">
      <h1 className="text-4xl">{title}</h1>
      {intro && <p className="mt-3 text-muted">{intro}</p>}
      <div className="mt-7">{children}</div>
    </div>
  </main>
);
