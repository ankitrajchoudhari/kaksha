import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Gate } from "@/components/layout/gate";
import { AdminShell } from "@/features/admin/admin-shell";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | DeepTrustxAI admin" }, robots: { index: false } };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AdminShell>
      <Gate needs="view_admin">{children}</Gate>
    </AdminShell>
  );
}
