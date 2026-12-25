import Link from "next/link";
import { Coins } from "@/components/art/coin";
import { CourseArt } from "@/components/art/course-art";
import { Tag } from "@/components/ui/tag";
import { CATEGORIES } from "@/config/catalog";
import { formatDateRange, formatTime, plural } from "@/lib/format";
import type { CourseSummary } from "@/services/catalog";

const FEW_SEATS = 10;

export function CourseRow({ course }: { course: CourseSummary }) {
  return (
    <li className="group relative grid grid-cols-[5.5rem_1fr] gap-x-5 gap-y-3 border-b border-line py-6 sm:grid-cols-[9rem_1fr_auto] sm:gap-x-8">
      <div className="h-22 sm:h-32">
        <CourseArt category={course.category} />
      </div>
      <div>
        <h2 className="text-2xl sm:text-[1.75rem]">
          <Link href={`/courses/${course.slug}`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">
            {course.title}
          </Link>
        </h2>
        <p className="mt-1.5 max-w-xl text-lg leading-snug text-muted">{course.summary}</p>
        <p className="mt-3 leading-snug">
          {course.startsAt && course.endsAt && (
            <>
              {formatDateRange(course.startsAt, course.endsAt)}, {formatTime(course.startsAt)}
              <br />
            </>
          )}
          Taught by {course.instructors.join(" and ")} in {course.language}
        </p>
      </div>
      <div className="col-start-2 flex flex-wrap items-center gap-x-4 gap-y-1 sm:col-start-3 sm:flex-col sm:items-end">
        <Coins amount={course.priceCoins} size={26} className="text-2xl" />
        <span className="text-muted">{CATEGORIES[course.category].label}</span>
        <span className="text-muted">{course.level}</span>
        {course.enrolled ? (
          <Tag tone="good">You&apos;re enrolled</Tag>
        ) : course.seatsLeft === 0 ? (
          <Tag tone="bad">Full</Tag>
        ) : course.seatsLeft !== null && course.seatsLeft <= FEW_SEATS ? (
          <Tag tone="warn">{plural(course.seatsLeft, "seat")} left</Tag>
        ) : null}
      </div>
    </li>
  );
}
