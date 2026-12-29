import type { ReactNode } from "react";

export const AdminTitle = ({ children, intro, action }: { children: ReactNode; intro?: ReactNode; action?: ReactNode }) => (
  <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="text-[1.75rem] md:text-[2.1rem]">{children}</h1>
      {intro && <p className="mt-2 max-w-2xl text-muted">{intro}</p>}
    </div>
    {action}
  </div>
);
