import type { Icon } from "@phosphor-icons/react";
import {
  Bank, BookOpenText, CalendarDots, Certificate, ChartBar, ClipboardText, EnvelopeSimple, Gift, Handshake,
  House, ListChecks, PlugsConnected, SlidersHorizontal, UsersThree, Wallet,
} from "@phosphor-icons/react";
import type { Capability } from "@/domain/permissions";

export interface NavItem {
  href: string;
  label: string;
  icon: Icon;
  needs: Capability;
}

export const ADMIN_NAV: { heading: string; items: NavItem[] }[] = [
  {
    heading: "Today",
    items: [
      { href: "/admin", label: "Overview", icon: House, needs: "view_admin" },
      { href: "/admin/approvals", label: "Approvals", icon: ClipboardText, needs: "review_courses" },
    ],
  },
  {
    heading: "Teaching",
    items: [
      { href: "/admin/courses", label: "Courses", icon: BookOpenText, needs: "view_admin" },
      { href: "/admin/sessions", label: "Classes and recordings", icon: CalendarDots, needs: "view_admin" },
      { href: "/admin/certificates", label: "Certificates", icon: Certificate, needs: "support_learners" },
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
