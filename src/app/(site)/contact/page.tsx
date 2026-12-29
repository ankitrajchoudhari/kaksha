import type { Metadata } from "next";
import { Page } from "@/components/layout/page";
import { LegalText } from "@/features/legal/legal-text";

export const metadata: Metadata = { title: "Contact", description: "How to reach DeepTrustxAI Kaksha about workshops, payments and certificates.", alternates: { canonical: "/contact" } };

export default function ContactPage() {
  return (
    <Page narrow title="Contact">
      <LegalText page="contact" />
    </Page>
  );
}
