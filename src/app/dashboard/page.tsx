import type { Metadata } from "next";
import { Suspense } from "react";
import { Gate } from "@/components/layout/gate";
import { Page } from "@/components/layout/page";
import { Dashboard } from "@/features/learn/dashboard";

export const metadata: Metadata = { title: "My classes" };

export default function DashboardPage() {
  return (
    <Page title="My classes">
      <Gate needs="learn">
        <Suspense>
          <Dashboard />
        </Suspense>
      </Gate>
    </Page>
  );
}
