import type { Metadata } from "next";
import { AboutBand } from "@/features/home/about-band";
import { CareerCards } from "@/features/home/career-cards";
import { CategoryRow } from "@/features/home/category-row";
import { CertificateCheck } from "@/features/home/certificate-check";
import { CertifiedPanel } from "@/features/home/certified-panel";
import { CoinPlanner } from "@/features/home/coin-planner";
import { CourseGrid } from "@/features/home/course-grid";
import { HeroCarousel } from "@/features/home/hero-carousel";
import { Journey } from "@/features/home/journey";
import { LiveBand } from "@/features/home/live-band";
import { PlanPanel } from "@/features/home/plan-panel";
import { PopularSkills } from "@/features/home/popular-skills";
import { Reviews } from "@/features/home/reviews";
import { ReferBand } from "@/features/referrals/refer-band";
import { SkillTabs } from "@/features/home/skill-tabs";
import { workshopBanner } from "@/features/home/workshop-banner";
import { WorkshopPanel } from "@/features/home/workshop-panel";
import { COMPANY, SUB_BRAND } from "@/config/brand";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function HomePage() {
  return (
    <main id="main" className="[&~footer]:mt-0">
      <h1 className="sr-only">
        {COMPANY} {SUB_BRAND}: live weekend workshops
      </h1>
      <HeroCarousel banner={workshopBanner()} />
      <CategoryRow />
      <CourseGrid />
      <PlanPanel />
      <SkillTabs />
      <AboutBand />
      <Reviews />
      <CertifiedPanel />
      <CareerCards />
      <PopularSkills />
      <ReferBand />
      <WorkshopPanel />
      <LiveBand />
      <CoinPlanner />
      <Journey />
      <CertificateCheck />
    </main>
  );
}
