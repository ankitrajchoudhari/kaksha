import type { Metadata } from "next";
import { Gate } from "@/components/layout/gate";
import { SystemHealth } from "@/features/admin/system-health";

export const metadata: Metadata = { title: "System health" };

export default function SystemHealthPage() {
  return (
    <Gate needs="view_admin">
      <SystemHealth />
    </Gate>
  );
}
