"use client";

import Link from "next/link";
import { useState } from "react";
import { Coins } from "@/components/art/coin";
import { Button, ButtonLink } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { ReasonDialog } from "@/components/ui/reason-dialog";
import { Load } from "@/components/ui/states";
import { CourseStatusTag } from "@/components/ui/tag";
import { COURSE_STATUS } from "@/config/catalog";
import { useCommand, useData, useMe } from "@/data/hooks";
import { can } from "@/domain/permissions";
import { formatDate, formatDateTime } from "@/lib/format";
import { AdminTitle } from "./admin-shell";

export function Approvals() {
  const query = useData("admin.courses", undefined);
  return (
    <>
      <AdminTitle intro="Nothing is public until you approve it.">Approvals</AdminTitle>
      <Load query={query}>
        {(courses) => (
          <DataTable
            caption="Courses waiting for approval"
            rows={courses.filter((course) => course.status === "submitted")}
            rowKey={(row) => row.id}
            empty="Nothing is waiting. You'll get an email when an instructor submits a course."
            columns={[
              { header: "Course", cell: (row) => <span className="font-semibold">{row.title}</span> },
              { header: "Instructor", cell: (row) => row.instructors.join(", ") },
              { header: "Sent", cell: (row) => (row.submittedAt ? formatDateTime(row.submittedAt) : "") },
              { header: "Price", numeric: true, cell: (row) => <Coins amount={row.priceCoins} size={16} /> },
              { header: "Action", cell: (row) => <ButtonLink size="sm" href={`/admin/approvals/${row.id}`}>Review</ButtonLink> },
            ]}
          />
        )}
      </Load>
    </>
  );
}

export function AllCourses() {
  const query = useData("admin.courses", undefined);
  const user = useMe().data?.user;
  const [cancelling, setCancelling] = useState<{ id: string; title: string; learners: number } | null>(null);
  const cancel = useCommand("admin.cancelCourse", { success: "Course cancelled and coins returned", onDone: () => setCancelling(null) });
  return (
    <>
      <AdminTitle>Courses</AdminTitle>
      <Load query={query}>
        {(courses) => (
          <DataTable
            caption="All courses"
            rows={courses}
            rowKey={(row) => row.id}
            empty="No courses yet."
            exportAs="courses"
            columns={[
              {
                header: "Course",
                value: (row) => row.title,
                cell: (row) => (
                  <Link className="font-semibold underline-offset-4 hover:underline" href={`/courses/${row.slug}`}>
                    {row.title || "Untitled course"}
                  </Link>
                ),
              },
              { header: "Status", value: (row) => COURSE_STATUS[row.status].label, cell: (row) => <CourseStatusTag status={row.status} /> },
              { header: "Instructor", value: (row) => row.instructors.join(", "), cell: (row) => row.instructors.join(", ") },
              { header: "Starts", value: (row) => (row.startsAt ? formatDate(row.startsAt) : ""), cell: (row) => <span className="whitespace-nowrap">{row.startsAt ? formatDate(row.startsAt) : ""}</span> },
              { header: "Learners", numeric: true, value: (row) => row.learners, cell: (row) => row.learners },
              { header: "Coins", numeric: true, value: (row) => row.priceCoins, cell: (row) => <Coins amount={row.priceCoins} size={16} /> },
              {
                header: "Action",
                cell: (row) =>
                  row.status === "approved" && can(user, "manage_money") ? (
                    <Button size="sm" variant="outline" onClick={() => setCancelling(row)}>
                      Cancel course
                    </Button>
                  ) : null,
              },
            ]}
          />
        )}
      </Load>
      <ReasonDialog
        open={cancelling !== null}
        onOpenChange={(open) => !open && setCancelling(null)}
        title={`Cancel ${cancelling?.title ?? ""}?`}
        description={`${cancelling?.learners ?? 0} learners lose their place and get back the coins they paid. This can't be undone.`}
        action="Cancel course and return coins"
        danger
        busy={cancel.isPending}
        onConfirm={(reason) => cancelling && cancel.mutate({ id: cancelling.id, reason })}
      />
    </>
  );
}
