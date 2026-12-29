"use client";

import { useMemo, useState } from "react";
import { Coins } from "@/components/art/coin";
import { DataTable } from "@/components/ui/data-table";
import { TextField } from "@/components/ui/field";
import { Load } from "@/components/ui/states";
import { CourseStatusTag, Tag } from "@/components/ui/tag";
import { type Tone } from "@/config/catalog";
import { useData } from "@/data/hooks";
import { istDate } from "@/domain/time";
import type { Payment } from "@/domain/types";
import { InvoiceButton } from "@/features/wallet/invoice-button";
import { formatDateTime, formatNumber, formatRupees } from "@/lib/format";
import { AdminTitle } from "./admin-shell";

export function Ledger() {
  const query = useData("admin.ledger", undefined);
  return (
    <>
      <AdminTitle intro="Every coin that moved. Rows are only ever added. To change a balance, adjust it from Users.">Wallet ledger</AdminTitle>
      <Load query={query}>
        {(rows) => (
          <DataTable
            caption="Wallet ledger"
            rows={rows}
            rowKey={(row) => row.id}
            empty="No coins have moved yet."
            exportAs="wallet-ledger"
            columns={[
              { header: "When", value: (row) => row.createdAt, cell: (row) => <span className="whitespace-nowrap">{formatDateTime(row.createdAt)}</span> },
              { header: "Person", value: (row) => row.person, cell: (row) => <span className="font-semibold">{row.person}</span> },
              { header: "Type", value: (row) => row.type, cell: (row) => <span className="capitalize">{row.type}</span> },
              { header: "For", value: (row) => row.note, cell: (row) => row.note },
              { header: "Coins", numeric: true, value: (row) => row.coins, cell: (row) => <Coins amount={row.coins} signed size={16} /> },
              { header: "Balance", numeric: true, value: (row) => row.balanceAfter, cell: (row) => formatNumber(row.balanceAfter) },
            ]}
          />
        )}
      </Load>
    </>
  );
}

const PAYMENT_STATUS: Record<Payment["status"], { label: string; tone: Tone }> = {
  created: { label: "Not finished", tone: "neutral" },
  captured: { label: "Paid", tone: "good" },
  failed: { label: "Failed", tone: "bad" },
};

export function Payments() {
  const query = useData("admin.payments", undefined);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const rows = useMemo(
    () =>
      (query.data?.payments ?? []).filter((payment) => {
        const day = istDate(payment.createdAt);
        return (!from || day >= from) && (!to || day <= to);
      }),
    [query.data, from, to],
  );
  return (
    <>
      <AdminTitle intro="Each paid recharge has one invoice. Money refunds are made in the Razorpay dashboard.">Payments and invoices</AdminTitle>
      <div className="mb-6 flex flex-wrap gap-4">
        <TextField label="From" type="date" value={from} max={to || undefined} onChange={(event) => setFrom(event.target.value)} />
        <TextField label="To" type="date" value={to} min={from || undefined} onChange={(event) => setTo(event.target.value)} />
      </div>
      <Load query={query}>
        {({ organisation }) => (
          <DataTable
            caption="Payments"
            rows={rows}
            rowKey={(row) => row.id}
            empty="No payments in these dates."
            exportAs="payments"
            columns={[
              { header: "When", value: (row) => row.createdAt, cell: (row) => <span className="whitespace-nowrap">{formatDateTime(row.createdAt)}</span> },
              { header: "Person", value: (row) => row.person, cell: (row) => <span className="font-semibold">{row.person}</span> },
              { header: "Amount", numeric: true, value: (row) => row.amountInr, cell: (row) => formatRupees(row.amountInr) },
              { header: "Paid by", value: (row) => row.method, cell: (row) => row.method },
              { header: "Status", value: (row) => PAYMENT_STATUS[row.status].label, cell: (row) => <Tag tone={PAYMENT_STATUS[row.status].tone}>{PAYMENT_STATUS[row.status].label}</Tag> },
              { header: "Payment ID", value: (row) => row.gatewayPaymentId ?? "", cell: (row) => row.gatewayPaymentId },
              { header: "Invoice", value: (row) => row.invoice?.number ?? "", cell: (row) => row.invoice && <InvoiceButton invoice={row.invoice} organisation={organisation} /> },
            ]}
          />
        )}
      </Load>
    </>
  );
}

export function Reports() {
  const query = useData("admin.report", undefined);
  return (
    <>
      <AdminTitle intro="Enrolments split by how people got in, with coins, attendance and certificates.">Reports</AdminTitle>
      <Load query={query}>
        {(rows) => (
          <DataTable
            caption="Report by workshop"
            rows={rows}
            rowKey={(row) => row.id}
            empty="Reports start with your first published workshop."
            exportAs="course-report"
            columns={[
              { header: "Workshop", value: (row) => row.title, cell: (row) => <span className="font-semibold">{row.title}</span> },
              { header: "Status", value: (row) => row.status, cell: (row) => <CourseStatusTag status={row.status} /> },
              { header: "Paid", numeric: true, value: (row) => row.paid, cell: (row) => row.paid },
              { header: "Partner", numeric: true, value: (row) => row.partner, cell: (row) => row.partner },
              { header: "Free", numeric: true, value: (row) => row.complimentary, cell: (row) => row.complimentary },
              { header: "Coins", numeric: true, value: (row) => row.coins, cell: (row) => <Coins amount={row.coins} size={16} /> },
              { header: "Attendance", numeric: true, value: (row) => row.attendancePercent ?? "", cell: (row) => (row.attendancePercent === null ? "No classes yet" : `${row.attendancePercent}%`) },
              { header: "Certificates", numeric: true, value: (row) => row.certificates, cell: (row) => row.certificates },
            ]}
          />
        )}
      </Load>
    </>
  );
}
