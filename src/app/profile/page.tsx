import type { Metadata } from "next";
import { Suspense } from "react";
import { Gate } from "@/components/layout/gate";
import { Page } from "@/components/layout/page";
import { ProfileForm } from "@/features/learn/profile-form";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return (
    <Page title="Profile" narrow>
      <Gate needs="learn">
        <Suspense>
          <ProfileForm />
        </Suspense>
      </Gate>
    </Page>
  );
}
