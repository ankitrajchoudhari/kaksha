"use client";

import { ArrowRight } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { ShowFor } from "@/components/layout/session";
import { ButtonLink } from "@/components/ui/button";
import { Tilt } from "@/components/ui/tilt";
import { Skeleton } from "@/components/ui/states";
import { useData, useSession } from "@/data/hooks";
import { memberHome } from "@/features/auth/next-path";
import { heroHighlights } from "./highlights";
import { formatWeekday } from "@/lib/format";
import { useNow } from "@/lib/use-now";
import { NO_FILTERS } from "@/services/catalog-filters";

/** Shown no wider than about 1.6 times its own size, so it stays sharp. */
const HERO_IMAGE = { src: "/images/hero-lock.png", width: 305, height: 284 };

function useNextCourse() {
  const catalog = useData("catalog.list", NO_FILTERS);
  const now = useNow();
  const courses = catalog.data?.courses ?? [];
  const next = courses.find((course) => course.startsAt && now !== null && Date.parse(course.startsAt) > now);
  return { next, courseCount: courses.length, loaded: catalog.data !== undefined };
}

function useHighlights() {
  const site = useData("site.info", undefined).data;
  const { courseCount } = useNextCourse();
  if (!site) return [];
  return heroHighlights(courseCount, site);
}

/**
 * Phone: text, then the picture.
 * Tablet: text across the top with the numbers in a row, the picture wide below.
 * Desktop: text on the left, the picture floating on the right and leaning toward the pointer.
 */
export function Hero() {
  const { next, loaded } = useNextCourse();
  const highlights = useHighlights();
  const session = useSession();

  return (
    <section className="relative overflow-hidden bg-canvas">
      <div aria-hidden className="dot-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_70%_40%,black,transparent_70%)]" />
      {/* A cool glow behind the picture, taken from its own colours. */}
      <div
        aria-hidden
        className="absolute right-[-12%] top-1/2 size-[40rem] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(56_165_222/0.16),transparent_65%)] max-lg:top-[80%]"
      />

      <div className="container-page relative grid items-center gap-6 pb-12 pt-10 md:gap-10 md:pb-16 md:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12 lg:py-24">
        <div className="animate-rise">
          {next?.startsAt ? (
            <Link
              href={`/courses/${next.slug}`}
              className="group inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-paper py-1 pl-1.5 pr-3 text-sm shadow-xs transition-colors hover:border-ink/20"
            >
              <span className="rounded-full bg-brand px-2 py-0.5 text-xs font-semibold text-chalk">Next</span>
              <span className="truncate font-medium">{next.title}</span>
              <span className="shrink-0 text-muted max-sm:hidden">· {formatWeekday(next.startsAt)}</span>
              <ArrowRight size={14} weight="bold" className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
            </Link>
          ) : (
            <span className="eyebrow text-accent">{loaded ? "Saturdays and Sundays" : "\u00a0"}</span>
          )}

          <h1 className="mt-5 text-[clamp(2.35rem,5.6vw,4rem)] leading-[1.04] tracking-[-0.035em]">
            Weekend classes,{" "}
            <span className="relative whitespace-nowrap">
              taught live
              <svg aria-hidden viewBox="0 0 200 12" preserveAspectRatio="none" className="absolute -bottom-1 left-0 h-[0.2em] w-full text-accent">
                <path d="M2 9 C 50 2, 150 2, 198 7" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className="mt-6 max-w-lg text-[1.05rem] leading-relaxed text-muted md:text-lg">
            Learn from working professionals on Saturdays and Sundays. Miss a class and watch the recording. Finish with a certificate anyone can
            check.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <ButtonLink href="/courses" size="lg">
              Browse courses <ArrowRight size={18} weight="bold" />
            </ButtonLink>
            <ShowFor when="guest">
              <ButtonLink href="/signup" size="lg" variant="outline">
                Create a free account
              </ButtonLink>
            </ShowFor>
            {session.state === "member" && session.me.data?.user ? (
              <ButtonLink href={memberHome(session.me.data.user.roles).href} size="lg" variant="outline">
                {memberHome(session.me.data.user.roles).label}
              </ButtonLink>
            ) : (
              <ShowFor when="member">
                {/* Its label depends on the person's role, so hold its place until we know it. */}
                <Skeleton className="h-12 w-48 rounded-full" />
              </ShowFor>
            )}
          </div>

          {highlights.length > 0 && (
            <dl className="mt-10 grid grid-cols-3 divide-x divide-line border-y border-line md:max-w-2xl lg:max-w-none">
              {highlights.map(({ value, label }, index) => (
                <div key={label} className="animate-rise py-4 pl-4 first:pl-0 md:py-5 md:pl-6" style={{ animationDelay: `${200 + index * 80}ms` }}>
                  <dt className="sr-only">{label}</dt>
                  <dd className="tabular font-display text-2xl font-semibold leading-none tracking-tight md:text-[2rem]">{value}</dd>
                  <dd className="mt-2 text-[12.5px] leading-snug text-muted md:text-sm">{label}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        <Tilt className="relative mx-auto w-full max-w-[17rem] md:max-w-[22rem] lg:max-w-[30rem]">
          <div className="animate-float motion-reduce:animate-none">
            <Image
              src={HERO_IMAGE.src}
              width={HERO_IMAGE.width}
              height={HERO_IMAGE.height}
              priority
              alt=""
              sizes="(min-width: 1024px) 480px, (min-width: 768px) 352px, 272px"
              className="h-auto w-full select-none drop-shadow-[0_30px_40px_rgb(56_165_222/0.18)]"
              draggable={false}
            />
          </div>
        </Tilt>
      </div>
    </section>
  );
}
