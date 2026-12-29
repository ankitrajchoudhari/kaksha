import type { Metadata } from "next";
import { Gate } from "@/components/layout/gate";
import { Review } from "@/features/admin/review";

export const metadata: Metadata = { title: "Review workshop" };

export default async function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Gate needs="review_courses">
      <Review id={id} />
    </Gate>
  );
}
