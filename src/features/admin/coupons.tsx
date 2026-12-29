"use client";

import { Plus } from "@phosphor-icons/react";
import { useState } from "react";
import { Coins } from "@/components/art/coin";
import { Button } from "@/components/ui/button";
import { OldPrice } from "@/components/ui/course-price";
import { DataTable } from "@/components/ui/data-table";
import { Dialog } from "@/components/ui/dialog";
import { Field, NumberField, Select, TextField } from "@/components/ui/field";
import { Load } from "@/components/ui/states";
import { SwitchField } from "@/components/ui/switch-field";
import { Tag } from "@/components/ui/tag";
import { useCommand, useData } from "@/data/hooks";
import { randomCode } from "@/domain/codes";
import { couponPrice, couponProblem, type CouponInput } from "@/domain/coupons";
import { formatDate } from "@/lib/format";
import type { CouponRow } from "@/services/coupons";
import { AdminTitle } from "./admin-shell";

export function Coupons() {
  const query = useData("admin.coupons", undefined);
  const [editing, setEditing] = useState<CouponRow | "new" | null>(null);
  const toggle = useCommand("admin.setCouponActive");
  return (
    <>
      <AdminTitle
        intro="Take a percentage or a number of coins off one workshop, or off all of them. A coupon shown on the site cuts the price for everyone; a hidden one only works for people who type it."
        action={
          <Button onClick={() => setEditing("new")}>
            <Plus size={18} weight="bold" /> New coupon
          </Button>
        }
      >
        Coupons
      </AdminTitle>
      <Load query={query}>
        {(rows) => (
          <DataTable
            caption="Coupons"
            rows={rows}
            rowKey={(row) => row.id}
            empty="No coupons yet. Add one to cut the price of a workshop."
            exportAs="coupons"
            columns={[
              {
                header: "Code",
                value: (row) => row.code,
                cell: (row) => (
                  <>
                    <span className="tabular block font-semibold">{row.code}</span>
                    <span className="text-muted">{row.showOnSite ? "Shown on the site" : "Only with the code"}</span>
                  </>
                ),
              },
              { header: "Workshop", value: (row) => row.course ?? "All workshops", cell: (row) => row.course ?? "All workshops" },
              { header: "Discount", value: (row) => row.text, cell: (row) => <span className="whitespace-nowrap">{row.text}</span> },
              {
                header: "New price",
                numeric: true,
                cell: (row) =>
                  row.price !== null && (
                    <span className="inline-flex items-baseline gap-2">
                      <OldPrice>{row.listPrice}</OldPrice>
                      <Coins amount={row.price} size={16} />
                    </span>
                  ),
              },
              { header: "Used", numeric: true, value: (row) => row.usesCount, cell: (row) => (row.maxUses ? `${row.usesCount} of ${row.maxUses}` : row.usesCount) },
              { header: "Coins", numeric: true, value: (row) => row.coins, cell: (row) => <Coins amount={row.coins} size={16} /> },
              { header: "Ends", value: (row) => (row.expiresAt ? formatDate(row.expiresAt) : "Never"), cell: (row) => <span className="whitespace-nowrap">{row.expiresAt ? formatDate(row.expiresAt) : "Never"}</span> },
              {
                header: "On",
                value: (row) => (row.ended ? "Ended" : row.active ? "On" : "Off"),
                cell: (row) => (row.ended ? <Tag>Ended</Tag> : <SwitchField hideLabel label={`${row.code} is on`} checked={row.active} onChange={(active) => toggle.mutate({ id: row.id, active })} />),
              },
              {
                header: "Action",
                cell: (row) => (
                  <Button size="sm" variant="outline" onClick={() => setEditing(row)} aria-label={`Edit ${row.code}`}>
                    Edit
                  </Button>
                ),
              },
            ]}
          />
        )}
      </Load>
      {editing && <CouponDialog key={editing === "new" ? "new" : editing.id} coupon={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
    </>
  );
}

/** The last moment of a day in India, so "ends 5 January" still works that evening. */
const endOfDay = (day: string) => (day ? new Date(`${day}T23:59:59+05:30`).toISOString() : null);
const dayOf = (iso: string | null) => (iso ? new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date(iso)) : "");

function CouponDialog({ coupon, onClose }: { coupon: CouponRow | null; onClose: () => void }) {
  const [form, setForm] = useState(() => ({
    code: coupon?.code ?? `SAVE-${randomCode(4)}`,
    courseId: coupon?.courseId ?? null,
    kind: coupon?.kind ?? ("percent" as CouponInput["kind"]),
    amount: coupon?.amount ?? (null as number | null),
    showOnSite: coupon?.showOnSite ?? true,
    expiresAt: coupon?.expiresAt ?? null,
    maxUses: coupon?.maxUses ?? null,
    active: coupon?.active ?? true,
  }));
  const [touched, setTouched] = useState(false);
  const courses = useData("admin.courses", undefined).data ?? [];
  const save = useCommand("admin.saveCoupon", { success: "Coupon saved", onDone: onClose });
  const set = (change: Partial<typeof form>) => setForm((current) => ({ ...current, ...change }));
  const values: CouponInput = { ...form, amount: form.amount ?? 0 };
  const problem = couponProblem(values);
  const course = courses.find((row) => row.id === form.courseId);
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()} title={coupon ? `Edit ${coupon.code}` : "New coupon"}>
      <form
        className="grid gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          setTouched(true);
          if (!problem) save.mutate({ ...values, id: coupon?.id });
        }}
      >
        <TextField label="Code" maxLength={20} autoComplete="off" spellCheck={false} value={form.code} onChange={(event) => set({ code: event.target.value.toUpperCase().replaceAll(" ", "") })} />
        <Field label="Workshop">
          {(field) => (
            <Select {...field} value={form.courseId ?? ""} onChange={(event) => set({ courseId: event.target.value || null })}>
              <option value="">All workshops</option>
              {courses
                .filter((row) => row.status === "approved" || row.id === form.courseId)
                .map((row) => (
                  <option key={row.id} value={row.id}>
                    {row.title}
                  </option>
                ))}
            </Select>
          )}
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Discount in">
            {(field) => (
              <Select {...field} value={form.kind} onChange={(event) => set({ kind: event.target.value as CouponInput["kind"] })}>
                <option value="percent">Percent (%)</option>
                <option value="coins">Coins off</option>
              </Select>
            )}
          </Field>
          <NumberField label={form.kind === "percent" ? "Percent off" : "Coins off"} min={1} max={form.kind === "percent" ? 100 : undefined} step={1} value={form.amount} onChange={(amount) => set({ amount })} />
        </div>
        {course && form.amount !== null && !problem && (
          <p className="flex items-center gap-3 rounded-md bg-marigold-pale p-4">
            New price <OldPrice className="ml-auto text-lg">{course.priceCoins}</OldPrice>
            <Coins amount={couponPrice(course.priceCoins, values)} size={22} className="text-xl" />
          </p>
        )}
        <div className="grid grid-cols-2 gap-4">
          <TextField label="Last day (optional)" type="date" value={dayOf(form.expiresAt)} onChange={(event) => set({ expiresAt: endOfDay(event.target.value) })} />
          <NumberField label="Most uses (optional)" min={1} step={1} placeholder="No limit" value={form.maxUses} onChange={(maxUses) => set({ maxUses })} />
        </div>
        <SwitchField label="Show on the site" hint="Everyone sees the cut price. Off: only people who type the code." checked={form.showOnSite} onChange={(showOnSite) => set({ showOnSite })} />
        {touched && problem && (
          <p role="alert" className="font-medium text-ribbon">
            {problem}
          </p>
        )}
        <Button type="submit" busy={save.isPending}>
          Save coupon
        </Button>
      </form>
    </Dialog>
  );
}
