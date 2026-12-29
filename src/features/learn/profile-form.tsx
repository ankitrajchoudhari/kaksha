"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { SwitchField } from "@/components/ui/switch-field";
import { useCommand, useMe } from "@/data/hooks";
import type { User } from "@/domain/types";

export function ProfileForm() {
  const { data } = useMe();
  return data?.user ? <Form key={data.user.id} user={data.user} /> : null;
}

function Form({ user }: { user: User }) {
  const [values, setValues] = useState({
    name: user.name,
    certificateName: user.certificateName,
    phone: user.phone,
    whatsappConsent: user.whatsappConsent,
  });
  const save = useCommand("account.update", { success: "Profile saved" });
  const set = (change: Partial<typeof values>) => setValues({ ...values, ...change });
  return (
    <form
      className="grid gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate(values);
      }}
    >
      <TextField label="Name" autoComplete="name" required value={values.name} onChange={(event) => set({ name: event.target.value })} />
      <TextField
        label="Name on certificates"
        hint="Used for certificates that haven't been issued yet."
        required
        value={values.certificateName}
        onChange={(event) => set({ certificateName: event.target.value })}
      />
      <TextField label="Email" value={user.email} disabled hint="Contact support to change your email." readOnly />
      <TextField label="Phone (optional)" type="tel" autoComplete="tel" value={values.phone} onChange={(event) => set({ phone: event.target.value })} />
      <SwitchField
        label="Contact me on WhatsApp about my workshops"
        hint="Only class updates and group invites. You can turn this off at any time."
        checked={values.whatsappConsent}
        onChange={(whatsappConsent) => set({ whatsappConsent })}
      />
      <Button type="submit" busy={save.isPending} className="justify-self-start">
        Save profile
      </Button>
    </form>
  );
}
