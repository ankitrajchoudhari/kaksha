"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Dialog } from "@/components/ui/dialog";
import { TextField } from "@/components/ui/field";
import { Load } from "@/components/ui/states";
import { Tag } from "@/components/ui/tag";
import { useCommand, useData, useMe } from "@/data/hooks";
import { can } from "@/domain/permissions";
import { formatDate, formatDateTime } from "@/lib/format";
import { AdminTitle } from "./admin-shell";

export function Sessions() {
  const query = useData("admin.sessions", undefined);
  const canEdit = can(useMe().data?.user, "manage_settings");
  const [editing, setEditing] = useState<{ id: string; title: string; meetLink: string } | null>(null);
  const save = useCommand("admin.setMeetLink", { success: "Meet link saved", onDone: () => setEditing(null) });
  return (
    <>
      <AdminTitle intro="Learners never see these Meet links. They join through their own personal link.">Classes and recordings</AdminTitle>
      <Load query={query}>
        {(sessions) => (
          <DataTable
            caption="Classes of published workshops"
            rows={sessions}
            rowKey={(row) => row.id}
            empty="No classes are scheduled."
            exportAs="classes"
            columns={[
              { header: "When", value: (row) => formatDateTime(row.startsAt), cell: (row) => <span className="whitespace-nowrap">{formatDateTime(row.startsAt)}</span> },
              {
                header: "Class",
                value: (row) => `${row.course}: ${row.title}`,
                cell: (row) => (
                  <>
                    <span className="block font-semibold">{row.title}</span>
                    <span className="text-muted">{row.course}</span>
                  </>
                ),
              },
              {
                header: "Recording",
                value: (row) => row.recording?.status ?? "",
                cell: (row) =>
                  row.recording?.status === "ready" ? `Until ${formatDate(row.recording.availableUntil)}` : row.recording ? "Deleted" : row.ended ? <Tag tone="warn">Missing</Tag> : "",
              },
              {
                header: "Meet link",
                cell: (row) =>
                  row.ended || !canEdit ? null : (
                    <Button size="sm" variant="outline" onClick={() => setEditing(row)}>
                      {row.meetLink ? "Change" : "Add"}
                    </Button>
                  ),
              },
            ]}
          />
        )}
      </Load>
      {editing && (
        <Dialog open onOpenChange={(open) => !open && setEditing(null)} title={`Meet link for ${editing.title}`}>
          <form
            className="grid gap-5"
            onSubmit={(event) => {
              event.preventDefault();
              save.mutate({ sessionId: editing.id, meetLink: editing.meetLink });
            }}
          >
            <TextField label="Google Meet link" type="url" required value={editing.meetLink} onChange={(event) => setEditing({ ...editing, meetLink: event.target.value })} />
            <Button type="submit" busy={save.isPending}>
              Save link
            </Button>
          </form>
        </Dialog>
      )}
    </>
  );
}
