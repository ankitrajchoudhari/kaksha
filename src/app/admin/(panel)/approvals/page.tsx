import type { Metadata } from "next";
import { Gate } from "@/components/layout/gate";
import { Approvals } from "@/features/admin/courses";

export const metadata: Metadata = { title: "Approvals" };

export default function ApprovalsPage() {
  return (
    <Gate needs="review_courses">
      <Approvals />
    </Gate>
  );
}
