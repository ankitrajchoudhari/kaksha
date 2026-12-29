"use client";

import { Star } from "@phosphor-icons/react";
import Link from "next/link";
import { SubjectPicture } from "@/components/art/subject-picture";
import { SectionTitle } from "@/components/layout/page";
import { ButtonLink } from "@/components/ui/button";
import { Empty, Load } from "@/components/ui/states";
import { CourseStatusTag } from "@/components/ui/tag";
import { useData } from "@/data/hooks";
import { canJoin } from "@/domain/schedule";
import { PromoCarousel } from "@/features/promotions/promo-carousel";
import { formatDateTime, formatTime } from "@/lib/format";
import { AttendanceBar } from "./attendance-bar";
import { JoinButton } from "./join-control";

export function Dashboard() {
  const query = useData("learning.dashboard", undefined, { refreshEvery: 60_000 });
  return (
    <Load query={query}>
      {({ courses, upNext }) =>
        courses.length === 0 ? (
          <>
            <PromoCarousel placement="dashboard" className="mb-10 md:mb-12" />
            <Empty title="You're not in a class yet" action={<ButtonLink href="/courses">See workshops</ButtonLink>}>
              Pick a workshop and it shows up here with your next class at the top.
            </Empty>
          </>
        ) : (
          <>
            {upNext?.next && (
              <section aria-labelledby="up-next" className="relative mb-12 grid items-center gap-6 overflow-hidden rounded-2xl bg-brand-deep p-6 text-chalk sm:p-9 md:grid-cols-[1fr_auto]">
                <div className="relative">
                  <p id="up-next" className="inline-flex items-center gap-2 text-sm font-semibold text-chalk-soft md:text-base">
                    {upNext.next.phase === "live" && <span className="size-2 animate-pulse-dot rounded-full bg-ribbon" />}
                    {upNext.next.phase === "live" ? `On now, until ${formatTime(upNext.next.endsAt)}` : `Next class: ${formatDateTime(upNext.next.startsAt)}`}
                  </p>
                  <h2 className="mt-2 text-2xl md:text-[2rem]">{upNext.next.title}</h2>
                  <p className="mt-2 text-chalk-soft md:text-lg">{upNext.title}</p>
                </div>
                <div className="relative">
                  {canJoin(upNext.next.phase) ? (
                    <JoinButton session={upNext.next} large />
                  ) : (
                    <ButtonLink href={`/learn/${upNext.slug}`} variant="outline" size="lg">
                      Open workshop room
                    </ButtonLink>
                  )}
                </div>
              </section>
            )}
            {/* The class to join comes first; offers come after it, never in its way. */}
            <PromoCarousel placement="dashboard" className="mb-10 md:mb-12" />
            <SectionTitle>Your workshops</SectionTitle>
            <ul className="grid gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-1">
              {courses.map((course) => (
                <li key={course.id} className="surface lift relative grid grid-cols-[4rem_1fr] items-center gap-x-4 gap-y-4 p-4 md:p-5 lg:grid-cols-[5.5rem_1fr_19rem] lg:gap-x-6">
                  <div className="relative h-16 overflow-hidden rounded-xl lg:h-20">
                    <SubjectPicture category={course.category} cover={course.coverUrl} sizes="160px" />
                  </div>
                  <div>
                    <h3 className="text-lg md:text-xl">
                      <Link href={`/learn/${course.slug}`} className="after:absolute after:inset-0 transition-colors hover:text-brand">
                        {course.title}
                      </Link>
                    </h3>
                    <div className="mt-1 text-sm text-muted">{course.next ? `Next: ${formatDateTime(course.next.startsAt)}` : <CourseStatusTag status={course.status} />}</div>
                  </div>
                  <div className="col-span-2 lg:col-span-1">
                    <AttendanceBar progress={course.progress} />
                    {course.feedback.open && !course.feedback.mine && (
                      <Link href={`/learn/${course.slug}#feedback`} className="relative mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-brand underline underline-offset-4">
                        <Star size={16} weight="fill" className="text-star" /> Tell us how it was
                      </Link>
                    )}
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
