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
          <section className="grid items-center gap-8 rounded-lg bg-marigold-pale p-7 sm:grid-cols-[11rem_1fr_auto] sm:p-9">
            <div className="size-40" aria-hidden>
              <Coin3d spins={spins} />
            </div>
            <div aria-live="polite">
              <p className="tabular text-[clamp(4rem,10vw,6.5rem)] font-bold leading-[0.85] [font-stretch:78%]">{formatNumber(balance)}</p>
              <p className="mt-3 text-xl">coins in your wallet</p>
            </div>
            <div className="grid gap-3">
              <Button variant="coin" size="lg" busy={start.isPending} onClick={() => recharge(organisation.name)}>
                Recharge {formatRupees(offer.amountInr)}
              </Button>
              <p className="text-center">Adds {formatNumber(offer.coins)} coins</p>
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
