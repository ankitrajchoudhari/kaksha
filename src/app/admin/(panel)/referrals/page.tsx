import type { Metadata } from "next";
import { Gate } from "@/components/layout/gate";
import { Referrals } from "@/features/admin/referrals";

export const metadata: Metadata = { title: "Referrals" };

export default function ReferralsPage() {
  return (
    <Gate needs="manage_promotions">
      <Referrals />
    </Gate>
  );
}
