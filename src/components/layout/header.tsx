"use client";

import * as Menu from "@radix-ui/react-dropdown-menu";
import { CaretDown, SignOut } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Coins } from "@/components/art/coin";
import { ButtonLink } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/states";
import { ACCOUNT_NAV, MAIN_NAV, isInSection, marksWhileLoading, visibleTo } from "@/config/navigation";
import { useAuth, useSession } from "@/data/hooks";
import { logoTarget } from "@/data/session";
import type { User } from "@/domain/types";
import { cn } from "@/lib/cn";
import { useScrolled } from "@/lib/use-scrolled";
import { Logo } from "./logo";
import { ShowFor } from "./session";

const menuItem =
  "flex h-11 items-center gap-3 rounded-md px-3 text-[15px] font-medium text-ink outline-none transition-colors data-[highlighted]:bg-wall [&>svg]:text-muted data-[highlighted]:[&>svg]:text-accent";

const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

/**
 * Phone: logo, coins and the account button. The main places live in the tab bar below.
 * Tablet: icon and short label for each main place.
 * Desktop: full labels.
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
        "sticky top-0 z-30 border-b bg-paper/85 backdrop-blur-xl backdrop-saturate-150 transition-[border-color,box-shadow] duration-300",
        scrolled ? "border-line shadow-xs" : "border-transparent",
      )}
    >
      <div className="container-page flex h-16 items-center gap-2 lg:h-18">
        <Logo className="mr-3 lg:mr-6" {...logoTarget(state, user?.roles)} />

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {links.map(({ item: { href, label, short, icon: ItemIcon }, show }) => {
            const current = isInSection(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                data-show={show}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "relative flex h-10 items-center gap-2 whitespace-nowrap rounded-full px-3.5 text-[15px] font-medium text-muted transition-colors hover:bg-wall hover:text-ink",
                  current && "bg-wall text-ink",
                )}
              >
                <ItemIcon size={18} weight={current ? "fill" : "regular"} className="lg:hidden" />
                <span className="lg:hidden">{short ?? label}</span>
                <span className="max-lg:hidden">{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {user && data && (
            <Link
              href="/wallet"
              aria-label={`Wallet, ${data.balance} coins`}
              className="flex h-10 items-center rounded-full border border-marigold/40 bg-marigold-pale px-3 transition-colors hover:border-marigold"
            >
              <Coins amount={data.balance} size={20} className="text-[15px]" />
            </Link>
          )}
          {state !== "member" && (
            <ShowFor when="guest">
              <ButtonLink href="/login" variant="ghost" className="max-md:hidden">
                Log in
              </ButtonLink>
              <ButtonLink href="/signup" size="sm" className="h-10 px-4 md:px-5">
                Sign up free
              </ButtonLink>
            </ShowFor>
          )}
          {state === "loading" && (
            <ShowFor when="member">
              {/* The same size as the coins and the account button, so nothing moves when they arrive. */}
              <Skeleton className="h-10 w-20 rounded-full" />
              <Skeleton className="size-11 rounded-full md:w-32" />
            </ShowFor>
          )}
          {user && <AccountMenu user={user} />}
        </div>
      </div>
    </header>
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
        className="group flex h-11 items-center gap-2 rounded-full p-0.5 pr-0.5 transition-colors hover:bg-wall md:pl-3.5 md:pr-2.5 data-[state=open]:bg-wall"
      >
        <span className="whitespace-nowrap text-[15px] font-medium max-md:hidden">
          Hi, <span className="font-semibold">{firstName(user.name)}</span>
        </span>
        <span className="grid size-9 ring-2 ring-paper shadow-[0_0_0_3px_var(--color-line)] place-items-center rounded-full bg-linear-to-br from-brand-bright to-brand-deep font-display text-[13px] font-semibold text-chalk">
          {initials(user.name)}
        </span>
        <CaretDown size={14} weight="bold" className="text-muted transition-transform group-data-[state=open]:rotate-180 max-md:hidden" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          align="end"
          sideOffset={10}
          className="z-50 w-72 origin-top-right animate-fade rounded-xl border border-line bg-paper p-2 shadow-lift"
        >
          <div className="mb-1 flex items-center gap-3 rounded-lg bg-canvas p-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand font-display text-sm font-semibold text-chalk">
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
