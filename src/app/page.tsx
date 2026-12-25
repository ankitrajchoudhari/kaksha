import { CertificateCheck } from "@/features/home/certificate-check";
import { CoinPlanner } from "@/features/home/coin-planner";
import { Hero } from "@/features/home/hero";
import { Journey } from "@/features/home/journey";
import { Timetable } from "@/features/home/timetable";

export default function HomePage() {
  return (
    <main id="main" className="[&~footer]:mt-0">
      <Hero />
      <Timetable />
      <CoinPlanner />
      <Journey />
      <CertificateCheck />
    </main>
  );
}
