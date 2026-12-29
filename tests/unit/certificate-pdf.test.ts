import { renderToBuffer } from "@react-pdf/renderer";
import QRCode from "qrcode";
import { expect, it } from "vitest";
import { CertificateDocument } from "@/features/certificates/certificate-pdf";
import type { CertificateView } from "@/services/certificates";

it("prints the design and the words on one page", async () => {
  const certificate = {
    publicCode: "DT-2026-ABC234",
    namePrinted: "Venkata Subrahmanya Lakshmi Narasimhan",
    courseTitle: "Threat modelling for web teams, from first drawing to final report",
    organisation: "DeepTrustxAI",
    startsAt: "2026-11-21T05:30:00.000Z",
    endsAt: "2026-12-13T07:30:00.000Z",
    totalHours: 16,
    cpeCredits: 16,
  } as CertificateView;
  const qr = await QRCode.toDataURL("https://example.com/verify/DT-2026-ABC234", { margin: 0 });
  const blank = "public/images/certificate-blank.jpg";
  const file = await renderToBuffer(CertificateDocument({ certificate, blank, qr }));
  expect(file.toString("latin1").match(/\/Type \/Page\b/g)).toHaveLength(1);
  // The picture is really in the file; without it the page would always fit.
  expect(file.length).toBeGreaterThan(100_000);
}, 30_000);
