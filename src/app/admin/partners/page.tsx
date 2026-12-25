import type { Metadata } from "next";
import { Gate } from "@/components/layout/gate";
import { Partners } from "@/features/admin/partners";

export const metadata: Metadata = { title: "Partner links" };

export default function PartnersPage() {
  return (
    <Gate needs="manage_partners">
      <Partners />
    </Gate>
  );
}
