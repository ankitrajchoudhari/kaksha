import type { Metadata } from "next";
import { Page } from "@/components/layout/page";
import { LegalText } from "@/features/legal/legal-text";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <Page narrow title="Privacy">
      <LegalText page="privacy" />
    </Page>
  );
}
