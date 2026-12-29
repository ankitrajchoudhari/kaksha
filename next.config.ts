import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  // Only the icons and helpers a page really uses end up in its bundle.
  experimental: { optimizePackageImports: ["@phosphor-icons/react"] },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      {
        // Shown again without asking the server for a day, then refreshed in the background.
        // A picture that has to change at once needs a new file name.
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
};

export default config;
