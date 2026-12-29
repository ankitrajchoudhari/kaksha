import "server-only";
import { env } from "@/config/env";
import { SAMPLE_COURSES } from "./demo/courses";

/**
 * Title and summary for link previews, read on the server. The demo knows its sample
 * courses. With a backend this becomes one database read by slug.
 */
export async function getCourseMeta(slug: string): Promise<{ title: string; summary: string } | null> {
  if (!env.isDemo) return null;
  return SAMPLE_COURSES.find((course) => course.slug === slug) ?? null;
}

/** The published workshops, for the sitemap and llms.txt. With a backend this becomes one database read. */
export async function listPublicCourses(): Promise<{ slug: string; title: string; summary: string }[]> {
  if (!env.isDemo) return [];
  return SAMPLE_COURSES.filter((course) => course.status === "approved");
}
