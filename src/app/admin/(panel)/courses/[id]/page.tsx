import type { Metadata } from "next";
import { Gate } from "@/components/layout/gate";
import { CourseForm } from "@/features/teach/course-form";

export const metadata: Metadata = { title: "Edit workshop" };

export default async function CourseFormPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Gate needs="review_courses">
      <CourseForm id={id} />
    </Gate>
  );
}
