import { z } from "zod";

const schema = z.object({
  appUrl: z.string().url().default("http://localhost:3000"),
  dataSource: z.enum(["demo", "http"]).default("demo"),
});

/** Checked once at start-up, so a typo fails the build and not a learner's payment. */
export const env = schema.parse({
  appUrl: process.env.NEXT_PUBLIC_APP_URL || undefined,
  dataSource: process.env.NEXT_PUBLIC_DATA_SOURCE || undefined,
});
