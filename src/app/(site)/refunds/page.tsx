import type { Metadata } from "next";
import { Page } from "@/components/layout/page";
import { LegalText } from "@/features/legal/legal-text";

export const metadata: Metadata = { title: "Refunds" };

export default function RefundsPage() {
  return (
    <Page narrow title="Refunds">
      <LegalText page="refunds" />
    </Page>
  );
}
