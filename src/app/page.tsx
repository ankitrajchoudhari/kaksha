import { CareerCards } from "@/features/home/career-cards";
import { CategoryRow } from "@/features/home/category-row";
import { CertificateCheck } from "@/features/home/certificate-check";
import { CertifiedPanel } from "@/features/home/certified-panel";
import { CoinPlanner } from "@/features/home/coin-planner";
import { CourseGrid } from "@/features/home/course-grid";
import { HeroCarousel } from "@/features/home/hero-carousel";
import { Intro } from "@/features/home/intro";
import { Journey } from "@/features/home/journey";
import { LiveBand } from "@/features/home/live-band";
import { PlanPanel } from "@/features/home/plan-panel";
import { PopularSkills } from "@/features/home/popular-skills";
import { Reviews } from "@/features/home/reviews";
import { SkillTabs } from "@/features/home/skill-tabs";
import { workshopBanner } from "@/features/home/workshop-banner";
import { WorkshopPanel } from "@/features/home/workshop-panel";
import { TrustedBy } from "@/features/subscribe/trusted-by";

export default function HomePage() {
  return (
    <main id="main" className="[&~footer]:mt-0">
      <Intro />
      <HeroCarousel banner={workshopBanner()} />
      <CategoryRow />
      <CourseGrid />
      <PlanPanel />
      <SkillTabs />
      <div className="bg-wall py-10">
        <TrustedBy />
      </div>
      <Reviews />
      <CertifiedPanel />
      <CareerCards />
      <PopularSkills />
      <WorkshopPanel />
      <LiveBand />
      <CoinPlanner />
      <Journey />
      <CertificateCheck />
    </main>
  );
}
