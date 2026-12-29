import type { Metadata } from "next";
import { Gate } from "@/components/layout/gate";
import { Coupons } from "@/features/admin/coupons";

export const metadata: Metadata = { title: "Coupons" };

export default function CouponsPage() {
  return (
    <Gate needs="manage_promotions">
      <Coupons />
    </Gate>
  );
}
