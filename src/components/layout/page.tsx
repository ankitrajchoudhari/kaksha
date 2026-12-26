import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface PageProps {
  title: ReactNode;
  intro?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  narrow?: boolean;
}

/** A painted wall for the title, a clean page for the work. */
export const Page = ({ title, intro, action, children, narrow }: PageProps) => (
  <main id="main" className="pb-20">
    <div className="relative overflow-hidden border-b border-line bg-wall">
      <div aria-hidden className="dot-grid absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <div className="container-page relative flex flex-wrap items-end justify-between gap-5 pb-8 pt-9 md:pb-10 md:pt-14">
        <div className="max-w-2xl animate-rise">
          <h1>{title}</h1>
          {intro && <p className="mt-3 text-base text-muted md:text-lg">{intro}</p>}
        </div>
        {action}
      </div>
    </div>
    <div className="container-page pt-8 md:pt-10">
      <div className={cn(narrow && "max-w-2xl")}>{children}</div>
    </div>
  </main>
);

export const SectionTitle = ({ children, action }: { children: ReactNode; action?: ReactNode }) => (
  <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
    <h2 className="text-[1.35rem] md:text-[1.6rem]">{children}</h2>
    {action}
  </div>
);
