"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Coins } from "@/components/art/coin";
import { SectionTitle } from "@/components/layout/page";
import { Coin3d } from "@/components/three/lazy";
import { Button, ButtonLink } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Dialog } from "@/components/ui/dialog";
import { Field, Select } from "@/components/ui/field";
import { Load } from "@/components/ui/states";
import { env } from "@/config/env";
import { useCommand, useData } from "@/data/hooks";
import type { WalletTransactionType } from "@/domain/types";
import { safeNext } from "@/features/auth/next-path";
import { formatDate, formatNumber, formatRupees } from "@/lib/format";
import { InvoiceButton } from "./invoice-button";
import { demoEvent, payWithRazorpay } from "./payment-gateway";

const TYPE_LABEL: Record<WalletTransactionType, string> = {
  recharge: "Recharge",
  purchase: "Course",
  refund: "Refund",
  adjustment: "Adjustment",
};
const METHODS = ["UPI", "Card", "Net banking", "Wallet"];

export function WalletView() {
  const wallet = useData("wallet.summary", undefined);
  const next = safeNext(useSearchParams().get("next"));
  const [spins, setSpins] = useState(0);
  const [demoOrder, setDemoOrder] = useState<string | null>(null);
  const [method, setMethod] = useState(METHODS[0]!);

  const start = useCommand("wallet.startRecharge");
  const settle = useCommand("wallet.settle", {
    onDone: ({ credited }) => {
      setDemoOrder(null);
      if (!credited) return void toast.error("The payment didn't go through. No coins were added.");
      setSpins((count) => count + 1);
      toast.success("Coins added to your wallet");
    },
  });

  async function recharge(organisation: string) {
    const order = await start.mutateAsync(undefined);
    if (env.dataSource === "demo") return setDemoOrder(order.orderId);
    try {
      const outcome = await payWithRazorpay({ ...order, organisation });
      if (outcome === "paid") {
        setSpins((count) => count + 1);
        toast.success("Payment received. Your coins will appear in a moment.");
        setTimeout(() => void wallet.refetch(), 3000);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The payment didn't start. Try again.");
    }
  }

  return (
    <Load query={wallet}>
      {({ balance, recharge: offer, transactions, invoices, organisation }) => (
        <>
          <section className="relative grid items-center gap-6 overflow-hidden rounded-2xl border border-marigold/40 bg-linear-to-br from-marigold-pale via-[#fff8e6] to-marigold-pale p-6 shadow-card max-sm:justify-items-center max-sm:text-center sm:grid-cols-[9rem_1fr] sm:p-8 lg:grid-cols-[11rem_1fr_auto] lg:gap-8 lg:p-10">
            <div aria-hidden className="absolute -right-20 -top-20 size-72 rounded-full bg-marigold/25 blur-3xl" />
            <div className="relative size-32 lg:size-40" aria-hidden>
              <Coin3d spins={spins} />
            </div>
            <div aria-live="polite" className="relative">
              <p className="eyebrow text-marigold-deep">Your balance</p>
              <p className="tabular mt-2 font-display text-[clamp(3.25rem,8vw,5.5rem)] font-bold leading-[0.9] tracking-tight">{formatNumber(balance)}</p>
              <p className="mt-2 text-muted md:text-lg">coins in your wallet</p>
            </div>
            <div className="relative grid w-full gap-3 sm:col-span-2 sm:max-w-xs lg:col-span-1 lg:w-auto">
              <Button variant="coin" size="lg" busy={start.isPending} onClick={() => recharge(organisation.name)}>
                Recharge {formatRupees(offer.amountInr)}
              </Button>
              <p className="text-center text-sm text-muted">Adds {formatNumber(offer.coins)} coins</p>
              {next && (
                <ButtonLink href={next} variant="outline">
                  Back to the course
                </ButtonLink>
              )}
            </div>
          </section>

          <section className="mt-14">
            <SectionTitle>History</SectionTitle>
            <DataTable
              caption="Wallet history"
              rows={transactions}
              rowKey={(row) => row.id}
              empty="Nothing yet. Your first recharge will show here."
              columns={[
                { header: "Date", cell: (row) => <span className="whitespace-nowrap">{formatDate(row.createdAt)}</span> },
                { header: "Type", cell: (row) => TYPE_LABEL[row.type] },
                { header: "For", cell: (row) => row.note },
                { header: "Coins", numeric: true, cell: (row) => <Coins amount={row.coins} signed size={16} /> },
                { header: "Balance", numeric: true, cell: (row) => formatNumber(row.balanceAfter) },
                {
                  header: "Invoice",
                  cell: (row) => {
                    const invoice = invoices.find((item) => item.paymentId === row.referenceId);
                    return invoice ? <InvoiceButton invoice={invoice} organisation={organisation} /> : null;
                  },
                },
              ]}
            />
          </section>

          <Dialog
            open={demoOrder !== null}
            onOpenChange={(open) => !open && setDemoOrder(null)}
            title={`Pay ${formatRupees(offer.amountInr)}`}
            description="This is a pretend payment. No money moves, and you don't need to enter any details."
          >
            <div className="grid gap-5">
              <Field label="Pretend to pay with">
                {(field) => (
                  <Select {...field} value={method} onChange={(event) => setMethod(event.target.value)}>
                    {METHODS.map((name) => (
                      <option key={name}>{name}</option>
                    ))}
                  </Select>
                )}
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Button size="lg" busy={settle.isPending} onClick={() => demoOrder && settle.mutate(demoEvent(demoOrder, method, "captured"))}>
                  Payment works
                </Button>
                <Button size="lg" variant="outline" disabled={settle.isPending} onClick={() => demoOrder && settle.mutate(demoEvent(demoOrder, method, "failed"))}>
                  Payment fails
                </Button>
              </div>
            </div>
          </Dialog>
        </>
      )}
    </Load>
  );
}
