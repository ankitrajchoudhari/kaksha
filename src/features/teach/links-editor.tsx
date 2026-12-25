"use client";

import { Plus, Trash } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import type { CourseLink } from "@/domain/types";
import { newRowId } from "./list-tools";

export function LinksEditor({ links, onChange }: { links: CourseLink[]; onChange: (links: CourseLink[]) => void }) {
  const update = (id: string, change: Partial<CourseLink>) => onChange(links.map((link) => (link.id === id ? { ...link, ...change } : link)));
  return (
    <div className="grid gap-3">
      {links.map((link) => (
        <div key={link.id} className="grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[1fr_1.6fr_10rem_auto]">
          <Input aria-label="Label" placeholder="Class notes" value={link.label} onChange={(event) => update(link.id, { label: event.target.value })} />
          <Input aria-label="Address" type="url" placeholder="https://" className="max-sm:order-3 max-sm:col-span-2" value={link.url} onChange={(event) => update(link.id, { url: event.target.value })} />
          <Select
            aria-label="Who can see it"
            className="max-sm:order-4"
            value={link.visibility}
            onChange={(event) => update(link.id, { visibility: event.target.value as CourseLink["visibility"] })}
          >
            <option value="enrolled">Learners only</option>
            <option value="public">Everyone</option>
          </Select>
          <Button variant="ghost" size="icon" aria-label={`Remove ${link.label || "link"}`} onClick={() => onChange(links.filter((item) => item.id !== link.id))}>
            <Trash size={18} />
          </Button>
        </div>
      ))}
      <Button variant="outline" className="justify-self-start" onClick={() => onChange([...links, { id: newRowId(), label: "", url: "", visibility: "enrolled" }])}>
        <Plus size={18} weight="bold" /> Add link
      </Button>
    </div>
  );
}
