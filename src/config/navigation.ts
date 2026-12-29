import type { Icon } from "@phosphor-icons/react";
import {
  Bank, BookOpenText, CalendarDots, Certificate, ChalkboardTeacher, ChartBar, ClipboardText, Coins, EnvelopeSimple, Gift,
  Handshake, Heartbeat, House, ListChecks, Megaphone, PlugsConnected, SealCheck, SignIn, SlidersHorizontal, SquaresFour, Star, Tag, UserCircle, UserPlus, UsersThree, Wallet,
} from "@phosphor-icons/react";
import { SUB_BRAND } from "./brand";
import { can, type Capability } from "@/domain/permissions";
import type { User } from "@/domain/types";

export interface NavItem {
  href: string;
  label: string;
  /** Shorter label for tight spaces such as the phone tab bar. */
  short?: string;
  icon: Icon;
  /** Leave out for pages anyone can open. */
  needs?: Capability;
  /** Only shown to people who are not logged in. */
  guestOnly?: boolean;
}

/** Keeps the items this person may see. */
export const visibleTo = (user: User | null | undefined, items: NavItem[]) =>
  items.filter((item) => (item.guestOnly ? !user : !item.needs || can(user, item.needs)));

/**
 * The links to draw before we know who is signed in. Each one says who it is for, and CSS shows
 * it only when the session hint matches. Once the session is known, use visibleTo instead.
 */
export const marksWhileLoading = (items: NavItem[]) =>
  items.map((item) => ({ item, show: item.guestOnly ? ("guest" as const) : item.needs ? ("member" as const) : undefined }));

/** True when `pathname` is inside the section `href` leads to. "/" only matches itself. */
export const isInSection = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

/** The header links on tablet and desktop. */
export const MAIN_NAV: NavItem[] = [
  { href: "/dashboard", label: "My classes", short: "Classes", icon: SquaresFour, needs: "learn" },
  { href: "/courses", label: "Workshops", icon: BookOpenText },
  { href: "/verify", label: "Check a certificate", short: "Verify", icon: SealCheck },
];

/** The account menu, behind the avatar. */
export const ACCOUNT_NAV: NavItem[] = [
  { href: "/dashboard", label: "My classes", icon: SquaresFour, needs: "learn" },
  { href: "/certificates", label: "My certificates", icon: Certificate, needs: "learn" },
  { href: "/wallet", label: "Wallet", icon: Wallet, needs: "learn" },
  { href: "/refer", label: "Refer a friend", icon: UserPlus, needs: "learn" },
  { href: "/profile", label: "Profile", icon: UserCircle, needs: "learn" },
  { href: "/teach", label: "Teaching", icon: ChalkboardTeacher, needs: "teach" },
];

/** The bar at the bottom of phone screens: the places people go most, in thumb reach. */
export const TAB_BAR: NavItem[] = [
  { href: "/", label: "Home", icon: House },
  { href: "/courses", label: "Workshops", icon: BookOpenText },
  { href: "/dashboard", label: "My classes", short: "Classes", icon: SquaresFour, needs: "learn" },
  { href: "/wallet", label: "Wallet", icon: Wallet, needs: "learn" },
  { href: "/verify", label: "Check a certificate", short: "Verify", icon: SealCheck, guestOnly: true },
  { href: "/login", label: "Log in", icon: SignIn, guestOnly: true },
];

export const FOOTER_NAV: { heading: string; items: { href: string; label: string }[] }[] = [
  {
    heading: "Learn",
    items: [
      { href: "/courses", label: "All workshops" },
      { href: "/subscribe", label: "Subscribe" },
      { href: "/dashboard", label: "My classes" },
      { href: "/certificates", label: "My certificates" },
      { href: "/refer", label: "Refer a friend" },
    ],
  },
  {
    heading: SUB_BRAND,
    items: [
      { href: "/#coins", label: "How coins work" },
      { href: "/verify", label: "Check a certificate" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    heading: "Policies",
    items: [
      { href: "/terms", label: "Terms" },
      { href: "/privacy", label: "Privacy" },
      { href: "/refunds", label: "Refunds" },
    ],
  },
];

export const ADMIN_NAV: { heading: string; items: NavItem[] }[] = [
  {
    heading: "Today",
    items: [
      { href: "/admin", label: "Overview", icon: House, needs: "view_admin" },
      { href: "/admin/approvals", label: "Approvals", icon: ClipboardText, needs: "review_courses" },
      { href: "/admin/health", label: "System health", icon: Heartbeat, needs: "view_admin" },
    ],
  },
  {
    heading: "Teaching",
    items: [
      { href: "/admin/courses", label: "Workshops", icon: BookOpenText, needs: "view_admin" },
      { href: "/admin/sessions", label: "Classes and recordings", icon: CalendarDots, needs: "view_admin" },
      { href: "/admin/certificates", label: "Certificates", icon: Certificate, needs: "support_learners" },
      { href: "/admin/budgets", label: "Budgets", icon: Coins, needs: "manage_money" },
    ],
  },
  {
    heading: "People",
    items: [
      { href: "/admin/users", label: "Users", icon: UsersThree, needs: "support_learners" },
      { href: "/admin/partners", label: "Partner links", icon: Handshake, needs: "manage_partners" },
      { href: "/admin/free-places", label: "Free places", icon: Gift, needs: "manage_partners" },
    ],
  },
  {
    heading: "Marketing",
    items: [
      { href: "/admin/promotions", label: "Banners and promotions", icon: Megaphone, needs: "manage_promotions" },
      { href: "/admin/coupons", label: "Coupons", icon: Tag, needs: "manage_promotions" },
      { href: "/admin/referrals", label: "Referrals", icon: UserPlus, needs: "manage_promotions" },
      { href: "/admin/feedback", label: "Feedback", icon: Star, needs: "manage_promotions" },
    ],
  },
  {
    heading: "Money",
    items: [
      { href: "/admin/wallets", label: "Wallet ledger", icon: Wallet, needs: "manage_money" },
      { href: "/admin/payments", label: "Payments and invoices", icon: Bank, needs: "manage_money" },
      { href: "/admin/reports", label: "Reports", icon: ChartBar, needs: "view_admin" },
    ],
  },
  {
    heading: "System",
    items: [
      { href: "/admin/emails", label: "Emails", icon: EnvelopeSimple, needs: "support_learners" },
      { href: "/admin/integrations", label: "Integrations", icon: PlugsConnected, needs: "manage_settings" },
      { href: "/admin/settings", label: "Settings", icon: SlidersHorizontal, needs: "manage_settings" },
      { href: "/admin/audit", label: "Audit log", icon: ListChecks, needs: "view_admin" },
    ],
  },
];

/**
 * Whether the admin pages get their sidebar. While we don't know who is signed in, keep its
 * place, since staff are nearly everyone who opens /admin. Someone with no admin links gets
 * none, so the "no access" card sits in the middle of the page.
 */
export const showAdminSidebar = (sessionKnown: boolean, linkCount: number) => !sessionKnown || linkCount > 0;
