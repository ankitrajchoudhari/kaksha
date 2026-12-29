"use client";

import { Check, FilmSlate, Minus, UploadSimple } from "@phosphor-icons/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { SectionTitle } from "@/components/layout/page";
import { WorkPage } from "@/components/layout/work-page";
import { Button } from "@/components/ui/button";
import { DataTable, type TableColumn } from "@/components/ui/data-table";
import { Load, Skeleton } from "@/components/ui/states";
import { Tag } from "@/components/ui/tag";
import { env } from "@/config/env";
import { useCommand, useData } from "@/data/hooks";
import type { EnrollmentSource } from "@/domain/types";
import { formatDate, formatDayMonth, formatTime, plural } from "@/lib/format";
import type { Roster as RosterData } from "@/services/teaching";
import { uploadRecording } from "./upload-recording";

const SOURCE_LABEL: Record<EnrollmentSource, string> = { paid: "Paid", partner: "Partner link", complimentary: "Free place" };

export function Roster({ id }: { id: string }) {
  const query = useData("teach.roster", { id });
  return (
    <Load query={query} skeleton={<div className="container-page py-12"><Skeleton className="h-150" /></div>}>
      {(roster) => (
        <WorkPage title={roster.title} intro={plural(roster.learners.length, "learner")}>
          <Recordings roster={roster} />
          <section className="mt-14">
            <SectionTitle>Attendance</SectionTitle>
            <AttendanceTable roster={roster} />
          </section>
        </WorkPage>
      )}
    </Load>
  );
}

function AttendanceTable({ roster }: { roster: RosterData }) {
  type Learner = RosterData["learners"][number];
  const columns: TableColumn<Learner>[] = [
    {
      header: "Learner",
      value: (row) => row.name,
      cell: (row) => (
        <>
          <span className="block font-semibold">{row.name}</span>
          <span className="text-muted">{row.email}</span>
        </>
      ),
    },
    { header: "Enrolled by", value: (row) => SOURCE_LABEL[row.source], cell: (row) => SOURCE_LABEL[row.source] },
    { header: "Joined", numeric: true, value: (row) => row.progress.percent, cell: (row) => `${row.progress.attended} of ${row.progress.total}` },
    ...roster.sessions.map((session): TableColumn<Learner> => ({
      header: formatDayMonth(session.startsAt),
      value: (row) => (row.joinedAt[session.id] ? "Joined" : session.phase === "ended" ? "Missed" : ""),
      cell: (row) => {
        const joined = row.joinedAt[session.id];
        if (joined) return <Check size={20} weight="bold" className="text-accent" aria-label={`Joined at ${formatTime(joined)}`} />;
        return session.phase === "ended" ? <Minus size={20} className="text-ribbon" aria-label="Missed" /> : null;
      },
    })),
  ];
  return (
    <DataTable
      caption="Attendance by learner and class"
      rows={roster.learners}
      columns={columns}
      rowKey={(row) => row.id}
      empty="Nobody has enrolled yet."
      exportAs={`attendance-${roster.title.toLowerCase().replaceAll(/\W+/g, "-")}`}
    />
  );
}

function Recordings({ roster }: { roster: RosterData }) {
  const picker = useRef<HTMLInputElement>(null);
  const [target, setTarget] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const add = useCommand("teach.addRecording", { success: "Recording added. Learners have been emailed." });

  async function upload(file: File | undefined) {
    if (!file || !target) return;
    setProgress(0);
    try {
      await uploadRecording(target, file, setProgress);
      add.mutate({ sessionId: target });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The upload didn't finish. Try again.");
    } finally {
      setProgress(null);
      setTarget(null);
    }
  }

  return (
    <section>
      <SectionTitle>Recordings</SectionTitle>
      <input
        ref={picker}
        type="file"
        accept="video/*"
        className="sr-only"
        tabIndex={-1}
        aria-label="Choose a recording"
        onChange={(event) => {
          void upload(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <ul className="border-t-2 border-ink/80">
        {roster.sessions.map((session) => (
          <li key={session.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-line py-3">
            <span className="w-16 font-semibold">{formatDayMonth(session.startsAt)}</span>
            <span className="min-w-40 flex-1">{session.title}</span>
            {session.recording?.status === "ready" && (
              <span className="flex items-center gap-2 text-muted">
                <FilmSlate size={20} weight="light" /> Until {formatDate(session.recording.availableUntil)}
              </span>
            )}
            {session.recording?.status === "expired" && <Tag>Deleted</Tag>}
            {!session.recording && session.phase === "ended" && (
              <Button
                variant="outline"
                size="sm"
                busy={progress !== null || add.isPending}
                onClick={() => {
                  setTarget(session.id);
                  picker.current?.click();
                }}
              >
                <UploadSimple size={18} /> {target === session.id && progress !== null ? `Uploading ${progress}%` : "Upload recording"}
              </Button>
            )}
            {session.phase === "live" && <Tag tone="live">Live now</Tag>}
          </li>
        ))}
      </ul>
      {env.isDemo && <p className="mt-3 text-muted">In the demo the file stays on your computer. Learners see a sample clip instead.</p>}
    </section>
  );
}
