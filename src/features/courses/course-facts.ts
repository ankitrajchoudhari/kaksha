import { COMPANY } from "@/config/brand";
import { env } from "@/config/env";
import type { CoursePage } from "@/services/catalog";

/** The workshop in schema.org form, for Google's course results and AI answers. Only what the page itself says. */
export const courseFacts = (course: CoursePage) => ({
  "@context": "https://schema.org",
  "@type": "Course",
  name: course.title,
  description: course.seo.description,
  url: `${env.appUrl}/courses/${course.slug}`,
  inLanguage: course.language,
  educationalLevel: course.level,
  provider: { "@type": "EducationalOrganization", "@id": `${env.appUrl}/#organization`, name: COMPANY, url: env.appUrl },
  offers: { "@type": "Offer", category: "Paid" },
  ...(course.rating && { aggregateRating: { "@type": "AggregateRating", ratingValue: course.rating.average, ratingCount: course.rating.count, bestRating: 5 } }),
  ...(course.startsAt && course.endsAt && {
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "Online",
      startDate: course.startsAt,
      endDate: course.endsAt,
      courseWorkload: `PT${Math.round(course.totalHours * 60)}M`,
      instructor: course.instructors.map((name) => ({ "@type": "Person", name })),
    },
  }),
});
