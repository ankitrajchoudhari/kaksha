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
    <div className="border-b-[6px] border-board bg-wall">
      <div className="container-page flex flex-wrap items-end justify-between gap-5 pb-8 pt-10">
        <div className="max-w-2xl">
          <h1>{title}</h1>
          {intro && <p className="mt-3 text-lg text-muted">{intro}</p>}
        </div>
        {action}
      </div>
    </div>
    <div className="container-page pt-10">
      <div className={cn(narrow && "max-w-2xl")}>{children}</div>
    </div>
  </main>
);

export const SectionTitle = ({ children, action }: { children: ReactNode; action?: ReactNode }) => (
  <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
    <h2 className="text-[1.65rem]">{children}</h2>
    {action}
  </div>
);
