"use client";

import { LinkedinLogo } from "@phosphor-icons/react";
import { DownloadButton } from "@/components/ui/download-button";
import { linkedInAddUrl } from "@/domain/certificates";
import { ShareButtons } from "@/features/courses/share-buttons";
import type { CertificateView } from "@/services/certificates";

export const CertificateActions = ({ certificate }: { certificate: CertificateView }) => (
  <div className="flex flex-wrap items-center gap-2">
    <DownloadButton
      variant="primary"
      filename={`${certificate.publicCode}.pdf`}
      create={async () => (await import("./certificate-pdf")).renderCertificate(certificate)}
    >
      Download PDF
    </DownloadButton>
    <a
      href={linkedInAddUrl(certificate)}
      target="_blank"
      rel="noreferrer"
      className="inline-flex h-11 items-center gap-2 rounded-md border border-ink/25 px-4 font-semibold hover:border-ink/60"
    >
      <LinkedinLogo size={20} /> Add to LinkedIn
    </a>
    <ShareButtons path={`/verify/${certificate.publicCode}`} text={`My certificate: ${certificate.courseTitle}`} />
  </div>
);
