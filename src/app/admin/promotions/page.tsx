import type { Metadata } from "next";
import { Gate } from "@/components/layout/gate";
import { Promotions } from "@/features/admin/promotions";

export const metadata: Metadata = { title: "Promotions" };

export default function PromotionsPage() {
  return (
    <Gate needs="manage_promotions">
      <Promotions />
    </Gate>
  );
}
