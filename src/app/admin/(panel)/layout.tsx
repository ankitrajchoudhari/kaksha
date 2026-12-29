import type { ReactNode } from "react";
import { Gate } from "@/components/layout/gate";
import { AdminShell } from "@/features/admin/admin-shell";

export default function AdminPanelLayout({ children }: { children: ReactNode }) {
  return (
    <AdminShell>
      <Gate needs="view_admin">{children}</Gate>
    </AdminShell>
  );
}
