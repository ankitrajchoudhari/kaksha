import type { Metadata } from "next";
import { ExplorePanel } from "@/features/subscribe/explore-panel";
import { FeatureRows } from "@/features/subscribe/feature-rows";
import { SubscribeHero } from "@/features/subscribe/hero";
import { Plans } from "@/features/subscribe/plans";
import { StatsBand } from "@/features/subscribe/stats-band";
import { TrustedBy } from "@/features/subscribe/trusted-by";

export const metadata: Metadata = { title: "Subscribe", description: "Every live weekend workshop in one plan, with recordings and certificates.", alternates: { canonical: "/subscribe" } };

export default function SubscribePage() {
  return (
    <main id="main" className="[&~footer]:mt-0">
      <SubscribeHero />
      <StatsBand />
      <div className="bg-wall">
        <TrustedBy className="py-10" />
      </div>
      <FeatureRows />
      <ExplorePanel />
      <Plans />
    </main>
  );
}
