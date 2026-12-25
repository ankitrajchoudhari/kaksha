"use client";

import { ArrowDown, ArrowUp, Plus, Trash } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Field, TextField, Textarea } from "@/components/ui/field";
import type { CourseModule } from "@/domain/types";
import { newRowId, moveItem } from "./list-tools";

export function SyllabusEditor({ modules, onChange }: { modules: CourseModule[]; onChange: (modules: CourseModule[]) => void }) {
  const update = (id: string, change: Partial<CourseModule>) =>
    onChange(modules.map((module) => (module.id === id ? { ...module, ...change } : module)));

  return (
    <div className="grid gap-4">
      {modules.map((module, index) => (
        <div key={module.id} className="grid gap-4 rounded-md bg-wall/60 p-4">
          <div className="flex items-end gap-1">
            <TextField label={`Module ${index + 1}`} className="flex-1" value={module.title} onChange={(event) => update(module.id, { title: event.target.value })} />
            <Button variant="ghost" size="icon" aria-label="Move up" disabled={index === 0} onClick={() => onChange(moveItem(modules, index, index - 1))}>
              <ArrowUp size={18} />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Move down" disabled={index === modules.length - 1} onClick={() => onChange(moveItem(modules, index, index + 1))}>
              <ArrowDown size={18} />
            </Button>
            <Button variant="ghost" size="icon" aria-label={`Remove module ${index + 1}`} onClick={() => onChange(modules.filter((item) => item.id !== module.id))}>
              <Trash size={18} />
            </Button>
          </div>
          <Field label="Topics" hint="One on each line.">
            {(field) => (
              <Textarea {...field} value={module.topics.join("\n")} onChange={(event) => update(module.id, { topics: event.target.value.split("\n") })} />
            )}
          </Field>
        </div>
      ))}
      <Button variant="outline" className="justify-self-start" onClick={() => onChange([...modules, { id: newRowId(), title: "", topics: [] }])}>
        <Plus size={18} weight="bold" /> Add module
      </Button>
    </div>
  );
}
