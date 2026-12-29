import type { ReactNode } from "react";
import { DataProvider } from "@/data/provider";
import { OfferStrip } from "@/features/offers/offer-strip";
import { Footer } from "./footer";
import { Header } from "./header";
import { SessionGuard } from "./session";
import { TabBar } from "./tab-bar";

/** Everything around a page of the learners' site. The admin site has its own shell and never loads any of this. */
export const SiteShell = ({ children }: { children: ReactNode }) => (
  <DataProvider>
    <div className="flex min-h-dvh flex-col pb-tabbar">
      <SessionGuard />
      <OfferStrip />
      <Header />
      {children}
      <Footer />
      <TabBar />
    </div>
  </DataProvider>
);
