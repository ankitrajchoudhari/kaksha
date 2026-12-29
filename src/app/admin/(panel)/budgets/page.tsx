import type { Metadata } from "next";
import { Gate } from "@/components/layout/gate";
import { Budgets } from "@/features/admin/budgets";

export const metadata: Metadata = { title: "Budgets" };

export default function BudgetsPage() {
  return (
    <Gate needs="manage_money">
      <Budgets />
    </Gate>
  );
}
