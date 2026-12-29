"use client";

import { Plus } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Coins } from "@/components/art/coin";
import { SubjectPicture } from "@/components/art/subject-picture";
import { Page } from "@/components/layout/page";
import { Button, ButtonLink } from "@/components/ui/button";
import { Empty, Load } from "@/components/ui/states";
import { CourseStatusTag } from "@/components/ui/tag";
import { EDITABLE_STATUSES } from "@/domain/course-review";
import { useCommand, useData } from "@/data/hooks";
import { formatDateRange, plural } from "@/lib/format";

export function MyCourses() {
  const router = useRouter();
  const query = useData("teach.courses", undefined);
  const create = useCommand("teach.create", { onDone: ({ id }) => router.push(`/teach/courses/${id}`) });
  return (
    <Page
      title="Teaching"
      intro="Write a workshop, send it for approval, then find your learners and recordings here."
      action={
        <Button busy={create.isPending} onClick={() => create.mutate()}>
          <Plus size={18} weight="bold" /> New workshop
        </Button>
      }
    >
      <Load query={query}>
        {(courses) =>
          courses.length === 0 ? (
            <Empty title="No workshops yet">Start one with New workshop. Nobody sees it until you submit it and an admin approves it.</Empty>
          ) : (
            <ul className="border-t-2 border-ink/80">
              {courses.map((course) => (
                <li key={course.id} className="grid grid-cols-[4.5rem_1fr] items-center gap-x-6 gap-y-3 border-b border-line py-5 md:grid-cols-[5.5rem_1fr_auto]">
                  <div className="relative h-18 overflow-hidden rounded-lg">
                    <SubjectPicture category={course.category} cover={course.coverUrl} sizes="160px" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-2xl">
                        <Link href={`/teach/courses/${course.id}`} className="transition-colors hover:text-brand">
                          {course.title || "Untitled workshop"}
                        </Link>
                      </h2>
                      <CourseStatusTag status={course.status} />
                    </div>
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-5 text-muted">
                      {course.startsAt && course.endsAt && <span>{formatDateRange(course.startsAt, course.endsAt)}</span>}
                      <span>{plural(course.learners, "learner")}</span>
                      <Coins amount={course.priceCoins} size={16} />
                    </p>
                    {course.reviewComment && EDITABLE_STATUSES.includes(course.status) && (
                      <p className="mt-2 border-l-4 border-accent pl-3">{course.reviewComment}</p>
                    )}
                  </div>
                  <div className="flex gap-2 max-md:col-start-2">
                    <ButtonLink href={`/teach/courses/${course.id}`} variant="outline" size="sm">
                      {EDITABLE_STATUSES.includes(course.status) ? "Edit" : "View"}
                    </ButtonLink>
                    {!EDITABLE_STATUSES.includes(course.status) && course.status !== "submitted" && (
                      <ButtonLink href={`/teach/courses/${course.id}/roster`} variant="outline" size="sm">
                        Learners and recordings
                      </ButtonLink>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )
        }
      </Load>
    </Page>
  );
}
