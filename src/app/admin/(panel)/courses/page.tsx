import type { Metadata } from "next";
import { Gate } from "@/components/layout/gate";
import { AllCourses } from "@/features/admin/courses";

export const metadata: Metadata = { title: "Workshops" };

export default function AllCoursesPage() {
  return (
    <Gate needs="view_admin">
      <AllCourses />
    </Gate>
  );
}
