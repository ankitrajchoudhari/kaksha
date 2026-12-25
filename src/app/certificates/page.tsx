import type { Metadata } from "next";
import { Suspense } from "react";
import { Gate } from "@/components/layout/gate";
import { Page } from "@/components/layout/page";
import { MyCertificates } from "@/features/certificates/my-certificates";

export const metadata: Metadata = { title: "My certificates" };

export default function CertificatesPage() {
  return (
    <Page title="My certificates">
      <Gate needs="learn">
        <Suspense>
          <MyCertificates />
        </Suspense>
      </Gate>
    </Page>
  );
}
