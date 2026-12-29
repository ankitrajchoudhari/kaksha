import { z } from "zod";

/** While someone develops, both sites share one file on this computer. A finished build keeps its sample data in the browser. */
const usual = process.env.NODE_ENV === "development" ? "local" : "demo";

const schema = z.object({
  appUrl: z.string().url().default("http://localhost:3000"),
  dataSource: z.enum(["demo", "local", "http"]).default(usual),
  /** Where the backend answers. A full address lets another site, such as an admin subdomain, share it. */
  apiUrl: z.string().default("/api"),
});

/** Checked once at start-up, so a typo fails the build and not a learner's payment. */
const values = schema.parse({
  appUrl: process.env.NEXT_PUBLIC_APP_URL || undefined,
  dataSource: process.env.NEXT_PUBLIC_DATA_SOURCE || undefined,
  apiUrl: process.env.NEXT_PUBLIC_API_URL || undefined,
});

/** `isDemo`: sample data, in the browser or in the shared local file. Nothing is paid, sent or checked. */
export const env = { ...values, isDemo: values.dataSource !== "http" };
