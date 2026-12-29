import type { Metadata } from "next";
import { Gate } from "@/components/layout/gate";
import { Ledger } from "@/features/admin/money";

export const metadata: Metadata = { title: "Wallet ledger" };

export default function LedgerPage() {
  return (
    <Gate needs="manage_money">
      <Ledger />
    </Gate>
  );
}
