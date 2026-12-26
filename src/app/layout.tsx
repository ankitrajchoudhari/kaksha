import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { TabBar } from "@/components/layout/tab-bar";
import { env } from "@/config/env";
import { DataProvider } from "@/data/provider";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(env.appUrl),
  title: { default: "Kaksha: live weekend classes", template: "%s | Kaksha" },
  description: "Live weekend courses for working people, with recordings and a certificate anyone can check.",
  openGraph: { siteName: "Kaksha", type: "website", locale: "en_IN" },
};

export const viewport: Viewport = { themeColor: "#ffffff", viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN">
      <body className="flex min-h-dvh flex-col pb-tabbar">
        <a href="#main" className="sr-only z-50 rounded-md bg-ink px-4 py-2 text-chalk focus:not-sr-only focus:absolute focus:left-4 focus:top-4">
          Skip to content
        </a>
        <DataProvider>
          <Header />
          {children}
          <Footer />
          <TabBar />
          <Toaster
            position="bottom-center"
            offset={24}
            mobileOffset={{ bottom: "calc(5rem + env(safe-area-inset-bottom))" }}
            toastOptions={{ className: "!font-sans !text-[15px] !rounded-xl !bg-ink !text-chalk !border-0 !shadow-lift" }}
          />
        </DataProvider>
      </body>
    </html>
  );
}
