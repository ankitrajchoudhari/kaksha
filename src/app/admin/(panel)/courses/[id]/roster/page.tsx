import type { Metadata } from "next";
import { Gate } from "@/components/layout/gate";
import { Roster } from "@/features/teach/roster";

export const metadata: Metadata = { title: "Learners and recordings" };

export default async function RosterPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Gate needs="review_courses">
      <Roster id={id} />
    </Gate>
  );
}
