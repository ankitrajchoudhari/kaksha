import type { Metadata } from "next";
import { Gate } from "@/components/layout/gate";
import { Overview } from "@/features/admin/overview";

export const metadata: Metadata = { title: "Overview" };

export default function OverviewPage() {
  return (
    <Gate needs="view_admin">
      <Overview />
    </Gate>
  );
}
