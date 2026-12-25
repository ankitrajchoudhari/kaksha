import type { Metadata } from "next";
import { Suspense } from "react";
import { Page } from "@/components/layout/page";
import { Catalog } from "@/features/courses/catalog";

export const metadata: Metadata = { title: "Courses", description: "Live weekend courses open for enrolment." };

export default function CoursesPage() {
  return (
    <Page title="Courses" intro="All classes are live, and all times are Indian Standard Time.">
      <Suspense>
        <Catalog />
      </Suspense>
    </Page>
  );
}
