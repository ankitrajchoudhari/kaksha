import type { Metadata } from "next";
import { Page } from "@/components/layout/page";
import { LegalText } from "@/features/legal/legal-text";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <Page narrow title="Terms">
      <LegalText page="terms" />
    </Page>
  );
}
