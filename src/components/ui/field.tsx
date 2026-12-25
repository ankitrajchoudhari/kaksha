"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

const control =
  "w-full rounded-md border border-ink/25 bg-paper px-3 text-ink placeholder:text-muted/70 hover:border-ink/50 focus:border-board disabled:bg-wall/50 aria-invalid:border-ribbon";

interface FieldProps {
  label: string;
  hint?: ReactNode;
  error?: string;
  className?: string;
  children: (props: { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean }) => ReactNode;
}

/** Ties a label, a hint and an error to one control. */
export function Field({ label, hint, error, className, children }: FieldProps) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div className={cn("grid content-start gap-1.5", className)}>
      <label htmlFor={id} className="font-semibold leading-tight">
        {label}
      </label>
      {children({ id, "aria-describedby": note ? `${id}-note` : undefined, "aria-invalid": error ? true : undefined })}
      {note && (
        <p id={`${id}-note`} className={cn("text-[15px] leading-snug", error ? "text-ribbon" : "text-muted")}>
          {note}
        </p>
      )}
    </div>
  );
}

export const Input = ({ className, ...props }: ComponentProps<"input">) => (
  <input className={cn(control, "h-11", className)} {...props} />
);

export const Textarea = ({ className, ...props }: ComponentProps<"textarea">) => (
  <textarea className={cn(control, "min-h-24 py-2.5", className)} {...props} />
);

export const Select = ({ className, ...props }: ComponentProps<"select">) => (
  <select className={cn(control, "h-11 pr-8", className)} {...props} />
);

type Common = Pick<FieldProps, "label" | "hint" | "error" | "className">;

/** The everyday case: a label over a text box. */
export function TextField({ label, hint, error, className, ...props }: Common & Omit<ComponentProps<"input">, "className">) {
  return (
    <Field {...{ label, hint, error, className }}>{(field) => <Input {...field} {...props} />}</Field>
  );
}

interface NumberFieldProps extends Common, Omit<ComponentProps<"input">, "className" | "value" | "onChange" | "type"> {
  value: number | null;
  onChange: (value: number | null) => void;
}

/** Hands back a number, or null when the box is empty. */
export function NumberField({ label, hint, error, className, value, onChange, ...props }: NumberFieldProps) {
  return (
    <TextField
      {...{ label, hint, error, className }}
      {...props}
      type="number"
      inputMode="decimal"
      value={value ?? ""}
      onChange={(event) => onChange(event.target.value === "" ? null : Number(event.target.value))}
    />
  );
}
