import type { Metadata } from "next";
import { Suspense } from "react";
import { Page } from "@/components/layout/page";
import { Catalog } from "@/features/courses/catalog";
import { PromoCarousel } from "@/features/promotions/promo-carousel";

export const metadata: Metadata = { title: "Courses", description: "Live weekend courses open for enrolment." };

export default function CoursesPage() {
  return (
    <Page title="Courses" intro="All classes are live, and all times are Indian Standard Time.">
      <PromoCarousel placement="courses" className="mb-6 md:mb-8" />
      <Suspense>
        <Catalog />
      </Suspense>
    </Page>
  );
}
