import type { Metadata } from "next";
import { Gate } from "@/components/layout/gate";
import { AuditLog } from "@/features/admin/system";

export const metadata: Metadata = { title: "Audit log" };

export default function AuditLogPage() {
  return (
    <Gate needs="view_admin">
      <AuditLog />
    </Gate>
  );
}
