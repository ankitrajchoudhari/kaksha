import type { Metadata } from "next";
import { MyFriends } from "@/features/referrals/my-friends";
import { ReferBand } from "@/features/referrals/refer-band";

export const metadata: Metadata = {
  title: "Refer a friend",
  description: "Invite a friend to a live weekend workshop. You both earn coins when they join their first one.",
  alternates: { canonical: "/refer" },
};

export default function ReferPage() {
  return (
    <main id="main">
      <h1 className="sr-only">Refer a friend</h1>
      <ReferBand />
      <MyFriends />
    </main>
  );
}
