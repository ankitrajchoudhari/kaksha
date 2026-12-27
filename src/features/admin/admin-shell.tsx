"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ADMIN_NAV, showAdminSidebar, visibleTo } from "@/config/navigation";
import { useSession } from "@/data/hooks";
import { cn } from "@/lib/cn";

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { state, me } = useSession();
  const user = me.data?.user;
  const isCurrent = (href: string) => (href === "/admin" ? pathname === href : pathname.startsWith(href));
  const groups = ADMIN_NAV.map((group) => ({ ...group, items: visibleTo(user, group.items) })).filter((group) => group.items.length);
  const sidebar = showAdminSidebar(state !== "loading", groups.length);

  return (
    <div className={cn("grid flex-1 [&~footer]:mt-0", sidebar && "lg:grid-cols-[16.5rem_minmax(0,1fr)]")}>
      {sidebar && (
        <nav aria-label="Admin" className="no-scrollbar border-line bg-canvas max-lg:sticky max-lg:top-16 max-lg:z-20 max-lg:overflow-x-auto max-lg:border-b max-lg:bg-paper/90 max-lg:backdrop-blur-xl lg:border-r">
          <div className="flex gap-1 p-2 lg:sticky lg:top-18 lg:grid lg:max-h-[calc(100dvh-4.5rem)] lg:gap-4 lg:overflow-y-auto lg:p-4">
            {groups.map((group) => (
              <div key={group.heading} className="max-lg:contents">
                <p className="eyebrow px-3 pb-1.5 text-muted/80 max-lg:hidden">{group.heading}</p>
                {group.items.map(({ href, label, icon: ItemIcon }) => (
                  <Link
                    key={href}
                    href={href}
                    aria-current={isCurrent(href) ? "page" : undefined}
                    className={cn("flex h-10 items-center gap-2.5 whitespace-nowrap rounded-lg px-3 text-[15px] font-medium text-muted transition-colors hover:bg-ink/5 hover:text-ink", isCurrent(href) && "bg-brand text-chalk shadow-glow hover:bg-brand hover:text-chalk")}
                  >
                    <ItemIcon size={20} weight="light" /> {label}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </nav>
      )}
      <main id="main" className="min-w-0 px-[clamp(1rem,3vw,2.5rem)] pb-20 pt-9">
        {children}
      </main>
    </div>
  );
}

export const AdminTitle = ({ children, intro, action }: { children: ReactNode; intro?: ReactNode; action?: ReactNode }) => (
  <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="text-[1.75rem] md:text-[2.1rem]">{children}</h1>
      {intro && <p className="mt-2 max-w-2xl text-muted">{intro}</p>}
    </div>
    {action}
  </div>
);
