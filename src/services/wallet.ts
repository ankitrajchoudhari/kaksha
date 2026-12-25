import { DomainError } from "@/domain/errors";
import { requireCapability } from "@/domain/permissions";
import type { Id, WalletTransactionType } from "@/domain/types";
import { balanceOf } from "@/domain/wallet";
import { audit, find, nowIso, type Context } from "./context";
import { sendEmail } from "./email";

export const ledgerFor = (ctx: Context, userId: Id) =>
  ctx.db.walletTransactions.filter((row) => row.userId === userId);

export const balanceFor = (ctx: Context, userId: Id) => balanceOf(ledgerFor(ctx, userId));

interface LedgerEntry {
  userId: Id;
  type: WalletTransactionType;
  coins: number;
  referenceId?: Id;
  note: string;
}

/** The only way coins move. It appends a row and refuses to take a wallet below zero. */
export function postToLedger(ctx: Context, entry: LedgerEntry) {
  const balanceAfter = balanceFor(ctx, entry.userId) + entry.coins;
  if (balanceAfter < 0) throw new DomainError("insufficient_coins", "There aren't enough coins in this wallet.");
  ctx.db.walletTransactions.push({
    id: ctx.newId("txn"),
    userId: entry.userId,
    type: entry.type,
    coins: entry.coins,
    balanceAfter,
    referenceId: entry.referenceId ?? null,
    note: entry.note,
    createdBy: ctx.actor?.id ?? "system",
    createdAt: nowIso(ctx),
  });
  return balanceAfter;
}

export function getWallet(ctx: Context) {
  const user = requireCapability(ctx.actor, "learn");
  const { rechargeAmountInr, coinsPerRecharge, organisationName, organisationAddress, organisationContact } = ctx.db.settings;
  return {
    balance: balanceFor(ctx, user.id),
    recharge: { amountInr: rechargeAmountInr, coins: coinsPerRecharge },
    transactions: ledgerFor(ctx, user.id).toReversed(),
    invoices: ctx.db.invoices.filter((row) => row.userId === user.id).map((row) => withPayment(ctx, row.id)),
    organisation: { name: organisationName, address: organisationAddress, contact: organisationContact },
  };
}

export function withPayment(ctx: Context, invoiceId: Id) {
  const invoice = find(ctx.db.invoices, invoiceId, "invoice");
  const payment = find(ctx.db.payments, invoice.paymentId, "payment");
  const user = find(ctx.db.users, invoice.userId, "account");
  return {
    ...invoice,
    method: payment.method,
    gatewayPaymentId: payment.gatewayPaymentId ?? "",
    customer: { name: user.name, email: user.email },
  };
}
export type InvoiceView = ReturnType<typeof withPayment>;

/** Step one of a recharge: open an order. There is only one amount, and it comes from settings. */
export function startRecharge(ctx: Context) {
  const user = requireCapability(ctx.actor, "learn");
  const payment = {
    id: ctx.newId("pay"),
    userId: user.id,
    amountInr: ctx.db.settings.rechargeAmountInr,
    gatewayOrderId: ctx.newId("order"),
    gatewayPaymentId: null,
    method: "",
    status: "created" as const,
    createdAt: nowIso(ctx),
  };
  ctx.db.payments.push(payment);
  return { orderId: payment.gatewayOrderId, amountInr: payment.amountInr, email: user.email };
}

export interface GatewayEvent {
  orderId: string;
  gatewayPaymentId: string;
  method: string;
  outcome: "captured" | "failed";
}

/**
 * Step two: the gateway tells us what happened. Gateways repeat themselves, so a
 * payment that is already settled is returned unchanged and never credits twice.
 */
export function settlePayment(ctx: Context, event: GatewayEvent) {
  const payment = ctx.db.payments.find((row) => row.gatewayOrderId === event.orderId);
  if (!payment) throw new DomainError("not_found", "We couldn't find that payment.");
  const user = find(ctx.db.users, payment.userId, "account");
  if (payment.status === "captured") return { credited: false, balance: balanceFor(ctx, user.id) };

  payment.method = event.method;
  if (event.outcome === "failed") {
    payment.status = "failed";
    sendEmail(ctx, {
      to: user.email,
      template: "recharge_failed",
      values: { name: user.name, amount: payment.amountInr, url: `${ctx.appUrl}/wallet` },
    });
    return { credited: false, balance: balanceFor(ctx, user.id) };
  }

  payment.status = "captured";
  payment.gatewayPaymentId = event.gatewayPaymentId;
  const coins = ctx.db.settings.coinsPerRecharge;
  const balance = postToLedger(ctx, { userId: user.id, type: "recharge", coins, referenceId: payment.id, note: "Wallet recharge" });
  const number = nextInvoiceNumber(ctx);
  ctx.db.invoices.push({
    id: ctx.newId("inv"),
    number,
    userId: user.id,
    paymentId: payment.id,
    amountInr: payment.amountInr,
    coins,
    issuedAt: nowIso(ctx),
  });
  sendEmail(ctx, {
    to: user.email,
    template: "recharge_succeeded",
    values: { name: user.name, amount: payment.amountInr, coins, balance, invoice: number },
  });
  return { credited: true, balance };
}

function nextInvoiceNumber(ctx: Context) {
  const series = `${ctx.db.settings.invoicePrefix}-${new Date(ctx.now).getUTCFullYear()}-`;
  const issued = ctx.db.invoices.filter((row) => row.number.startsWith(series)).length;
  return `${series}${String(issued + 1).padStart(5, "0")}`;
}

export function adjustWallet(ctx: Context, input: { userId: Id; coins: number; reason: string }) {
  requireCapability(ctx.actor, "manage_money");
  if (!input.reason.trim()) throw new DomainError("invalid", "Give a reason for the adjustment.");
  if (!Number.isInteger(input.coins) || input.coins === 0) throw new DomainError("invalid", "Enter a whole number of coins.");
  const user = find(ctx.db.users, input.userId, "account");
  const balance = postToLedger(ctx, { userId: user.id, type: "adjustment", coins: input.coins, note: input.reason });
  audit(ctx, "Adjusted wallet", user.email, `${input.coins} coins: ${input.reason}`);
  return { balance };
}
