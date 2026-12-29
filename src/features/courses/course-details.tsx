"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { Coins } from "@/components/art/coin";
import { SubjectPicture } from "@/components/art/subject-picture";
import { Button, ButtonLink } from "@/components/ui/button";
import { Load, Skeleton } from "@/components/ui/states";
import { CourseStatusTag } from "@/components/ui/tag";
import { CoursePrice, OldPrice } from "@/components/ui/course-price";
import { Stars } from "@/components/ui/stars";
import { COMPANY } from "@/config/brand";
import { CATEGORIES } from "@/config/catalog";
import { useData, useMe } from "@/data/hooks";
import { formatDate, formatDateRange, formatTimeRange, formatWeekday, plural } from "@/lib/format";
import type { CoursePage } from "@/services/catalog";
import { AddToCart } from "@/features/cart/add-to-cart";
import { JsonLd } from "@/components/layout/json-ld";
import { courseFacts } from "./course-facts";
import { EnrollDialog } from "./enroll-dialog";
import { Reviews } from "@/features/home/reviews";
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
      {course.data && <Reviews courseId={course.data.id} />}
    </main>
  );
}

function Details({ course, memoryDays }: { course: CoursePage; memoryDays: number }) {
  // The server names the page before it knows every course, so the page sets its own title too.
  useEffect(() => {
    document.title = `${course.seo.title} | ${COMPANY}`;
  }, [course.seo.title]);
  const facts = [
    ["Subject", CATEGORIES[course.category].label],
    ["Level", course.level],
    ["Language", course.language],
    ["Classes", `${course.sessionCount}, ${plural(course.totalHours, "hour")} in all`],
    ["CPE credits", String(course.cpeCredits)],
  ];
  return (
    <>
      <JsonLd data={courseFacts(course)} />
      <div className="relative overflow-hidden border-b border-line bg-wall" style={{ "--accent": CATEGORIES[course.category].color } as CSSProperties}>
        <div className="container-page relative grid items-center gap-8 py-8 md:grid-cols-[1fr_16rem] md:py-12 lg:grid-cols-[1fr_24rem] lg:py-16">
          <div>
            <p className="eyebrow text-[var(--accent)]">
              {CATEGORIES[course.category].label} · {course.level}
            </p>
            {course.status !== "approved" && (
              <div className="mb-4">
                <CourseStatusTag status={course.status} />
              </div>
            )}
            <h1 className="mt-3">{course.title}</h1>
            <p className="mt-4 max-w-xl text-lg leading-snug text-muted md:text-xl">{course.summary}</p>
            {course.rating && (
              <p className="mt-4 flex items-center gap-2 text-sm text-muted">
                <Stars value={course.rating.average} /> {course.rating.average} from {plural(course.rating.count, "learner")}
              </p>
            )}
            <p className="mt-5 text-base font-medium md:text-base">
              Taught by {course.instructors.join(" and ")}
              {course.startsAt && course.endsAt && <>, {formatDateRange(course.startsAt, course.endsAt)}</>}
            </p>
          </div>
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl md:aspect-square lg:aspect-[4/3]">
            <SubjectPicture category={course.category} cover={course.coverUrl} sizes="(min-width:1024px) 520px, 100vw" />
          </div>
        </div>
      </div>

      <div className="container-page grid gap-10 pt-8 md:grid-cols-[1fr_17rem] md:gap-10 md:pt-10 lg:grid-cols-[1fr_24rem] lg:gap-14">
        <div className="min-w-0 max-md:order-2">
          <p className="max-w-prose text-lg leading-relaxed md:text-xl">{course.description}</p>
          {course.prerequisites && (
            <p className="mt-6 max-w-prose rounded-xl border-l-4 border-accent bg-accent-pale px-4 py-3 text-base">
              <strong>Before you join:</strong> {course.prerequisites}
            </p>
          )}

          <h2 className="mb-5 mt-12 text-[1.5rem] md:text-[1.75rem]">Syllabus</h2>
          <ol className="grid gap-3">
            {course.modules.map((module, index) => (
              <li key={module.id} className="surface grid gap-x-6 gap-y-2 p-4 sm:grid-cols-[14rem_1fr] md:p-5">
                <h3 className="flex gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-brand/10 font-display text-sm font-semibold text-accent">{index + 1}</span>
                  {module.title}
                </h3>
                <ul className="list-disc space-y-0.5 pl-5 text-base text-muted marker:text-accent/50 max-sm:pl-15">
                  {module.topics.map((topic) => (
                    <li key={topic}>{topic}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>

          <h2 className="mb-5 mt-12 text-[1.5rem] md:text-[1.75rem]">Class dates</h2>
          <ul className="surface divide-y divide-line overflow-hidden">
            {course.sessions.map((session) => (
              <li key={session.id} className="grid grid-cols-[1fr_auto] gap-x-4 px-4 py-3.5 transition-colors hover:bg-canvas sm:grid-cols-[9rem_1fr_auto] md:px-5">
                <span className="font-semibold">{formatWeekday(session.startsAt)}</span>
                <span className="max-sm:order-3 max-sm:col-span-2 max-sm:text-muted">{session.title}</span>
                <span className="tabular whitespace-nowrap text-sm text-muted">{formatTimeRange(session.startsAt, session.endsAt)}</span>
              </li>
            ))}
          </ul>
        </div>

        <aside className="max-md:order-1">
          <div className="grid gap-5 md:sticky md:top-24">
            <EnrollBox course={course} memoryDays={memoryDays} />
            <dl className="surface grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 p-5 text-base">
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
      <PhoneEnrollBar course={course} />
    </>
  );
}

const ENROL_BOX_ID = "enrol";

/** True while the element with this id is off screen. */
function useOffScreen(id: string) {
  const [off, setOff] = useState(false);
  useEffect(() => {
    const element = document.getElementById(id);
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setOff(!entry?.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, [id]);
  return off;
}

/**
 * Phones only: once the enrol box scrolls away, the price and a button stay above the tab bar.
 * The button takes you back to the box, which holds every enrolment rule.
 */
function PhoneEnrollBar({ course }: { course: CoursePage }) {
  const off = useOffScreen(ENROL_BOX_ID);
  const open = course.status === "approved" && !course.enrolled && course.seatsLeft !== 0;
  if (!open || !off) return null;
  return (
    <div className="fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-20 flex animate-rise items-center justify-between gap-3 rounded-2xl border border-line bg-paper/95 p-3 pl-4 shadow-lift backdrop-blur-xl md:hidden">
      <div className="min-w-0">
        <CoursePrice course={course} size={22} className="text-lg font-bold" />
        <p className="truncate text-xs text-muted">{course.title}</p>
      </div>
      <Button onClick={() => document.getElementById(ENROL_BOX_ID)?.scrollIntoView({ behavior: "smooth", block: "center" })}>Enrol</Button>
    </div>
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
    // Until we know who this is, don't send a signed-in person to the login page.
    if (me.data === undefined) return;
    if (signedIn) setOpen(true);
    else router.push(`/login?next=${encodeURIComponent(pathname)}`);
  }

  return (
    <div id={ENROL_BOX_ID} className="surface scroll-mt-24 p-5 md:p-6">
      <p className="eyebrow mb-2 text-muted">Price</p>
      <div className="flex items-baseline gap-3">
        <Coins amount={price?.price ?? course.offer?.price ?? course.priceCoins} size={34} className="items-center text-4xl font-bold leading-none" />
        {price?.discount && <OldPrice className="text-xl">{price.listPrice}</OldPrice>}
      </div>
      {price?.discount && <p className="mt-2 font-semibold text-[#14532d]">{price.discount}</p>}
      {price?.discount && course.offer?.endsAt && !price.codeApplied && <p className="mt-1 text-sm text-muted">Until {formatDate(course.offer.endsAt)}</p>}
      {price?.codeNote && <p className="mt-2 text-muted">{price.codeNote}</p>}
      <div className="mt-5 grid">
        {course.enrolled ? (
          <ButtonLink href={`/learn/${course.slug}`} size="lg">
            Open your workshop room
          </ButtonLink>
        ) : course.status !== "approved" ? (
          <p className="font-semibold">{course.status === "submitted" || course.status === "draft" ? "Not published yet" : "This workshop has finished"}</p>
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
      {course.status === "approved" && !course.enrolled && !full && <AddToCart slug={course.slug} className="mt-3 w-full" />}
      {course.status === "approved" && !course.enrolled && !full && course.seatsLeft !== null && (
        <p className="mt-3 text-center text-sm text-muted">{plural(course.seatsLeft, "seat")} left</p>
      )}
      {open && <EnrollDialog course={course} code={code} onCodeChange={setCode} open={open} onOpenChange={setOpen} />}
    </div>
  );
}
