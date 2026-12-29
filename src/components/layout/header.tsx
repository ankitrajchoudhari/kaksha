"use client";

import * as Menu from "@radix-ui/react-dropdown-menu";
import { CaretDown, MagnifyingGlass, SignOut } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CoinIcon, Coins } from "@/components/art/coin";
import { SubjectPicture } from "@/components/art/subject-picture";
import { ButtonLink } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/states";
import { CATEGORIES, CATEGORY_IDS } from "@/config/catalog";
import { ACCOUNT_NAV, MAIN_NAV, isInSection, marksWhileLoading, visibleTo } from "@/config/navigation";
import { useAuth, useSession } from "@/data/hooks";
import { logoTarget } from "@/data/session";
import type { User } from "@/domain/types";
import { categoryHref } from "@/features/courses/catalog-url";
import { CartLink } from "@/features/cart/cart-link";
import { cn } from "@/lib/cn";
import { useScrolled } from "@/lib/use-scrolled";
import { HeaderSearch } from "./header-search";
import { Logo } from "./logo";
import { ShowFor } from "./session";

const menuItem =
  "flex h-11 items-center gap-3 rounded-md px-3 text-sm font-medium text-ink transition-colors data-[highlighted]:bg-wall [&>svg]:text-muted data-[highlighted]:[&>svg]:text-accent";

const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

/**
 * Edge to edge: logo, Explore, a long search box, links, account.
 * Phone: logo, a search button, coins and the account button. The main places live in the tab bar below.
 * Tablet: Explore and the search box; the other links wait for a wider screen or the account menu.
 */
export function Header() {
  const { state, me } = useSession();
  const { data } = me;
  const pathname = usePathname();
  const scrolled = useScrolled();
  const user = data?.user;
  // Until the session is known, draw every link marked with who it is for, and let the hint pick.
  const links = state === "loading" ? marksWhileLoading(MAIN_NAV) : visibleTo(user, MAIN_NAV).map((item) => ({ item, show: undefined }));

  return (
    <header
      className={cn(
        "sticky top-0 z-30 bg-paper transition-shadow duration-300",
        scrolled ? "shadow-[0_2px_10px_rgb(42_43_63/0.14)]" : "shadow-[0_2px_6px_rgb(42_43_63/0.08)]",
      )}
    >
      <div className="flex h-16 items-center gap-2 px-4 md:px-6 lg:h-17">
        <Logo className="mr-1" {...logoTarget(state, user?.roles)} />

        <ExploreMenu />
        <Link href="/subscribe" aria-current={pathname === "/subscribe" ? "page" : undefined} className="flex h-11 items-center px-2 text-sm text-ink transition-colors hover:text-brand aria-[current]:text-brand max-md:hidden">
          Subscribe
        </Link>
        <HeaderSearch className="mx-2 min-w-0 flex-1 max-md:hidden" />

        <nav aria-label="Main" className="hidden items-center lg:flex">
          {links
            // Explore leads to the courses already.
            .filter(({ item }) => item.href !== "/courses")
            .map(({ item: { href, label }, show }) => {
            const current = isInSection(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                data-show={show}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "relative flex h-11 items-center gap-2 whitespace-nowrap px-3 text-sm text-ink transition-colors hover:text-brand",
                  current && "text-brand after:absolute after:inset-x-0 after:-bottom-3 after:h-0.5 after:bg-brand",
                )}
              >
                {label}
              </Link>
            );
          })}
          {state !== "member" && (
            <ShowFor when="guest">
              <Link href="/#coins" className="flex h-11 items-center gap-1.5 whitespace-nowrap px-3 text-sm text-ink transition-colors hover:text-brand">
                <CoinIcon size={24} /> Coins
              </Link>
            </ShowFor>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-1 md:gap-2">
          <Link href="/courses" aria-label="Search" className="grid size-10 place-items-center rounded-lg text-ink max-[374px]:hidden md:hidden">
            <MagnifyingGlass size={20} />
          </Link>
          <CartLink />
          {user && data && (
            <Link
              href="/wallet"
              aria-label={`Wallet, ${data.balance} coins`}
              className="flex h-10 items-center rounded-lg px-2 text-ink"
            >
              <Coins amount={data.balance} size={20} className="text-sm" />
            </Link>
          )}
          {state !== "member" && (
            <ShowFor when="guest">
              <ButtonLink href="/login" variant="outline" size="sm" className="max-md:hidden">
                Log in
              </ButtonLink>
              <ButtonLink href="/signup" size="sm">
                Sign up free
              </ButtonLink>
            </ShowFor>
          )}
          {state === "loading" && (
            <ShowFor when="member">
              {/* The same size as the coins and the account button, so nothing moves when they arrive. */}
              <Skeleton className="h-10 w-20 rounded-lg" />
              <Skeleton className="size-11 rounded-lg md:w-32" />
            </ShowFor>
          )}
          {user && <AccountMenu user={user} />}
        </div>
      </div>
    </header>
  );
}

/** Every subject, one press away. */
function ExploreMenu() {
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger className="group flex h-11 items-center gap-1 px-2 text-sm text-ink transition-colors hover:text-brand data-[state=open]:text-brand max-md:hidden">
        Explore
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content align="start" sideOffset={10} className="z-50 w-72 animate-fade rounded-lg border border-line bg-paper p-2 shadow-lift">
          {CATEGORY_IDS.map((id) => (
            <Menu.Item key={id} asChild>
              <Link href={categoryHref(id)} className={menuItem}>
                <span className="relative h-8 w-12 overflow-hidden rounded">
                  <SubjectPicture category={id} sizes="96px" />
                </span>
                {CATEGORIES[id].label}
              </Link>
            </Menu.Item>
          ))}
          <Menu.Separator className="my-1.5 h-px bg-line" />
          <Menu.Item asChild>
            <Link href="/courses" className={cn(menuItem, "text-brand")}>
              All workshops
            </Link>
          </Menu.Item>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}

function AccountMenu({ user }: { user: User }) {
  const { logOut } = useAuth();
  const router = useRouter();
  return (
    // Not modal: a modal menu locks the page's scrolling, which hides the scrollbar, shifts the page
    // sideways and can unstick the header. Outside clicks and Escape still close it.
    <Menu.Root modal={false}>
      <Menu.Trigger
        aria-label={`Account menu for ${user.name}`}
        className="group flex h-11 items-center gap-2 rounded-lg p-1 transition-colors hover:bg-wall md:pl-3 md:pr-2.5 data-[state=open]:bg-wall"
      >
        <span className="whitespace-nowrap text-sm font-medium max-md:hidden">
          Hi, <span className="font-semibold">{firstName(user.name)}</span>
        </span>
        <span className="grid size-9 place-items-center rounded-sm bg-brand font-display text-xs font-semibold text-chalk">
          {initials(user.name)}
        </span>
        <CaretDown size={14} weight="regular" className="text-muted transition-transform group-data-[state=open]:rotate-180 max-md:hidden" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          align="end"
          sideOffset={10}
          className="z-50 w-72 origin-top-right animate-fade rounded-lg border border-line bg-paper p-2 shadow-[0_12px_32px_-12px_rgb(42_43_63/0.28)]"
        >
          <div className="mb-1 flex items-center gap-3 rounded-md bg-canvas p-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-sm bg-brand font-display text-sm font-semibold text-chalk">
              {initials(user.name)}
            </span>
            <div className="min-w-0 leading-snug">
              <p className="truncate font-semibold">{user.name}</p>
              <p className="truncate text-sm text-muted">{user.email}</p>
            </div>
          </div>
          {visibleTo(user, ACCOUNT_NAV).map(({ href, label, icon: ItemIcon }) => (
            <Menu.Item key={href} asChild>
              <Link href={href} className={menuItem}>
                <ItemIcon size={20} /> {label}
              </Link>
            </Menu.Item>
          ))}
          <Menu.Separator className="my-1.5 h-px bg-line" />
          <Menu.Item
            className={cn(menuItem, "cursor-pointer text-ribbon [&>svg]:text-ribbon data-[highlighted]:bg-ribbon-pale")}
            onSelect={async () => {
              await logOut();
              router.push("/");
            }}
          >
            <SignOut size={20} /> Log out
          </Menu.Item>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
