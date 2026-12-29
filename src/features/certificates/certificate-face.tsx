"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { BRAND, SUB_BRAND } from "@/config/brand";
import { cn } from "@/lib/cn";
import { formatDate, formatDateRange } from "@/lib/format";
import type { CertificateView } from "@/services/certificates";

function useQr(text: string) {
  const [svg, setSvg] = useState("");
  useEffect(() => {
    let current = true;
    QRCode.toString(text, { type: "svg", margin: 0, color: { dark: BRAND.ink, light: BRAND.paper } }).then((markup) => current && setSvg(markup));
    return () => {
      current = false;
    };
  }, [text]);
  return svg;
}

/** The certificate on screen. Sizes use container units, so it scales like a sheet of paper. */
export function CertificateFace({ certificate, className }: { certificate: CertificateView; className?: string }) {
  const qr = useQr(certificate.verifyUrl);
  const revoked = certificate.status === "revoked";
  return (
    <div className={cn("@container", className)}>
      <div className="relative flex aspect-[1.414] flex-col border-[1.2cqw] border-brand bg-paper p-[5cqw] shadow-lift">
        <p className="text-[2.6cqw] font-bold leading-none">{certificate.organisation}</p>
        <p className="mt-[0.7cqw] text-[1.9cqw] leading-none text-muted">{SUB_BRAND}</p>
        <p className="mt-[3.4cqw] text-[2.2cqw] leading-tight text-muted">This certifies that</p>
        <p className="text-[6.4cqw] font-display font-semibold leading-[1.1] tracking-tight">{certificate.namePrinted}</p>
        <p className="mt-[1.4cqw] text-[2.2cqw] leading-tight text-muted">took part in</p>
        <p className="max-w-[80%] text-[3.7cqw] font-semibold leading-[1.15]">{certificate.courseTitle}</p>
        <p className="mt-[1.4cqw] text-[2cqw] leading-snug text-muted">
          Taught by {certificate.instructors.join(" and ")}, {formatDateRange(certificate.startsAt, certificate.endsAt)}
        </p>
        <div className="mt-auto flex items-end justify-between gap-[3cqw]">
          <dl className="flex gap-[4.5cqw] text-[2cqw] leading-snug">
            {[
              ["CPE credits", certificate.cpeCredits],
              ["Hours", certificate.totalHours],
              ["Issued", formatDate(certificate.issuedAt)],
              ["Certificate ID", certificate.publicCode],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-muted">{label}</dt>
                <dd className="tabular whitespace-nowrap font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="size-[11cqw] shrink-0" role="img" aria-label="QR code that opens the verification page" dangerouslySetInnerHTML={{ __html: qr }} />
        </div>
        {revoked && (
          <p className="absolute inset-0 grid place-items-center bg-paper/60">
            <span className="-rotate-12 border-[0.8cqw] border-ribbon px-[3cqw] text-[9cqw] font-bold text-ribbon">Revoked</span>
          </p>
        )}
      </div>
    </div>
  );
}
