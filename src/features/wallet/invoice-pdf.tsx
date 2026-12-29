import { Document, Page, pdf, StyleSheet, Text, View } from "@react-pdf/renderer";
import { BRAND, SUB_BRAND } from "@/config/brand";
import { formatDate, formatNumber } from "@/lib/format";
import type { InvoiceView } from "@/services/wallet";

export interface Organisation {
  name: string;
  address: string;
  contact: string;
}

const styles = StyleSheet.create({
  page: { padding: 52, fontFamily: "Helvetica", fontSize: 11, color: BRAND.ink, lineHeight: 1.5 },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 24 },
  bold: { fontFamily: "Helvetica-Bold" },
  title: { fontSize: 26, fontFamily: "Helvetica-Bold", lineHeight: 1.2 },
  muted: { color: BRAND.muted },
  line: { borderBottomWidth: 1, borderColor: BRAND.line, paddingVertical: 10 },
  head: { borderBottomWidth: 1.5, borderColor: BRAND.ink, paddingVertical: 6 },
});

/** Helvetica has no rupee sign, so the PDF writes Rs. */
const rupees = (amount: number) => `Rs ${formatNumber(amount)}`;

function InvoiceDocument({ invoice, organisation }: { invoice: InvoiceView; organisation: Organisation }) {
  return (
    <Document title={invoice.number} author={organisation.name}>
      <Page size="A4" style={styles.page}>
        <View style={styles.row}>
          <View style={{ maxWidth: 260 }}>
            <Text style={[styles.bold, { fontSize: 15 }]}>{organisation.name}</Text>
            <Text style={styles.muted}>{SUB_BRAND}</Text>
            <Text style={styles.muted}>{organisation.address}</Text>
            <Text style={styles.muted}>{organisation.contact}</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={styles.title}>Invoice</Text>
            <Text style={styles.bold}>{invoice.number}</Text>
            <Text>{formatDate(invoice.issuedAt)}</Text>
          </View>
        </View>
        <View style={{ marginTop: 36, marginBottom: 32 }}>
          <Text style={styles.muted}>Billed to</Text>
          <Text style={styles.bold}>{invoice.customer.name}</Text>
          <Text>{invoice.customer.email}</Text>
        </View>
        <View style={[styles.row, styles.head]}>
          <Text style={styles.bold}>Item</Text>
          <Text style={styles.bold}>Amount</Text>
        </View>
        <View style={[styles.row, styles.line]}>
          <Text>{formatNumber(invoice.coins)} coins recharge</Text>
          <Text>{rupees(invoice.amountInr)}</Text>
        </View>
        <View style={[styles.row, { paddingVertical: 12 }]}>
          <Text style={styles.bold}>Total paid</Text>
          <Text style={[styles.bold, { fontSize: 14 }]}>{rupees(invoice.amountInr)}</Text>
        </View>
        <Text style={[styles.muted, { marginTop: 24 }]}>
          Paid by {invoice.method}. Payment ID {invoice.gatewayPaymentId}.
        </Text>
      </Page>
    </Document>
  );
}

export const renderInvoice = (invoice: InvoiceView, organisation: Organisation): Promise<Blob> =>
  pdf(<InvoiceDocument invoice={invoice} organisation={organisation} />).toBlob();
