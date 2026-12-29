import type { Metadata } from "next";
import { Gate } from "@/components/layout/gate";
import { Certificates } from "@/features/admin/certificates";

export const metadata: Metadata = { title: "Certificates" };

export default function CertificatesPage() {
  return (
    <Gate needs="support_learners">
      <Certificates />
    </Gate>
  );
}
