"use client";

import { ArrowSquareOut, SignOut } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { ADMIN_NAV, showAdminSidebar, visibleTo } from "@/config/navigation";
import { useAuth, useSession } from "@/data/hooks";
import { cn } from "@/lib/cn";

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { state, me } = useSession();
  const user = me.data?.user;
  const isCurrent = (href: string) => (href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));
  const groups = ADMIN_NAV.map((group) => ({ ...group, items: visibleTo(user, group.items) })).filter((group) => group.items.length);
  const sidebar = showAdminSidebar(state !== "loading", groups.length);

  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar name={user?.name} />
      <div className={cn("grid flex-1 max-lg:content-start", sidebar && "lg:grid-cols-[16.5rem_minmax(0,1fr)]")}>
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
                      className={cn("flex h-10 items-center gap-2.5 whitespace-nowrap rounded-lg px-3 text-base font-medium text-muted transition-colors hover:bg-ink/5 hover:text-ink", isCurrent(href) && "bg-brand text-chalk hover:bg-brand hover:text-chalk")}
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
    </div>
  );
}

/** The admin site's own bar: where you are, who you are, and the way out. */
function TopBar({ name }: { name?: string }) {
  const { logOut } = useAuth();
  const router = useRouter();
  const link = "flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-chalk-soft transition-colors hover:bg-chalk/10 hover:text-chalk";
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 bg-brand-deep px-4 text-chalk md:px-6 lg:h-18">
      <Link href="/admin" aria-label="Admin overview" className="mr-auto flex items-center gap-3">
        <Image src="/images/logo-light.webp" alt="" width={792} height={180} unoptimized priority className="h-6 w-auto md:h-7" />
        <span className="rounded bg-chalk/15 px-2 py-0.5 text-xs font-semibold">Admin</span>
      </Link>
      <span className="text-sm text-chalk-soft max-md:hidden">{name}</span>
      {/* A new tab: the learners' site is another site, with a login of its own. */}
      <a href="/" target="_blank" className={link}>
        <ArrowSquareOut size={18} /> <span className="max-sm:sr-only">View site</span>
      </a>
      <button
        type="button"
        className={link}
        onClick={async () => {
          await logOut();
          router.push("/admin/login");
        }}
      >
        <SignOut size={18} /> <span className="max-sm:sr-only">Log out</span>
      </button>
    </header>
  );
}

export { AdminTitle } from "./admin-title";
