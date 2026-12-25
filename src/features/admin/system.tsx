"use client";

import * as Tabs from "@radix-ui/react-tabs";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Dialog } from "@/components/ui/dialog";
import { Field, Textarea, TextField } from "@/components/ui/field";
import { Load } from "@/components/ui/states";
import { Tag } from "@/components/ui/tag";
import { DEFAULT_EMAIL_TEMPLATES } from "@/config/email-templates";
import { INTEGRATIONS } from "@/config/integrations";
import { env } from "@/config/env";
import { useCommand, useData, useMe } from "@/data/hooks";
import { can } from "@/domain/permissions";
import type { EmailLogEntry, EmailTemplate, EmailTemplateId } from "@/domain/types";
import { formatDateTime } from "@/lib/format";
import { AdminTitle } from "./admin-shell";

const humanise = (id: string) => id.replaceAll("_", " ").replace(/^./, (letter) => letter.toUpperCase());
const tabStyle = "border-b-4 border-transparent px-1 pb-2 text-lg font-semibold text-muted data-[state=active]:border-board data-[state=active]:text-ink";

export function Emails() {
  const query = useData("admin.emails", undefined);
  const canEdit = can(useMe().data?.user, "manage_settings");
  const [reading, setReading] = useState<EmailLogEntry | null>(null);
  const [editing, setEditing] = useState<EmailTemplateId | null>(null);
  const resend = useCommand("admin.resendEmail", { success: "Email sent again", onDone: () => setReading(null) });
  return (
    <>
      <AdminTitle intro={env.dataSource === "demo" ? "The demo writes every email here instead of sending it." : undefined}>Emails</AdminTitle>
      <Load query={query}>
        {({ log, templates }) => (
          <Tabs.Root defaultValue="sent">
            <Tabs.List className="mb-6 flex gap-7 border-b border-line" aria-label="Emails">
              <Tabs.Trigger value="sent" className={tabStyle}>
                Sent
              </Tabs.Trigger>
              <Tabs.Trigger value="templates" className={tabStyle}>
                Templates
              </Tabs.Trigger>
            </Tabs.List>
            <Tabs.Content value="sent">
              <DataTable
                caption="Sent emails"
                rows={log}
                rowKey={(row) => row.id}
                empty="No emails sent yet."
                columns={[
                  { header: "When", cell: (row) => <span className="whitespace-nowrap">{formatDateTime(row.sentAt)}</span> },
                  { header: "To", cell: (row) => row.to },
                  {
                    header: "Subject",
                    cell: (row) => (
                      <button type="button" className="text-left font-semibold underline-offset-4 hover:underline" onClick={() => setReading(row)}>
                        {row.subject}
                      </button>
                    ),
                  },
                ]}
              />
            </Tabs.Content>
            <Tabs.Content value="templates">
              <DataTable
                caption="Email templates"
                rows={Object.keys(templates) as EmailTemplateId[]}
                rowKey={(id) => id}
                empty=""
                columns={[
                  { header: "Sent when", cell: (id) => <span className="font-semibold">{humanise(id)}</span> },
                  { header: "Subject", cell: (id) => templates[id].subject },
                  {
                    header: "Action",
                    cell: (id) =>
                      canEdit && (
                        <Button size="sm" variant="outline" onClick={() => setEditing(id)}>
                          Edit
                        </Button>
                      ),
                  },
                ]}
              />
            </Tabs.Content>
            {editing && <TemplateDialog key={editing} id={editing} template={templates[editing]} onClose={() => setEditing(null)} />}
          </Tabs.Root>
        )}
      </Load>
      {reading && (
        <Dialog open onOpenChange={(open) => !open && setReading(null)} title={reading.subject} description={`To ${reading.to}, ${formatDateTime(reading.sentAt)}`}>
          <p className="break-words rounded-md bg-wall/60 p-4">{reading.body}</p>
          <Button variant="outline" className="mt-5" busy={resend.isPending} onClick={() => resend.mutate({ id: reading.id })}>
            Send again
          </Button>
        </Dialog>
      )}
    </>
  );
}

function TemplateDialog({ id, template, onClose }: { id: EmailTemplateId; template: EmailTemplate; onClose: () => void }) {
  const [draft, setDraft] = useState(template);
  const save = useCommand("admin.saveTemplate", { success: "Template saved", onDone: onClose });
  const original = DEFAULT_EMAIL_TEMPLATES[id];
  const placeholders = [...new Set(`${original.subject} ${original.body}`.match(/\{\{\w+\}\}/g))];
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()} title={humanise(id)} description={`You can use ${placeholders.join(", ")}`}>
      <form
        className="grid gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate({ id, template: draft });
        }}
      >
        <TextField label="Subject" required value={draft.subject} onChange={(event) => setDraft({ ...draft, subject: event.target.value })} />
        <Field label="Message">{(field) => <Textarea {...field} required className="min-h-40" value={draft.body} onChange={(event) => setDraft({ ...draft, body: event.target.value })} />}</Field>
        <div className="flex flex-wrap gap-3">
          <Button type="submit" busy={save.isPending}>
            Save template
          </Button>
          <Button variant="ghost" onClick={() => setDraft(original)}>
            Use the original
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export function Integrations() {
  return (
    <>
      <AdminTitle intro="Keys live on the server and never in this page. Each service switches on once its keys are there and the backend is running.">Integrations</AdminTitle>
      <ul className="border-t-2 border-ink/80">
        {INTEGRATIONS.map(({ name, purpose, icon: IntegrationIcon, keys }) => (
          <li key={name} className="grid gap-x-6 gap-y-2 border-b border-line py-5 md:grid-cols-[3rem_1fr_auto]">
            <IntegrationIcon size={36} weight="duotone" className="text-board" />
            <div>
              <h2 className="text-xl">{name}</h2>
              <p className="text-muted">{purpose}</p>
              <p className="mt-1.5 break-words text-[15px]">Needs {keys.join(", ")}</p>
            </div>
            <div>
              <Tag>Not connected</Tag>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

export function AuditLog() {
  const query = useData("admin.audit", undefined);
  return (
    <>
      <AdminTitle intro="Who changed money, approvals, access and settings.">Audit log</AdminTitle>
      <Load query={query}>
        {(rows) => (
          <DataTable
            caption="Audit log"
            rows={rows}
            rowKey={(row) => row.id}
            empty="No changes yet."
            exportAs="audit-log"
            columns={[
              { header: "When", value: (row) => row.createdAt, cell: (row) => <span className="whitespace-nowrap">{formatDateTime(row.createdAt)}</span> },
              { header: "Who", value: (row) => row.by, cell: (row) => <span className="font-semibold">{row.by}</span> },
              { header: "Did", value: (row) => row.action, cell: (row) => row.action },
              { header: "To", value: (row) => row.entity, cell: (row) => row.entity },
              { header: "Detail", value: (row) => row.detail, cell: (row) => row.detail },
            ]}
          />
        )}
      </Load>
    </>
  );
}
