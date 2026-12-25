import type { Metadata } from "next";
import { Gate } from "@/components/layout/gate";
import { FreePlaces } from "@/features/admin/free-places";

export const metadata: Metadata = { title: "Free places" };

export default function FreePlacesPage() {
  return (
    <Gate needs="manage_partners">
      <FreePlaces />
    </Gate>
  );
}
