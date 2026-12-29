"use client";

import { Copy, Plus } from "@phosphor-icons/react";
import { useState } from "react";
import { toast } from "sonner";
import { Coins } from "@/components/art/coin";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Dialog } from "@/components/ui/dialog";
import { NumberField, TextField } from "@/components/ui/field";
import { Load } from "@/components/ui/states";
import { SwitchField } from "@/components/ui/switch-field";
import { useCommand, useData } from "@/data/hooks";
import { formatDate } from "@/lib/format";
import { AdminTitle } from "./admin-shell";
import { CourseSelect } from "./course-select";

export function Partners() {
  const query = useData("admin.partners", undefined);
  const [adding, setAdding] = useState(false);
  const [linkFor, setLinkFor] = useState<{ id: string; name: string } | null>(null);
  const toggle = useCommand("admin.setPartnerLinkActive");
  return (
    <>
      <AdminTitle
        intro="Each link gives a discount on one workshop. The partner gets an email every time it's used."
        action={
          <Button onClick={() => setAdding(true)}>
            <Plus size={18} weight="bold" /> Add partner
          </Button>
        }
      >
        Partner links
      </AdminTitle>
      <Load query={query}>
        {(partners) => (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-14">
            {partners.map((partner) => (
              <section key={partner.id}>
                <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 className="text-2xl">{partner.name}</h2>
                    <p className="text-muted">{partner.email}</p>
                  </div>
                  <Button variant="outline" onClick={() => setLinkFor(partner)}>
                    Generate link
                  </Button>
                </div>
                <DataTable
                  caption={`Links for ${partner.name}`}
                  rows={partner.links}
                  rowKey={(row) => row.id}
                  empty="No links yet."
                  columns={[
                    { header: "Workshop", cell: (row) => <span className="font-semibold">{row.course}</span> },
                    {
                      header: "Code",
                      cell: (row) => (
                        <button
                          type="button"
                          className="inline-flex items-center gap-2 whitespace-nowrap font-semibold transition-colors hover:text-brand"
                          onClick={async () => {
                            await navigator.clipboard.writeText(row.url);
                            toast.success("Link copied");
                          }}
                        >
                          {row.code} <Copy size={18} aria-label="Copy link" />
                        </button>
                      ),
                    },
                    { header: "Discount", numeric: true, cell: (row) => `${row.discountPercent}%` },
                    { header: "Used", numeric: true, cell: (row) => (row.maxUses ? `${row.usesCount} of ${row.maxUses}` : row.usesCount) },
                    { header: "Coins", numeric: true, cell: (row) => <Coins amount={row.coins} size={16} /> },
                    { header: "Ends", cell: (row) => (row.expiresAt ? formatDate(row.expiresAt) : "Never") },
                    { header: "On", cell: (row) => <SwitchField hideLabel label={`${row.code} is on`} checked={row.active} onChange={(active) => toggle.mutate({ id: row.id, active })} /> },
                  ]}
                />
              </section>
            ))}
          </div>
        )}
      </Load>
      {adding && <AddPartner onClose={() => setAdding(false)} />}
      {linkFor && <GenerateLink partner={linkFor} onClose={() => setLinkFor(null)} />}
    </>
  );
}

function AddPartner({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const add = useCommand("admin.addPartner", { success: "Partner added", onDone: onClose });
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()} title="Add partner" description="Partners don't log in. They only get links and emails.">
      <form
        className="grid gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          add.mutate({ name, email });
        }}
      >
        <TextField label="Name" required value={name} onChange={(event) => setName(event.target.value)} />
        <TextField label="Email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
        <Button type="submit" busy={add.isPending}>
          Add partner
        </Button>
      </form>
    </Dialog>
  );
}

function GenerateLink({ partner, onClose }: { partner: { id: string; name: string }; onClose: () => void }) {
  const settings = useData("admin.settings", undefined);
  const [courseId, setCourseId] = useState("");
  const [discount, setDiscount] = useState<number | null>(null);
  const [validDays, setValidDays] = useState<number | null>(null);
  const [maxUses, setMaxUses] = useState<number | null>(null);
  const generate = useCommand("admin.addPartnerLink", { success: "Link generated", onDone: onClose });
  const discountPercent = discount ?? settings.data?.partnerDiscountPercent ?? null;
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()} title={`New link for ${partner.name}`}>
      <form
        className="grid gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          generate.mutate({ partnerId: partner.id, courseId, discountPercent: discountPercent ?? 0, validDays, maxUses });
        }}
      >
        <CourseSelect value={courseId} onChange={setCourseId} />
        <div className="grid gap-4 sm:grid-cols-3">
          <NumberField label="Discount %" min={1} max={100} required value={discountPercent} onChange={setDiscount} />
          <NumberField label="Days it works" min={1} placeholder="No end" value={validDays} onChange={setValidDays} />
          <NumberField label="Most uses" min={1} placeholder="No limit" value={maxUses} onChange={setMaxUses} />
        </div>
        <Button type="submit" busy={generate.isPending} disabled={!courseId}>
          Generate link
        </Button>
      </form>
    </Dialog>
  );
}
