import type { Metadata } from "next";
import { Gate } from "@/components/layout/gate";
import { Payments } from "@/features/admin/money";

export const metadata: Metadata = { title: "Payments" };

export default function PaymentsPage() {
  return (
    <Gate needs="manage_money">
      <Payments />
    </Gate>
  );
}
