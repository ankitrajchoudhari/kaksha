import type { Metadata } from "next";
import { Page } from "@/components/layout/page";
import { VerifyForm } from "@/features/certificates/verify-form";

export const metadata: Metadata = { title: "Check a certificate", description: "Type a certificate's code to see who earned it and whether it is still valid. No account needed.", alternates: { canonical: "/verify" } };

export default function VerifyPage() {
  return (
    <Page narrow title="Check a certificate" intro="The ID is printed at the bottom of the certificate. Scanning its QR code brings you to the same answer.">
      <VerifyForm />
    </Page>
  );
}
