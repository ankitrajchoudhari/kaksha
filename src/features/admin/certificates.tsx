"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Dialog } from "@/components/ui/dialog";
import { TextField } from "@/components/ui/field";
import { ReasonDialog } from "@/components/ui/reason-dialog";
import { Load } from "@/components/ui/states";
import { Tag } from "@/components/ui/tag";
import { useCommand, useData, useMe } from "@/data/hooks";
import { can } from "@/domain/permissions";
import { formatDate } from "@/lib/format";
import { AdminTitle } from "./admin-shell";
import { CourseSelect } from "./course-select";

export function Certificates() {
  const query = useData("certificate.list", undefined);
  const allowed = can(useMe().data?.user, "manage_certificates");
  const [revoking, setRevoking] = useState<{ id: string; publicCode: string } | null>(null);
  const [issuing, setIssuing] = useState(false);
  const revoke = useCommand("certificate.revoke", { success: "Certificate revoked", onDone: () => setRevoking(null) });
  return (
    <>
      <AdminTitle intro="These are issued automatically after the last class." action={allowed && <Button onClick={() => setIssuing(true)}>Issue by hand</Button>}>
        Certificates
      </AdminTitle>
      <Load query={query}>
        {(certificates) => (
          <DataTable
            caption="Issued certificates"
            rows={certificates}
            rowKey={(row) => row.id}
            empty="None issued yet."
            exportAs="certificates"
            columns={[
              {
                header: "ID",
                value: (row) => row.publicCode,
                cell: (row) => (
                  <Link href={`/verify/${row.publicCode}`} className="tabular whitespace-nowrap font-semibold transition-colors hover:text-brand">
                    {row.publicCode}
                  </Link>
                ),
              },
              { header: "Name", value: (row) => row.namePrinted, cell: (row) => row.namePrinted },
              { header: "Workshop", value: (row) => row.courseTitle, cell: (row) => row.courseTitle },
              { header: "CPE", numeric: true, value: (row) => row.cpeCredits, cell: (row) => row.cpeCredits },
              { header: "Issued", value: (row) => formatDate(row.issuedAt), cell: (row) => <span className="whitespace-nowrap">{formatDate(row.issuedAt)}</span> },
              {
                header: "Status",
                value: (row) => row.status,
                cell: (row) => (row.status === "valid" ? <Tag tone="good">Valid</Tag> : <Tag tone="bad">Revoked: {row.revokeReason}</Tag>),
              },
              {
                header: "Action",
                cell: (row) =>
                  allowed && row.status === "valid" ? (
                    <Button size="sm" variant="outline" onClick={() => setRevoking(row)}>
                      Revoke
                    </Button>
                  ) : null,
              },
            ]}
          />
        )}
      </Load>
      <ReasonDialog
        open={revoking !== null}
        onOpenChange={(open) => !open && setRevoking(null)}
        title={`Revoke ${revoking?.publicCode ?? ""}?`}
        description="Anyone who checks this certificate will see that it was revoked."
        action="Revoke certificate"
        danger
        busy={revoke.isPending}
        onConfirm={(reason) => revoking && revoke.mutate({ id: revoking.id, reason })}
      />
      {issuing && <IssueDialog onClose={() => setIssuing(false)} />}
    </>
  );
}

function IssueDialog({ onClose }: { onClose: () => void }) {
  const [email, setEmail] = useState("");
  const [courseId, setCourseId] = useState("");
  const [reason, setReason] = useState("");
  const issue = useCommand("certificate.issue", { success: "Certificate issued", onDone: onClose });
  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      title="Issue by hand"
      description="For a learner who missed the attendance mark for a good reason, or whose certificate was revoked to correct a name."
    >
      <form
        className="grid gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          issue.mutate({ email, courseId, reason });
        }}
      >
        <CourseSelect value={courseId} onChange={setCourseId} statuses={["completed"]} />
        <TextField label="Learner's email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
        <TextField label="Reason" required value={reason} onChange={(event) => setReason(event.target.value)} />
        <Button type="submit" busy={issue.isPending}>
          Issue certificate
        </Button>
      </form>
    </Dialog>
  );
}
