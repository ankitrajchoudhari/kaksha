import type { Metadata } from "next";
import { Gate } from "@/components/layout/gate";
import { FeedbackList } from "@/features/admin/feedback";

export const metadata: Metadata = { title: "Feedback" };

export default function FeedbackPage() {
  return (
    <Gate needs="manage_promotions">
      <FeedbackList />
    </Gate>
  );
}
