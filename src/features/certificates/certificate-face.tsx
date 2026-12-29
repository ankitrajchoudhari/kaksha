"use client";

import Image from "next/image";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { BRAND } from "@/config/brand";
import { cn } from "@/lib/cn";
import type { CertificateView } from "@/services/certificates";
import { CERTIFICATE_BLANK, certificateWords, nameSize, PLACE, SIGNERS } from "./certificate-layout";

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
  const words = certificateWords(certificate);
  const at = (share: number) => `${share * 100}cqw`;
  return (
    <div className={cn("@container", className)}>
      <div className="relative aspect-[1.4142] overflow-hidden bg-paper text-center text-[#111827] shadow-lift">
        <Image src={CERTIFICATE_BLANK} alt="DeepTrustxAI certificate of completion, presented to" fill sizes="(min-width:1024px) 900px, 100vw" className="select-none" draggable={false} />
        <p className="absolute inset-x-0 font-bold leading-none text-[#17375e]" style={{ top: at(PLACE.name.top), fontSize: at(nameSize(certificate.namePrinted)) }}>
          {certificate.namePrinted}
        </p>
        <p className="absolute text-balance" style={{ top: at(PLACE.body.top), left: at(PLACE.body.side), right: at(PLACE.body.side), fontSize: at(PLACE.body.size), lineHeight: PLACE.body.line }}>
          {words.before}
          <strong>{words.title}</strong>
          {words.after}
        </p>
        <p className="absolute inset-x-0 leading-none" style={{ top: at(PLACE.facts.top), fontSize: at(PLACE.facts.size) }}>
          {words.facts}
        </p>
        {SIGNERS.map((name, side) => (
          <p
            key={name}
            className="absolute font-serif italic leading-none"
            style={{ top: at(PLACE.signer.top), left: at(side ? PLACE.signer.right : PLACE.signer.left), width: at(side ? PLACE.signer.rightWidth : PLACE.signer.width), fontSize: at(PLACE.signer.size) }}
          >
            {name}
          </p>
        ))}
        <div
          className="absolute bg-paper p-[0.6cqw]"
          style={{ top: at(PLACE.qr.top), left: at(0.5 - PLACE.qr.size / 2), width: at(PLACE.qr.size), height: at(PLACE.qr.size) }}
          role="img"
          aria-label="QR code that opens the verification page"
          dangerouslySetInnerHTML={{ __html: qr }}
        />
        <p className="tabular absolute italic leading-none text-[#17375e]" style={{ bottom: at(PLACE.number.bottom), right: at(PLACE.number.right), fontSize: at(PLACE.number.size) }}>
          {words.number}
        </p>
        {certificate.status === "revoked" && (
          <p className="absolute inset-0 grid place-items-center bg-paper/60">
            <span className="-rotate-12 border-[0.8cqw] border-ribbon px-[3cqw] text-[9cqw] font-bold text-ribbon">Revoked</span>
          </p>
        )}
      </div>
    </div>
  );
}
