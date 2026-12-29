import type { Metadata } from "next";
import { Gate } from "@/components/layout/gate";
import { Reports } from "@/features/admin/money";

export const metadata: Metadata = { title: "Reports" };

export default function ReportsPage() {
  return (
    <Gate needs="view_admin">
      <Reports />
    </Gate>
  );
}
