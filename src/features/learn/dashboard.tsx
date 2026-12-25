"use client";

import Link from "next/link";
import { CourseArt } from "@/components/art/course-art";
import { SectionTitle } from "@/components/layout/page";
import { ButtonLink } from "@/components/ui/button";
import { Empty, Load } from "@/components/ui/states";
import { CourseStatusTag } from "@/components/ui/tag";
import { useData } from "@/data/hooks";
import { canJoin } from "@/domain/schedule";
import { formatDateTime, formatTime } from "@/lib/format";
import { AttendanceBar } from "./attendance-bar";
import { JoinButton } from "./join-control";

export function Dashboard() {
  const query = useData("learning.dashboard", undefined, { refreshEvery: 60_000 });
  return (
    <Load query={query}>
      {({ courses, upNext }) =>
        courses.length === 0 ? (
          <Empty title="You're not in a class yet" action={<ButtonLink href="/courses">See courses</ButtonLink>}>
            Pick a course and it shows up here with your next class at the top.
          </Empty>
        ) : (
          <>
            {upNext?.next && (
              <section aria-labelledby="up-next" className="mb-14 grid items-center gap-6 rounded-lg bg-board p-7 text-chalk sm:p-9 md:grid-cols-[1fr_auto]">
                <div>
                  <p id="up-next" className="text-lg text-[#f7cf6d]">
                    {upNext.next.phase === "live" ? `On now, until ${formatTime(upNext.next.endsAt)}` : `Next class: ${formatDateTime(upNext.next.startsAt)}`}
                  </p>
                  <h2 className="mt-2 text-4xl">{upNext.next.title}</h2>
                  <p className="mt-2 text-lg text-chalk/85">{upNext.title}</p>
                </div>
                {canJoin(upNext.next.phase) ? (
                  <JoinButton session={upNext.next} large />
                ) : (
                  <ButtonLink href={`/learn/${upNext.slug}`} variant="outline" size="lg">
                    Open course room
                  </ButtonLink>
                )}
              </section>
            )}
            <SectionTitle>Your courses</SectionTitle>
            <ul className="border-t-2 border-ink/80">
              {courses.map((course) => (
                <li key={course.id} className="relative grid grid-cols-[5rem_1fr] items-center gap-x-6 gap-y-4 border-b border-line py-5 md:grid-cols-[6rem_1fr_19rem]">
                  <div className="h-20">
                    <CourseArt category={course.category} />
                  </div>
                  <div>
                    <h3 className="text-2xl">
                      <Link href={`/learn/${course.slug}`} className="after:absolute after:inset-0 hover:underline">
                        {course.title}
                      </Link>
                    </h3>
                    <div className="mt-1.5 text-muted">{course.next ? `Next: ${formatDateTime(course.next.startsAt)}` : <CourseStatusTag status={course.status} />}</div>
                  </div>
                  <div className="max-md:col-span-2">
                    <AttendanceBar progress={course.progress} />
                  </div>
                </li>
              ))}
            </ul>
          </>
        )
      }
    </Load>
  );
}
