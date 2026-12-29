"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TAB_BAR, isInSection, visibleTo } from "@/config/navigation";
import { useMe } from "@/data/hooks";
import { cn } from "@/lib/cn";

/** Phones only: the main places, at the bottom where a thumb reaches. Hidden from tablet up. */
export function TabBar() {
  const { data } = useMe();
  const pathname = usePathname();
  // Admin and teaching screens have their own navigation and need the full height.
  if (!data || pathname.startsWith("/admin") || pathname.startsWith("/learn/")) return null;
  const items = visibleTo(data.user, TAB_BAR);

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map(({ href, label, short, icon: ItemIcon }) => {
          const current = isInSection(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 border-t-2 border-transparent text-xs font-medium text-muted transition-colors active:bg-wall",
                  current && "border-brand text-brand",
                )}
              >
                <ItemIcon size={24} weight="regular" />
                {short ?? label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
