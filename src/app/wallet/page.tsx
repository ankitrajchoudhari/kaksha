import type { Metadata } from "next";
import { Suspense } from "react";
import { Gate } from "@/components/layout/gate";
import { Page } from "@/components/layout/page";
import { WalletView } from "@/features/wallet/wallet-view";

export const metadata: Metadata = { title: "Wallet" };

export default function WalletPage() {
  return (
    <Page title="Wallet" intro="One coin is one rupee.">
      <Gate needs="learn">
        <Suspense>
          <WalletView />
        </Suspense>
      </Gate>
    </Page>
  );
}
