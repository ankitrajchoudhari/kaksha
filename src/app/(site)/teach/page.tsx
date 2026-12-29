import type { Metadata } from "next";
import { Gate } from "@/components/layout/gate";
import { MyCourses } from "@/features/teach/my-courses";

export const metadata: Metadata = { title: "Teaching" };

export default function TeachPage() {
  return (
    <Gate needs="teach">
      <MyCourses />
    </Gate>
  );
}
