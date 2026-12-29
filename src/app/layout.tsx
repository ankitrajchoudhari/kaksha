import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { COMPANY, SUB_BRAND } from "@/config/brand";
import { env } from "@/config/env";
import { SHARE_PICTURE, SITE_DESCRIPTION } from "@/config/seo";
import { DEMO_SESSION_HINT_SCRIPT } from "@/data/session";
import { STRIP_SCRIPT } from "@/features/offers/strip-state";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(env.appUrl),
  title: { default: `${COMPANY}: ${SUB_BRAND} live weekend classes`, template: `%s | ${COMPANY}` },
  description: SITE_DESCRIPTION,
  openGraph: { siteName: COMPANY, type: "website", locale: "en_IN", images: [SHARE_PICTURE] },
  twitter: { card: "summary_large_image" },
  // The country only. Add geo.placename and geo.position once there is an office address to give.
  other: { "geo.region": "IN" },
};

export const viewport: Viewport = { themeColor: "#fdfdfe", viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The hint script sets data-session on <html> before React hydrates, so React must not complain about it.
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: STRIP_SCRIPT }} />
        {env.dataSource === "demo" && <script dangerouslySetInnerHTML={{ __html: DEMO_SESSION_HINT_SCRIPT }} />}
      </head>
      <body>
        <a href="#main" className="sr-only z-50 rounded-md bg-ink px-4 py-2 text-chalk focus:not-sr-only focus:absolute focus:left-4 focus:top-4">
          Skip to content
        </a>
        {children}
        <Toaster
          position="bottom-center"
          offset={24}
          mobileOffset={{ bottom: "calc(5rem + env(safe-area-inset-bottom))" }}
          toastOptions={{ className: "!font-sans !text-sm !rounded-xl !bg-ink !text-chalk !border-0 !shadow-lift" }}
        />
      </body>
    </html>
  );
}
