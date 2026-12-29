"use client";

import Link from "next/link";
import { ArrowSquareOut, Plus } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Coins } from "@/components/art/coin";
import { Button, ButtonLink } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { ReasonDialog } from "@/components/ui/reason-dialog";
import { Load } from "@/components/ui/states";
import { SwitchField } from "@/components/ui/switch-field";
import { CourseStatusTag } from "@/components/ui/tag";
import { COURSE_STATUS } from "@/config/catalog";
import { useCommand, useData, useMe } from "@/data/hooks";
import { EDITABLE_STATUSES } from "@/domain/course-review";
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
            caption="Workshops waiting for approval"
            rows={courses.filter((course) => course.status === "submitted")}
            rowKey={(row) => row.id}
            empty="Nothing is waiting. You'll get an email when an instructor submits a workshop."
            columns={[
              { header: "Workshop", cell: (row) => <span className="font-semibold">{row.title}</span> },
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
  const router = useRouter();
  const create = useCommand("teach.create", { onDone: ({ id }) => router.push(`/admin/courses/${id}`) });
  const setBanner = useCommand("admin.setCourseBanner", { success: "Home banner updated" });
  const mayEdit = can(user, "review_courses");
  const [cancelling, setCancelling] = useState<{ id: string; title: string; learners: number } | null>(null);
  const cancel = useCommand("admin.cancelCourse", { success: "Workshop cancelled and coins returned", onDone: () => setCancelling(null) });
  return (
    <>
      <AdminTitle
        intro="Add a workshop with its picture, price and dates, and choose which ones are on the home banner."
        action={
          mayEdit && (
            <Button busy={create.isPending} onClick={() => create.mutate()}>
              <Plus size={18} weight="bold" /> New workshop
            </Button>
          )
        }
      >
        Workshops
      </AdminTitle>
      <Load query={query}>
        {(courses) => (
          <DataTable
            caption="All workshops"
            rows={courses}
            rowKey={(row) => row.id}
            empty="No workshops yet."
            exportAs="courses"
            columns={[
              {
                header: "Workshop",
                value: (row) => row.title,
                cell: (row) => (
                  <div className="min-w-48">
                    {mayEdit ? (
                      <Link className="font-semibold transition-colors hover:text-brand" href={`/admin/courses/${row.id}`}>
                        {row.title || "Untitled workshop"}
                      </Link>
                    ) : (
                      <span className="font-semibold">{row.title || "Untitled workshop"}</span>
                    )}
                    {row.status === "approved" && (
                      <a href={`/courses/${row.slug}`} target="_blank" className="mt-1 flex w-fit items-center gap-1 text-sm text-muted underline underline-offset-4 hover:text-ink">
                        On the site <ArrowSquareOut size={14} />
                      </a>
                    )}
                  </div>
                ),
              },
              { header: "Status", value: (row) => COURSE_STATUS[row.status].label, cell: (row) => <CourseStatusTag status={row.status} /> },
              { header: "Instructor", value: (row) => row.instructors.join(", "), cell: (row) => row.instructors.join(", ") },
              { header: "Starts", value: (row) => (row.startsAt ? formatDate(row.startsAt) : ""), cell: (row) => <span className="whitespace-nowrap">{row.startsAt ? formatDate(row.startsAt) : ""}</span> },
              { header: "Learners", numeric: true, value: (row) => row.learners, cell: (row) => row.learners },
              { header: "Coins", numeric: true, value: (row) => row.priceCoins, cell: (row) => <Coins amount={row.priceCoins} size={16} /> },
              ...(can(user, "manage_promotions")
                ? [
                    {
                      header: "Home banner",
                      cell: (row: (typeof courses)[number]) =>
                        row.status === "approved" && (
                          <SwitchField hideLabel label={`${row.title} on the home banner`} checked={row.onBanner} onChange={(on) => setBanner.mutate({ courseId: row.id, on })} />
                        ),
                    },
                  ]
                : []),
              {
                header: "Action",
                cell: (row) => (
                  <div className="flex gap-2">
                    {mayEdit && row.status !== "submitted" && (
                      <ButtonLink size="sm" variant="outline" href={`/admin/courses/${row.id}`}>
                        Edit
                      </ButtonLink>
                    )}
                    {mayEdit && row.status === "submitted" && (
                      <ButtonLink size="sm" href={`/admin/approvals/${row.id}`}>
                        Review
                      </ButtonLink>
                    )}
                    {mayEdit && !EDITABLE_STATUSES.includes(row.status) && row.status !== "submitted" && (
                      <ButtonLink size="sm" variant="outline" href={`/admin/courses/${row.id}/roster`}>
                        Learners
                      </ButtonLink>
                    )}
                    {row.status === "approved" && can(user, "manage_money") && (
                      <Button size="sm" variant="ghost" className="text-ribbon" onClick={() => setCancelling(row)}>
                        Cancel
                      </Button>
                    )}
                  </div>
                ),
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
        action="Cancel workshop and return coins"
        danger
        busy={cancel.isPending}
        onConfirm={(reason) => cancelling && cancel.mutate({ id: cancelling.id, reason })}
      />
    </>
  );
}
