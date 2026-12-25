import type { Metadata } from "next";
import { Page } from "@/components/layout/page";
import { LegalText } from "@/features/legal/legal-text";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <Page narrow title="Contact">
      <LegalText page="contact" />
    </Page>
  );
}
