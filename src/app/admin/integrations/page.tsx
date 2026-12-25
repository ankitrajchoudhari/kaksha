import type { Metadata } from "next";
import { Gate } from "@/components/layout/gate";
import { Integrations } from "@/features/admin/system";

export const metadata: Metadata = { title: "Integrations" };

export default function IntegrationsPage() {
  return (
    <Gate needs="manage_settings">
      <Integrations />
    </Gate>
  );
}
