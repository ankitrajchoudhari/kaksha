import type { Metadata } from "next";
import { Suspense } from "react";
import { COMPANY } from "@/config/brand";
import { SHARE_PICTURE } from "@/config/seo";
import { getCourseMeta } from "@/data/course-meta";
import { CourseDetails } from "@/features/courses/course-details";

type Props = { params: Promise<{ slug: string }> };

/** This is what WhatsApp and LinkedIn show when someone pastes the link. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourseMeta(slug);
  if (!course) return { title: "Workshop" };
  return {
    title: course.title,
    description: course.summary,
    alternates: { canonical: `/courses/${slug}` },
    openGraph: { siteName: COMPANY, type: "website", locale: "en_IN", title: course.title, description: course.summary, url: `/courses/${slug}`, images: [SHARE_PICTURE] },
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
