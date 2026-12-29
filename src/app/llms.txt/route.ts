import { COMPANY, SUB_BRAND } from "@/config/brand";
import { env } from "@/config/env";
import { SITE_DESCRIPTION } from "@/config/seo";
import { listPublicCourses } from "@/data/course-meta";

export const dynamic = "force-static";

/** A plain summary for AI assistants, so they describe the site from our words. See llmstxt.org. */
export async function GET() {
  const link = (path: string) => new URL(path, env.appUrl).href;
  const courses = await listPublicCourses();
  const text = `# ${COMPANY} ${SUB_BRAND}

> ${SITE_DESCRIPTION}

- Classes are live, online and on weekends.
- Learners buy coins in rupees and pay for workshops with them.
- Every certificate has a code that anyone can check without an account.

## Pages

- [All workshops](${link("/courses")}): open workshops with dates, price and places
- [Subscribe](${link("/subscribe")}): every workshop in one plan
- [Check a certificate](${link("/verify")})
- [Contact](${link("/contact")})
- [Refunds](${link("/refunds")})
${courses.length ? `\n## Workshops\n\n${courses.map((course) => `- [${course.title}](${link(`/courses/${course.slug}`)}): ${course.summary}`).join("\n")}\n` : ""}`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
