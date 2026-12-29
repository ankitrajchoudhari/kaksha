import { Document, Image, Page, pdf, StyleSheet, Text, View } from "@react-pdf/renderer";
import QRCode from "qrcode";
import { BRAND, SUB_BRAND } from "@/config/brand";
import { formatDate, formatDateRange } from "@/lib/format";
import type { CertificateView } from "@/services/certificates";

const MUTED = BRAND.muted;

const styles = StyleSheet.create({
  page: { padding: 26, fontFamily: "Helvetica", color: BRAND.ink },
  frame: { flex: 1, borderWidth: 9, borderColor: BRAND.brand, padding: 38 },
  organisation: { fontSize: 19, fontFamily: "Helvetica-Bold" },
  small: { fontSize: 14, color: MUTED },
  name: { fontSize: 42, fontFamily: "Helvetica-Bold", marginTop: 6, marginBottom: 12 },
  course: { fontSize: 25, fontFamily: "Helvetica-Bold", marginTop: 6, marginBottom: 10, maxWidth: 560 },
  footer: { marginTop: "auto", flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  facts: { flexDirection: "row", gap: 30 },
  label: { fontSize: 11, color: MUTED, marginBottom: 3 },
  value: { fontSize: 13, fontFamily: "Helvetica-Bold" },
  qr: { width: 84, height: 84 },
});

function CertificateDocument({ certificate, qr }: { certificate: CertificateView; qr: string }) {
  const facts = [
    ["CPE credits", String(certificate.cpeCredits)],
    ["Hours", String(certificate.totalHours)],
    ["Issued", formatDate(certificate.issuedAt)],
    ["Certificate ID", certificate.publicCode],
  ];
  return (
    <Document title={`${certificate.courseTitle}, ${certificate.namePrinted}`} author={certificate.organisation}>
      <Page size="A4" orientation="landscape" style={styles.page}>
        <View style={styles.frame}>
          <Text style={styles.organisation}>{certificate.organisation}</Text>
          <Text style={[styles.small, { marginTop: 3 }]}>{SUB_BRAND}</Text>
          <Text style={[styles.small, { marginTop: 26 }]}>This certifies that</Text>
          <Text style={styles.name}>{certificate.namePrinted}</Text>
          <Text style={styles.small}>took part in</Text>
          <Text style={styles.course}>{certificate.courseTitle}</Text>
          <Text style={styles.small}>
            Taught by {certificate.instructors.join(" and ")}, {formatDateRange(certificate.startsAt, certificate.endsAt)}
          </Text>
          <View style={styles.footer}>
            <View style={styles.facts}>
              {facts.map(([label, value]) => (
                <View key={label}>
                  <Text style={styles.label}>{label}</Text>
                  <Text style={styles.value}>{value}</Text>
                </View>
              ))}
            </View>
            {/* eslint-disable-next-line jsx-a11y/alt-text -- PDF image, not HTML */}
            <Image src={qr} style={styles.qr} />
          </View>
        </View>
      </Page>
    </Document>
  );
}

export async function renderCertificate(certificate: CertificateView): Promise<Blob> {
  const qr = await QRCode.toDataURL(certificate.verifyUrl, { margin: 0, width: 420 });
  return pdf(<CertificateDocument certificate={certificate} qr={qr} />).toBlob();
}
