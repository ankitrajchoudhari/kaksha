import type { MetadataRoute } from "next";
import { env } from "@/config/env";
import { PRIVATE_PATHS } from "@/config/seo";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: PRIVATE_PATHS }, sitemap: new URL("/sitemap.xml", env.appUrl).href };
}
