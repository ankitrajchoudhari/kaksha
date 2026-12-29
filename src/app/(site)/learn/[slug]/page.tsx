import type { Metadata } from "next";
import { Gate } from "@/components/layout/gate";
import { CourseRoom } from "@/features/learn/course-room";

export const metadata: Metadata = { title: "Workshop room" };

export default async function CourseRoomPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <Gate needs="learn">
      <CourseRoom slug={slug} />
    </Gate>
  );
}
