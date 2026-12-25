import type { EmailTemplateId } from "@/domain/types";
import { nowIso, type Context } from "./context";

const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{\{(\w+)\}\}/g, (_, key: string) => String(values[key] ?? "")).trim();

interface Message {
  to: string;
  template: EmailTemplateId;
  values: Record<string, string | number>;
  /** Give the same key to a message that must only ever go out once. */
  dedupeKey?: string;
}

/** Puts an email in the outbox. Returns false when it was already sent. */
export function sendEmail(ctx: Context, { to, template, values, dedupeKey }: Message): boolean {
  if (dedupeKey && ctx.db.emailLog.some((entry) => entry.dedupeKey === dedupeKey)) return false;
  const { subject, body } = ctx.db.emailTemplates[template];
  const all = { organisation: ctx.db.settings.organisationName, ...values };
  ctx.db.emailLog.unshift({
    id: ctx.newId("eml"),
    to,
    template,
    subject: fill(subject, all),
    body: fill(body, all),
    dedupeKey: dedupeKey ?? null,
    sentAt: nowIso(ctx),
  });
  return true;
}
