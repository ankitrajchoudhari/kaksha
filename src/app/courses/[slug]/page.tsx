import type { Metadata } from "next";
import { Suspense } from "react";
import { getCourseMeta } from "@/data/course-meta";
import { CourseDetails } from "@/features/courses/course-details";

type Props = { params: Promise<{ slug: string }> };

/** This is what WhatsApp and LinkedIn show when someone pastes the link. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourseMeta(slug);
  if (!course) return { title: "Course" };
  return {
    title: course.title,
    description: course.summary,
    alternates: { canonical: `/courses/${slug}` },
    openGraph: { title: course.title, description: course.summary, url: `/courses/${slug}` },
  };
}

export default async function CoursePage({ params }: Props) {
  const { slug } = await params;
  return (
    <Suspense>
      <CourseDetails slug={slug} />
    </Suspense>
  );
}
