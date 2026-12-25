"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ADMIN_NAV } from "@/config/navigation";
import { useMe } from "@/data/hooks";
import { can } from "@/domain/permissions";
import { cn } from "@/lib/cn";

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const user = useMe().data?.user;
  const isCurrent = (href: string) => (href === "/admin" ? pathname === href : pathname.startsWith(href));
  const groups = ADMIN_NAV.map((group) => ({ ...group, items: group.items.filter((item) => can(user, item.needs)) })).filter((group) => group.items.length);

  return (
    <div className="grid flex-1 lg:grid-cols-[16.5rem_minmax(0,1fr)] [&~footer]:mt-0">
      <nav aria-label="Admin" className="border-line bg-wall/70 max-lg:overflow-x-auto max-lg:border-b lg:border-r">
        <div className="flex gap-1 p-2 lg:sticky lg:top-17 lg:grid lg:max-h-[calc(100dvh-4.25rem)] lg:gap-4 lg:overflow-y-auto lg:p-4">
          {groups.map((group) => (
            <div key={group.heading} className="max-lg:contents">
              <p className="px-3 pb-1 text-[15px] text-muted max-lg:hidden">{group.heading}</p>
              {group.items.map(({ href, label, icon: ItemIcon }) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={isCurrent(href) ? "page" : undefined}
                  className={cn("flex h-10 items-center gap-2.5 whitespace-nowrap rounded-md px-3 font-medium hover:bg-ink/6", isCurrent(href) && "bg-board text-chalk hover:bg-board")}
                >
                  <ItemIcon size={20} weight="duotone" /> {label}
                </Link>
              ))}
            </div>
          ))}
        </div>
      </nav>
      <main id="main" className="min-w-0 px-[clamp(1rem,3vw,2.5rem)] pb-20 pt-9">
        {children}
      </main>
    </div>
  );
}

export const AdminTitle = ({ children, intro, action }: { children: ReactNode; intro?: ReactNode; action?: ReactNode }) => (
  <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="text-4xl">{children}</h1>
      {intro && <p className="mt-2 max-w-2xl text-muted">{intro}</p>}
    </div>
    {action}
  </div>
);
