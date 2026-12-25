"use client";

import * as Menu from "@radix-ui/react-dropdown-menu";
import { BookOpenText, Certificate, ChalkboardTeacher, GearSix, House, List, SealCheck, SignOut, UserCircle } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Coins } from "@/components/art/coin";
import { ButtonLink } from "@/components/ui/button";
import { useAuth, useMe } from "@/data/hooks";
import { can, type Capability } from "@/domain/permissions";
import { cn } from "@/lib/cn";
import { Logo } from "./logo";

const MAIN: { href: string; label: string; icon: ReactNode; needs?: Capability }[] = [
  { href: "/dashboard", label: "My classes", icon: <House size={20} weight="duotone" />, needs: "learn" },
  { href: "/courses", label: "Courses", icon: <BookOpenText size={20} weight="duotone" /> },
  { href: "/verify", label: "Check a certificate", icon: <SealCheck size={20} weight="duotone" /> },
];

const PERSONAL: typeof MAIN = [
  { href: "/certificates", label: "My certificates", icon: <Certificate size={20} weight="duotone" />, needs: "learn" },
  { href: "/profile", label: "Profile", icon: <UserCircle size={20} weight="duotone" />, needs: "learn" },
  { href: "/teach", label: "Teaching", icon: <ChalkboardTeacher size={20} weight="duotone" />, needs: "teach" },
  { href: "/admin", label: "Admin", icon: <GearSix size={20} weight="duotone" />, needs: "view_admin" },
];

const itemStyle = "flex h-11 items-center gap-3 rounded-md px-3 font-medium outline-none data-[highlighted]:bg-wall";

export function Header() {
  const { data } = useMe();
  const { logOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const user = data?.user;
  const allowed = (item: (typeof MAIN)[number]) => !item.needs || can(user, item.needs);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper">
      <div className="container-page flex h-17 items-center gap-2">
        <Logo className="mr-4" />
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {MAIN.filter(allowed).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname.startsWith(item.href) ? "page" : undefined}
              className={cn("rounded-md px-3 py-2 font-medium hover:bg-wall", pathname.startsWith(item.href) && "bg-wall")}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {user && can(user, "learn") && (
            <Link href="/wallet" aria-label={`Wallet, ${data.balance} coins`} className="rounded-md px-3 py-2 hover:bg-marigold-pale">
              <Coins amount={data.balance} size={22} />
            </Link>
          )}
          {data && !user && (
            <>
              <ButtonLink href="/login" variant="ghost" className="max-sm:hidden">
                Log in
              </ButtonLink>
              <ButtonLink href="/signup" className="h-10 px-4">
                Sign up
              </ButtonLink>
            </>
          )}
          <Menu.Root>
            <Menu.Trigger className={cn("grid size-10 place-items-center rounded-md hover:bg-wall", !user && "md:hidden")} aria-label="Menu">
              {user ? (
                <span className="grid size-9 place-items-center rounded-full bg-ink font-semibold text-chalk">{user.name[0]}</span>
              ) : (
                <List size={24} weight="bold" />
              )}
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Content align="end" sideOffset={10} className="z-50 w-64 rounded-lg border border-line bg-paper p-2 shadow-lift">
                {user && (
                  <div className="px-3 pb-2 pt-1 leading-snug">
                    <p className="font-semibold">{user.name}</p>
                    <p className="truncate text-[15px] text-muted">{user.email}</p>
                  </div>
                )}
                {MAIN.filter(allowed).map((item) => (
                  <Menu.Item key={item.href} asChild>
                    <Link href={item.href} className={cn(itemStyle, "md:hidden")}>
                      {item.icon} {item.label}
                    </Link>
                  </Menu.Item>
                ))}
                {!user && (
                  <Menu.Item asChild>
                    <Link href="/login" className={itemStyle}>
                      <UserCircle size={20} weight="duotone" /> Log in
                    </Link>
                  </Menu.Item>
                )}
                {PERSONAL.filter(allowed).map((item) => (
                  <Menu.Item key={item.href} asChild>
                    <Link href={item.href} className={itemStyle}>
                      {item.icon} {item.label}
                    </Link>
                  </Menu.Item>
                ))}
                {user && (
                  <Menu.Item
                    className={cn(itemStyle, "cursor-pointer")}
                    onSelect={async () => {
                      await logOut();
                      router.push("/");
                    }}
                  >
                    <SignOut size={20} weight="duotone" /> Log out
                  </Menu.Item>
                )}
              </Menu.Content>
            </Menu.Portal>
          </Menu.Root>
        </div>
      </div>
    </header>
  );
}
