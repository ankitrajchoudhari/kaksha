"use client";

import { useState } from "react";
import { toast } from "sonner";
import { SectionTitle } from "@/components/layout/page";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Field, Textarea, TextField } from "@/components/ui/field";
import { Load } from "@/components/ui/states";
import { useCommand, useData } from "@/data/hooks";
import { formatDate, plural } from "@/lib/format";
import { AdminTitle } from "./admin-shell";
import { CourseSelect } from "./course-select";

export function FreePlaces() {
  const query = useData("admin.grants", undefined);
  const [courseId, setCourseId] = useState("");
  const [emails, setEmails] = useState("");
  const [reason, setReason] = useState("");
  const grant = useCommand("enrollment.grant", {
    onDone: ({ enrolled, invited, skipped }) => {
      setEmails("");
      const skippedNote = skipped ? `, ${skipped} already had a place` : "";
      toast.success(`${enrolled} enrolled, ${plural(invited, "invite")} sent${skippedNote}`);
    },
  });
  return (
    <>
      <AdminTitle intro="No coins are charged. People without an account get an invite and are enrolled when they sign up.">Free places</AdminTitle>
      <form
        className="mb-14 grid max-w-2xl gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          grant.mutate({ courseId, emails: emails.split(/[\s,;]+/), reason });
        }}
      >
        <CourseSelect value={courseId} onChange={setCourseId} />
        <Field label="Email addresses" hint="One or many. You can paste a column from a spreadsheet.">
          {(field) => <Textarea {...field} required value={emails} onChange={(event) => setEmails(event.target.value)} />}
        </Field>
        <TextField label="Reason" required value={reason} onChange={(event) => setReason(event.target.value)} />
        <Button type="submit" className="justify-self-start" busy={grant.isPending}>
          Give free places
        </Button>
      </form>
      <SectionTitle>Given so far</SectionTitle>
      <Load query={query}>
        {(grants) => (
          <DataTable
            caption="Free places"
            rows={grants}
            rowKey={(row) => row.id}
            empty="None yet."
            exportAs="free-places"
            columns={[
              { header: "Email", value: (row) => row.email, cell: (row) => row.email },
              { header: "Workshop", value: (row) => row.course, cell: (row) => row.course },
              { header: "Reason", value: (row) => row.reason, cell: (row) => row.reason },
              { header: "Given by", value: (row) => row.by, cell: (row) => row.by },
              { header: "Date", value: (row) => formatDate(row.createdAt), cell: (row) => formatDate(row.createdAt) },
              { header: "State", value: (row) => (row.claimedAt ? "Enrolled" : "Invited"), cell: (row) => (row.claimedAt ? "Enrolled" : "Invited") },
            ]}
          />
        )}
      </Load>
    </>
  );
}
