import { Document, Image, Page, pdf, StyleSheet, Text, View } from "@react-pdf/renderer";
import QRCode from "qrcode";
import type { CertificateView } from "@/services/certificates";
import { CERTIFICATE_BLANK, certificateWords, nameSize, PLACE, SIGNERS } from "./certificate-layout";

/** A4 on its side, in points. */
const WIDTH = 841.89;
const at = (share: number) => share * WIDTH;
const BLUE = "#17375e";

const styles = StyleSheet.create({
  page: { fontFamily: "Helvetica", color: "#111827" },
  layer: { position: "absolute", textAlign: "center" },
});

/** The picture is `fixed`: it is as tall as the page, and otherwise rounding pushes the words onto a second page. */
export function CertificateDocument({ certificate, blank, qr }: { certificate: CertificateView; blank: string; qr: string }) {
  const words = certificateWords(certificate);
  return (
    <Document title={`${certificate.courseTitle}, ${certificate.namePrinted}`} author={certificate.organisation}>
      <Page size="A4" orientation="landscape" style={styles.page}>
        {/* eslint-disable-next-line jsx-a11y/alt-text -- PDF image, not HTML */}
        <Image fixed src={blank} style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%" }} />
        <Text style={[styles.layer, { top: at(PLACE.name.top), left: 0, right: 0, fontFamily: "Helvetica-Bold", fontSize: at(nameSize(certificate.namePrinted)), lineHeight: 1, color: BLUE }]}>{certificate.namePrinted}</Text>
        <Text style={[styles.layer, { top: at(PLACE.body.top), left: at(PLACE.body.side), right: at(PLACE.body.side), fontSize: at(PLACE.body.size), lineHeight: PLACE.body.line }]}>
          {words.before}
          <Text style={{ fontFamily: "Helvetica-Bold" }}>{words.title}</Text>
          {words.after}
        </Text>
        <Text style={[styles.layer, { top: at(PLACE.facts.top), left: 0, right: 0, fontSize: at(PLACE.facts.size), lineHeight: 1 }]}>{words.facts}</Text>
        {SIGNERS.map((name, side) => (
          <Text
            key={name}
            style={[styles.layer, { top: at(PLACE.signer.top), left: at(side ? PLACE.signer.right : PLACE.signer.left), width: at(side ? PLACE.signer.rightWidth : PLACE.signer.width), fontFamily: "Times-Italic", fontSize: at(PLACE.signer.size), lineHeight: 1 }]}
          >
            {name}
          </Text>
        ))}
        <View style={{ position: "absolute", top: at(PLACE.qr.top), left: at(0.5 - PLACE.qr.size / 2), width: at(PLACE.qr.size), height: at(PLACE.qr.size), padding: 5, backgroundColor: "#ffffff" }}>
          {/* eslint-disable-next-line jsx-a11y/alt-text -- PDF image, not HTML */}
          <Image src={qr} />
        </View>
        <Text style={{ position: "absolute", bottom: at(PLACE.number.bottom), right: at(PLACE.number.right), fontFamily: "Helvetica-Oblique", fontSize: at(PLACE.number.size), lineHeight: 1, color: BLUE }}>{words.number}</Text>
      </Page>
    </Document>
  );
}

export async function renderCertificate(certificate: CertificateView): Promise<Blob> {
  const qr = await QRCode.toDataURL(certificate.verifyUrl, { margin: 0, width: 420 });
  const blank = new URL(CERTIFICATE_BLANK, window.location.origin).href;
  return pdf(<CertificateDocument certificate={certificate} blank={blank} qr={qr} />).toBlob();
}
