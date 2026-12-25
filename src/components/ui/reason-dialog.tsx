"use client";

import { useState } from "react";
import { Button } from "./button";
import { Dialog } from "./dialog";
import { Field, Textarea } from "./field";

interface ReasonDialogProps {
  title: string;
  description: string;
  action: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (reason: string) => void;
  busy?: boolean;
  danger?: boolean;
}

/** For actions that go in the audit log with a reason. */
export function ReasonDialog({ title, description, action, open, onOpenChange, onConfirm, busy, danger }: ReasonDialogProps) {
  const [reason, setReason] = useState("");
  return (
    <Dialog {...{ open, onOpenChange, title, description }}>
      <form
        className="grid gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          onConfirm(reason.trim());
          setReason("");
        }}
      >
        <Field label="Reason">
          {(field) => <Textarea {...field} required value={reason} onChange={(event) => setReason(event.target.value)} />}
        </Field>
        <Button type="submit" variant={danger ? "danger" : "primary"} busy={busy} disabled={!reason.trim()}>
          {action}
        </Button>
      </form>
    </Dialog>
  );
}
