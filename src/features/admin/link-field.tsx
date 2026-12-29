"use client";

import { useState } from "react";
import { Field, Select, TextField } from "@/components/ui/field";
import { useData } from "@/data/hooks";

/** The pages people send visitors to, by name, so nobody has to know an address. */
const PAGES = [
  ["/courses", "All workshops"],
  ["/#timetable", "Timetable on the home page"],
  ["/#coins", "How coins work"],
  ["/subscribe", "Subscribe"],
  ["/refer", "Refer a friend"],
  ["/signup", "Sign up"],
  ["/wallet", "Wallet, to add coins"],
  ["/verify", "Check a certificate"],
  ["/contact", "Contact"],
] as const;
const OTHER = "other";

interface LinkFieldProps {
  value: string;
  onChange: (href: string) => void;
  /** For a banner about one workshop: leaving it empty opens that workshop. */
  ownPage?: boolean;
  error?: string;
}

/** Where a button goes: a page or workshop from a list, or any other address. */
export function LinkField({ value, onChange, ownPage, error }: LinkFieldProps) {
  const workshops = useData("admin.courses", undefined).data?.filter((course) => course.status === "approved") ?? [];
  const known = value === "" || PAGES.some(([href]) => href === value) || workshops.some((course) => `/courses/${course.slug}` === value);
  const [typing, setTyping] = useState(false);
  const other = typing || !known;
  return (
    <div className="grid gap-3">
      <Field label="Button goes to" error={other ? undefined : error}>
        {(field) => (
          <Select
            {...field}
            value={other ? OTHER : value}
            onChange={(event) => {
              setTyping(event.target.value === OTHER);
              if (event.target.value !== OTHER) onChange(event.target.value);
            }}
          >
            <option value="">{ownPage ? "This workshop's page" : "Choose a page"}</option>
            <optgroup label="Pages">
              {PAGES.map(([href, name]) => (
                <option key={href} value={href}>
                  {name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Workshops">
              {workshops.map((course) => (
                <option key={course.id} value={`/courses/${course.slug}`}>
                  {course.title}
                </option>
              ))}
            </optgroup>
            <option value={OTHER}>Another address…</option>
          </Select>
        )}
      </Field>
      {other && <TextField label="Address" placeholder="https://…" value={value} onChange={(event) => onChange(event.target.value)} error={error} />}
    </div>
  );
}
