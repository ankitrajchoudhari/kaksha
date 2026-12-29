"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Field, NumberField, Select, TextField } from "@/components/ui/field";
import { Load } from "@/components/ui/states";
import { useCommand, useData } from "@/data/hooks";
import type { Settings } from "@/domain/types";
import { AdminTitle } from "./admin-shell";

type KeysOf<Value> = { [Key in keyof Settings]: Settings[Key] extends Value ? Key : never }[keyof Settings];

/** The form is drawn from these lists. A new setting is one line here and one in the type. */
const TEXTS: { key: Exclude<KeysOf<string>, "meetLinkMode">; label: string; hint?: string }[] = [
  { key: "organisationName", label: "Organisation name", hint: "Shown on certificates and invoices." },
  { key: "organisationAddress", label: "Address" },
  { key: "organisationContact", label: "Contact email" },
  { key: "invoicePrefix", label: "Invoice number prefix" },
];

const NUMBERS: { title: string; fields: { key: KeysOf<number>; label: string; hint?: string; min?: number }[] }[] = [
  {
    title: "Wallet and partners",
    fields: [
      { key: "rechargeAmountInr", label: "Recharge amount in rupees", min: 1 },
      { key: "coinsPerRecharge", label: "Coins per recharge", min: 1 },
      { key: "partnerDiscountPercent", label: "Usual partner discount, %", min: 1 },
      { key: "partnerCodeMemoryDays", label: "Days a partner code is remembered", min: 0 },
    ],
  },
  {
    title: "Refer a friend",
    fields: [
      { key: "referralReferrerCoins", label: "Coins for the person who invites", min: 0 },
      { key: "referralFriendCoins", label: "Coins for the new friend", hint: "Both are given when the friend joins a first workshop that costs at least the two added together.", min: 0 },
    ],
  },
  {
    title: "Classes and certificates",
    fields: [
      { key: "joinWindowMinutesBefore", label: "Minutes before class that Join opens", min: 0 },
      { key: "recordingRetentionDays", label: "Days a recording is kept", hint: "Applies to recordings added from now on.", min: 1 },
      { key: "participationThresholdPercent", label: "Classes needed for a certificate, %", min: 1 },
      { key: "certificateDelayHours", label: "Hours after the last class to issue", min: 0 },
      { key: "cpeCreditsPerHour", label: "CPE credits per hour of class", min: 0 },
    ],
  },
];

export function SettingsForm() {
  const query = useData("admin.settings", undefined);
  return (
    <>
      <AdminTitle intro="Changes apply across the site straight away and are written to the audit log.">Settings</AdminTitle>
      <Load query={query}>{(settings) => <Form initial={settings} />}</Load>
    </>
  );
}

function Form({ initial }: { initial: Settings }) {
  const [values, setValues] = useState(initial);
  const [reminders, setReminders] = useState(initial.reminderHoursBefore.join(", "));
  const save = useCommand("admin.saveSettings", { success: "Settings saved" });
  const set = (change: Partial<Settings>) => setValues((current) => ({ ...current, ...change }));
  const reminderHours = reminders.split(",").map((part) => Number(part.trim()));
  const remindersValid = reminderHours.every((hours) => hours > 0);
  return (
    <form
      className="grid max-w-3xl gap-12"
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate({ ...values, reminderHoursBefore: reminderHours });
      }}
    >
      <Group title="Organisation">
        {TEXTS.map(({ key, ...field }) => (
          <TextField key={key} {...field} required value={values[key]} onChange={(event) => set({ [key]: event.target.value })} />
        ))}
      </Group>
      {NUMBERS.map(({ title, fields }) => (
        <Group key={title} title={title}>
          {fields.map(({ key, ...field }) => (
            <NumberField key={key} {...field} required step="any" value={values[key]} onChange={(value) => set({ [key]: value ?? 0 })} />
          ))}
        </Group>
      ))}
      <Group title="Links and reminders">
        <TextField
          label="Reminders, hours before class"
          hint="Separate with commas."
          error={remindersValid ? undefined : "Use numbers above zero, like 24, 1"}
          value={reminders}
          onChange={(event) => setReminders(event.target.value)}
        />
        <Field label="Google Meet links">
          {(field) => (
            <Select {...field} value={values.meetLinkMode} onChange={(event) => set({ meetLinkMode: event.target.value as Settings["meetLinkMode"] })}>
              <option value="google_calendar">Created automatically</option>
              <option value="manual">Pasted by hand for each class</option>
            </Select>
          )}
        </Field>
      </Group>
      <Button type="submit" size="lg" className="justify-self-start" busy={save.isPending} disabled={!remindersValid}>
        Save settings
      </Button>
    </form>
  );
}

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <section>
    <h2 className="mb-5 border-b-2 border-ink/80 pb-2 text-2xl">{title}</h2>
    <div className="grid gap-5 sm:grid-cols-2">{children}</div>
  </section>
);
