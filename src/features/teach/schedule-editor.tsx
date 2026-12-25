"use client";

import { MagicWand, Plus, Trash } from "@phosphor-icons/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, NumberField, TextField } from "@/components/ui/field";
import { byStart, generateSchedule, totalHours } from "@/domain/schedule";
import { addMs, HOUR, hoursBetween, istDate, istTime, istToUtc } from "@/domain/time";
import type { CourseModule } from "@/domain/types";
import { formatWeekday, plural } from "@/lib/format";
import type { SessionDraft } from "@/services/teaching";

interface ScheduleEditorProps {
  startDate: string;
  endDate: string;
  modules: CourseModule[];
  sessions: SessionDraft[];
  onDatesChange: (dates: { startDate?: string; endDate?: string }) => void;
  onChange: (sessions: SessionDraft[]) => void;
}

/** Shares the modules out over the classes, so every class starts with a sensible title. */
const titleFor = (modules: CourseModule[], index: number, count: number) =>
  modules[Math.floor((index * modules.length) / count)]?.title || `Class ${index + 1}`;

export function ScheduleEditor({ startDate, endDate, modules, sessions, onDatesChange, onChange }: ScheduleEditorProps) {
  const [time, setTime] = useState("10:00");
  const [hours, setHours] = useState<number | null>(2);
  const canFill = Boolean(startDate && endDate && startDate <= endDate && time && hours && hours > 0);

  function fillWeekends() {
    const slots = generateSchedule({ startDate, endDate, time, durationHours: hours ?? 2 });
    onChange(slots.map((slot, index) => ({ ...slot, title: titleFor(modules, index, slots.length) })));
  }

  const update = (index: number, change: Partial<SessionDraft>) =>
    onChange(sessions.map((session, i) => (i === index ? { ...session, ...change } : session)));

  /** Moving a class keeps its length. */
  function reschedule(index: number, date: string, clock: string) {
    const session = sessions[index];
    if (!session || !date || !clock) return;
    const startsAt = istToUtc(date, clock);
    update(index, { startsAt, endsAt: addMs(startsAt, hoursBetween(session.startsAt, session.endsAt) * HOUR) });
  }

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <TextField label="First day" type="date" value={startDate} onChange={(event) => onDatesChange({ startDate: event.target.value })} />
        <TextField label="Last day" type="date" value={endDate} min={startDate} onChange={(event) => onDatesChange({ endDate: event.target.value })} />
        <TextField label="Start time (IST)" type="time" value={time} onChange={(event) => setTime(event.target.value)} />
        <NumberField label="Hours per class" min={0.5} max={8} step={0.5} value={hours} onChange={setHours} />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Button variant="outline" disabled={!canFill} onClick={fillWeekends}>
          <MagicWand size={18} weight="duotone" /> {sessions.length ? "Replace with every weekend" : "Add every Saturday and Sunday"}
        </Button>
        {sessions.length > 0 && (
          <span className="text-muted">
            {plural(sessions.length, "class", "classes")}, {plural(totalHours(sessions), "hour")}
          </span>
        )}
      </div>
      {sessions.length > 0 && (
        <ul className="border-t border-line">
          {sessions.map((session, index) => (
            <li key={index} className="grid grid-cols-[1fr_1fr_auto] items-center gap-2 border-b border-line py-2.5 sm:grid-cols-[1fr_10rem_8rem_5.5rem_auto]">
              <Input
                aria-label={`Title of the class on ${formatWeekday(session.startsAt)}`}
                className="max-sm:col-span-3"
                value={session.title}
                onChange={(event) => update(index, { title: event.target.value })}
              />
              <Input aria-label="Date" type="date" value={istDate(session.startsAt)} onChange={(event) => reschedule(index, event.target.value, istTime(session.startsAt))} />
              <Input aria-label="Start time" type="time" value={istTime(session.startsAt)} onChange={(event) => reschedule(index, istDate(session.startsAt), event.target.value)} />
              <span className="text-muted max-sm:hidden">{plural(hoursBetween(session.startsAt, session.endsAt), "hour")}</span>
              <Button variant="ghost" size="icon" aria-label={`Remove ${session.title}`} onClick={() => onChange(sessions.filter((_, i) => i !== index))}>
                <Trash size={18} />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <Button
        variant="ghost"
        className="justify-self-start"
        disabled={!startDate || !hours}
        onClick={() => {
          const startsAt = istToUtc(sessions.at(-1) ? istDate(sessions.at(-1)!.startsAt) : startDate, time || "10:00");
          onChange([...sessions, { title: `Class ${sessions.length + 1}`, startsAt, endsAt: addMs(startsAt, (hours ?? 2) * HOUR) }].toSorted(byStart));
        }}
      >
        <Plus size={18} weight="bold" /> Add one class
      </Button>
    </div>
  );
}
