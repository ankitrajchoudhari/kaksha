import { z } from "zod";

const schema = z.object({
  appUrl: z.string().url().default("http://localhost:3000"),
  dataSource: z.enum(["demo", "http"]).default("demo"),
  /** Where the backend answers. A full address lets another site, such as an admin subdomain, share it. */
  apiUrl: z.string().default("/api"),
});

/** Checked once at start-up, so a typo fails the build and not a learner's payment. */
export const env = schema.parse({
  appUrl: process.env.NEXT_PUBLIC_APP_URL || undefined,
  dataSource: process.env.NEXT_PUBLIC_DATA_SOURCE || undefined,
  apiUrl: process.env.NEXT_PUBLIC_API_URL || undefined,
});
