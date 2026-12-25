"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Coins } from "@/components/art/coin";
import { CourseArt } from "@/components/art/course-art";
import { Button, ButtonLink } from "@/components/ui/button";
import { Load, Skeleton } from "@/components/ui/states";
import { CourseStatusTag } from "@/components/ui/tag";
import { CATEGORIES } from "@/config/catalog";
import { useData, useMe } from "@/data/hooks";
import { formatDateRange, formatTimeRange, formatWeekday, plural } from "@/lib/format";
import type { CoursePage } from "@/services/catalog";
import { EnrollDialog } from "./enroll-dialog";
import { ShareButtons } from "./share-buttons";
import { usePartnerCode } from "./use-partner-code";

export function CourseDetails({ slug }: { slug: string }) {
  const course = useData("catalog.course", { slug });
  const site = useData("site.info", undefined);
  return (
    <main id="main" className="pb-24">
      <Load query={course} skeleton={<div className="container-page py-12"><Skeleton className="h-150" /></div>}>
        {(data) => <Details course={data} memoryDays={site.data?.partnerCodeMemoryDays ?? 0} />}
      </Load>
    </main>
  );
}

function Details({ course, memoryDays }: { course: CoursePage; memoryDays: number }) {
  const facts = [
    ["Subject", CATEGORIES[course.category].label],
    ["Level", course.level],
    ["Language", course.language],
    ["Classes", `${course.sessionCount}, ${plural(course.totalHours, "hour")} in all`],
    ["CPE credits", String(course.cpeCredits)],
  ];
  return (
    <>
      <div className="border-b-[6px] border-board bg-wall">
        <div className="container-page grid items-center gap-8 py-10 md:grid-cols-[1fr_20rem] lg:grid-cols-[1fr_24rem]">
          <div>
            {course.status !== "approved" && (
              <div className="mb-4">
                <CourseStatusTag status={course.status} />
              </div>
            )}
            <h1>{course.title}</h1>
            <p className="mt-4 max-w-xl text-xl leading-snug text-muted">{course.summary}</p>
            <p className="mt-5 text-lg">
              Taught by {course.instructors.join(" and ")}
              {course.startsAt && course.endsAt && <>, {formatDateRange(course.startsAt, course.endsAt)}</>}
            </p>
          </div>
          <div className="h-44 md:h-64">
            <CourseArt category={course.category} />
          </div>
        </div>
      </div>

      <div className="container-page grid gap-12 pt-10 md:grid-cols-[1fr_20rem] lg:grid-cols-[1fr_24rem]">
        <div className="min-w-0 max-md:order-2">
          <p className="max-w-prose text-xl leading-relaxed">{course.description}</p>
          {course.prerequisites && (
            <p className="mt-5 max-w-prose">
              <strong>Before you join:</strong> {course.prerequisites}
            </p>
          )}

          <h2 className="mb-4 mt-12 text-[1.75rem]">Syllabus</h2>
          <ol className="border-t-2 border-ink/80">
            {course.modules.map((module, index) => (
              <li key={module.id} className="grid gap-x-6 gap-y-1 border-b border-line py-4 sm:grid-cols-[14rem_1fr]">
                <h3>
                  {index + 1}. {module.title}
                </h3>
                <ul className="list-disc space-y-0.5 pl-5 marker:text-muted">
                  {module.topics.map((topic) => (
                    <li key={topic}>{topic}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>

          <h2 className="mb-4 mt-12 text-[1.75rem]">Class dates</h2>
          <ul className="border-t-2 border-ink/80">
            {course.sessions.map((session) => (
              <li key={session.id} className="grid grid-cols-[1fr_auto] gap-x-4 border-b border-line py-3 sm:grid-cols-[9rem_1fr_auto]">
                <span className="font-semibold">{formatWeekday(session.startsAt)}</span>
                <span className="max-sm:order-3 max-sm:col-span-2 max-sm:text-muted">{session.title}</span>
                <span className="tabular whitespace-nowrap text-muted">{formatTimeRange(session.startsAt, session.endsAt)}</span>
              </li>
            ))}
          </ul>
        </div>

        <aside className="max-md:order-1">
          <div className="grid gap-5 md:sticky md:top-24">
            <EnrollBox course={course} memoryDays={memoryDays} />
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5">
              {facts.map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-muted">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <ShareButtons path={`/courses/${course.slug}`} text={course.title} />
          </div>
        </aside>
      </div>
    </>
  );
}

function EnrollBox({ course, memoryDays }: { course: CoursePage; memoryDays: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const me = useMe();
  const [open, setOpen] = useState(false);
  const [code, setCode] = usePartnerCode(course.id, memoryDays);
  const quote = useData("enrollment.quote", { courseId: course.id, code });
  const price = quote.data;
  const signedIn = Boolean(me.data?.user);
  const full = course.seatsLeft === 0;

  function start() {
    if (signedIn) setOpen(true);
    else router.push(`/login?next=${encodeURIComponent(pathname)}`);
  }

  return (
    <div className="rounded-lg border-2 border-ink p-5">
      <div className="flex items-baseline gap-3">
        <Coins amount={price?.price ?? course.priceCoins} size={34} className="items-center text-4xl font-bold leading-none" />
        {price?.codeApplied && (
          <s className="text-xl text-muted">
            <span className="sr-only">Usual price </span>
            {price.listPrice}
          </s>
        )}
      </div>
      {price?.codeApplied && <p className="mt-2 font-semibold text-board">Partner price, {price.discountPercent}% off</p>}
      {price?.codeNote && <p className="mt-2 text-muted">{price.codeNote} You&apos;ll see the usual price.</p>}
      <div className="mt-5 grid">
        {course.enrolled ? (
          <ButtonLink href={`/learn/${course.slug}`} size="lg">
            Open your course room
          </ButtonLink>
        ) : course.status !== "approved" ? (
          <p className="font-semibold">{course.status === "submitted" || course.status === "draft" ? "Not published yet" : "This course has finished"}</p>
        ) : full ? (
          <Button size="lg" disabled>
            Full
          </Button>
        ) : signedIn && price && !price.canAfford ? (
          <>
            <ButtonLink href={`/wallet?next=${pathname}`} variant="coin" size="lg">
              Recharge your wallet
            </ButtonLink>
            <p className="mt-3 text-muted">You have {price.balance} coins and need {price.shortBy} more.</p>
          </>
        ) : (
          <Button size="lg" onClick={start}>
            Enrol
          </Button>
        )}
      </div>
      {course.status === "approved" && !course.enrolled && !full && course.seatsLeft !== null && (
        <p className="mt-3 text-muted">{plural(course.seatsLeft, "seat")} left</p>
      )}
      {open && <EnrollDialog course={course} code={code} onCodeChange={setCode} open={open} onOpenChange={setOpen} />}
    </div>
  );
}
