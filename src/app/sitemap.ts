import type { MetadataRoute } from "next";
import { env } from "@/config/env";
import { PUBLIC_PATHS } from "@/config/seo";
import { listPublicCourses } from "@/data/course-meta";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const courses = await listPublicCourses();
  return [...PUBLIC_PATHS, ...courses.map((course) => `/courses/${course.slug}`)].map((path) => ({ url: new URL(path, env.appUrl).href }));
}
