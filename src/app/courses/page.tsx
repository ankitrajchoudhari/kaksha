import type { Metadata } from "next";
import { Suspense } from "react";
import { Page } from "@/components/layout/page";
import { Catalog } from "@/features/courses/catalog";
import { CourseGridSkeleton } from "@/features/courses/course-card";
import { CATALOG_GRID, DEFAULT_SKELETON_CARDS } from "@/features/courses/skeleton-count";
import { PromoCarousel } from "@/features/promotions/promo-carousel";

export const metadata: Metadata = { title: "Courses", description: "Live weekend courses open for enrolment." };

export default function CoursesPage() {
  return (
    <Page title="Courses" intro="All classes are live, and all times are Indian Standard Time.">
      <PromoCarousel placement="courses" className="mb-6 md:mb-8" />
      {/* The list is drawn in the browser, so the server's page shows loading cards, not a blank space. */}
      <Suspense fallback={<CourseGridSkeleton count={DEFAULT_SKELETON_CARDS} className={CATALOG_GRID} />}>
        <Catalog />
      </Suspense>
    </Page>
  );
}
