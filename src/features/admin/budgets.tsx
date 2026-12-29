"use client";

import { Plus, Trash } from "@phosphor-icons/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Dialog } from "@/components/ui/dialog";
import { NumberField, TextField } from "@/components/ui/field";
import { Load } from "@/components/ui/states";
import { CourseStatusTag } from "@/components/ui/tag";
import { useCommand, useData } from "@/data/hooks";
import { cn } from "@/lib/cn";
import { formatRupees } from "@/lib/format";
import type { BudgetRow } from "@/services/budgets";
import { AdminTitle } from "./admin-shell";

/** Below zero with a real minus sign and in red, so a loss is never read as a gain. */
const Rupees = ({ amount }: { amount: number }) => <span className={cn(amount < 0 && "font-semibold text-ribbon")}>{amount < 0 ? `−${formatRupees(-amount)}` : formatRupees(amount)}</span>;

export function Budgets() {
  const query = useData("admin.budgets", undefined);
  const [editing, setEditing] = useState<BudgetRow | null>(null);
  return (
    <>
      <AdminTitle intro="What each workshop may cost, what it has cost, and what learners paid for it. Only people who manage money see this.">Budgets</AdminTitle>
      <Load query={query}>
        {(rows) => (
          <DataTable
            caption="Budget by workshop"
            rows={rows}
            rowKey={(row) => row.id}
            empty="No workshops yet."
            exportAs="budgets"
            columns={[
              { header: "Workshop", value: (row) => row.title, cell: (row) => <span className="font-semibold">{row.title || "Untitled workshop"}</span> },
              { header: "Status", value: (row) => row.status, cell: (row) => <CourseStatusTag status={row.status} /> },
              { header: "Learners", numeric: true, value: (row) => row.learners, cell: (row) => row.learners },
              { header: "Budget", numeric: true, value: (row) => row.plannedInr ?? "", cell: (row) => (row.plannedInr === null ? <span className="text-muted">Not set</span> : formatRupees(row.plannedInr)) },
              { header: "Spent", numeric: true, value: (row) => row.spentInr, cell: (row) => formatRupees(row.spentInr) },
              { header: "Left", numeric: true, value: (row) => (row.plannedInr === null ? "" : row.plannedInr - row.spentInr), cell: (row) => row.plannedInr !== null && <Rupees amount={row.plannedInr - row.spentInr} /> },
              { header: "Income", numeric: true, value: (row) => row.incomeInr, cell: (row) => formatRupees(row.incomeInr) },
              { header: "Income less costs", numeric: true, value: (row) => row.resultInr, cell: (row) => <Rupees amount={row.resultInr} /> },
              {
                header: "Action",
                cell: (row) => (
                  <Button size="sm" variant="outline" onClick={() => setEditing(row)} aria-label={`Budget for ${row.title}`}>
                    {row.plannedInr === null ? "Set budget" : "Edit"}
                  </Button>
                ),
              },
            ]}
          />
        )}
      </Load>
      {editing && <BudgetDialog key={editing.id} row={editing} onClose={() => setEditing(null)} />}
    </>
  );
}

function BudgetDialog({ row, onClose }: { row: BudgetRow; onClose: () => void }) {
  const [planned, setPlanned] = useState<number | null>(row.plannedInr);
  const [items, setItems] = useState<{ label: string; amountInr: number | null }[]>(row.items);
  const save = useCommand("admin.saveBudget", { success: "Budget saved", onDone: onClose });
  const spent = items.reduce((sum, item) => sum + (item.amountInr ?? 0), 0);
  const change = (at: number, value: Partial<(typeof items)[number]>) => setItems(items.map((item, index) => (index === at ? { ...item, ...value } : item)));
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()} title={`Budget: ${row.title || "Untitled workshop"}`}>
      <form
        className="grid gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate({ courseId: row.id, plannedInr: planned ?? 0, items: items.map(({ label, amountInr }) => ({ label, amountInr: amountInr ?? 0 })) });
        }}
      >
        <NumberField label="Budget in rupees" min={0} step={1} value={planned} onChange={setPlanned} />
        <fieldset className="grid gap-3">
          <legend className="mb-2 font-semibold">Costs so far</legend>
          {items.map((item, at) => (
            <div key={at} className="grid grid-cols-[minmax(0,1fr)_8rem_auto] items-end gap-2">
              <TextField label={`Cost ${at + 1}`} placeholder="Instructor fee" value={item.label} onChange={(event) => change(at, { label: event.target.value })} />
              <NumberField label="Rupees" min={0} step={1} value={item.amountInr} onChange={(amountInr) => change(at, { amountInr })} />
              <Button variant="ghost" size="icon" aria-label={`Remove cost ${at + 1}`} onClick={() => setItems(items.filter((_, index) => index !== at))}>
                <Trash size={18} />
              </Button>
            </div>
          ))}
          <Button variant="outline" size="sm" className="justify-self-start" onClick={() => setItems([...items, { label: "", amountInr: null }])}>
            <Plus size={16} weight="bold" /> Add cost
          </Button>
        </fieldset>
        <p className="flex justify-between border-t border-line pt-4">
          <span>{formatRupees(spent)} spent</span>
          {planned !== null && (
            <span>
              <Rupees amount={planned - spent} /> left
            </span>
          )}
        </p>
        <Button type="submit" busy={save.isPending} disabled={planned === null}>
          Save budget
        </Button>
      </form>
    </Dialog>
  );
}
