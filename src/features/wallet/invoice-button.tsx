"use client";

import { DownloadButton } from "@/components/ui/download-button";
import type { InvoiceView } from "@/services/wallet";
import type { Organisation } from "./invoice-pdf";

export const InvoiceButton = ({ invoice, organisation }: { invoice: InvoiceView; organisation: Organisation }) => (
  <DownloadButton
    size="sm"
    variant="ghost"
    filename={`${invoice.number}.pdf`}
    create={async () => (await import("./invoice-pdf")).renderInvoice(invoice, organisation)}
  >
    {invoice.number}
  </DownloadButton>
);
