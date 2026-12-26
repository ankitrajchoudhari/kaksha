"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

const control =
  "w-full rounded-lg border border-ink/15 bg-paper px-3.5 text-[16px] text-ink shadow-xs outline-none transition-[border-color,box-shadow] placeholder:text-muted/60 hover:border-ink/30 focus:border-brand focus:ring-4 focus:ring-brand/12 focus-visible:outline-none disabled:bg-canvas aria-invalid:border-ribbon aria-invalid:focus:ring-ribbon/12";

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
      <label htmlFor={id} className="text-[15px] font-semibold leading-tight">
        {label}
      </label>
      {children({ id, "aria-describedby": note ? `${id}-note` : undefined, "aria-invalid": error ? true : undefined })}
      {note && (
        <p id={`${id}-note`} className={cn("text-sm leading-snug", error ? "font-medium text-ribbon" : "text-muted")}>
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
  <select className={cn(control, "h-11 appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 12 12%22><path d=%22M2.5 4.5 6 8l3.5-3.5%22 fill=%22none%22 stroke=%22%235a6680%22 stroke-width=%221.6%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22/></svg>')] bg-[length:12px] bg-[position:right_0.9rem_center] bg-no-repeat pr-10", className)} {...props} />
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
