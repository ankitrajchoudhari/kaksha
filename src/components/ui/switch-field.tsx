"use client";

import * as Radix from "@radix-ui/react-switch";
import { useId } from "react";

interface SwitchFieldProps {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  hideLabel?: boolean;
}

export function SwitchField({ label, hint, checked, onChange, hideLabel }: SwitchFieldProps) {
  const id = useId();
  return (
    <div className="flex items-start gap-4">
      <Radix.Root
        id={id}
        checked={checked}
        onCheckedChange={onChange}
        className="h-7 w-12 shrink-0 rounded-full bg-ink/45 p-0.5 transition-colors data-[state=checked]:bg-board"
      >
        <Radix.Thumb className="block size-6 rounded-full bg-paper transition-transform data-[state=checked]:translate-x-5" />
      </Radix.Root>
      <label htmlFor={id} className={hideLabel ? "sr-only" : "leading-snug"}>
        <span className="font-semibold">{label}</span>
        {hint && <span className="block text-[15px] text-muted">{hint}</span>}
      </label>
    </div>
  );
}
