import { Certificate, ChalkboardTeacher, SquaresFour, VideoCamera } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";

const POINTS = [
  { icon: VideoCamera, text: "Live classes every weekend", color: "bg-[#cfc4ee]" },
  { icon: ChalkboardTeacher, text: "Taught by people who do the job", color: "bg-[#bfe3e2]" },
  { icon: SquaresFour, text: "AI, security, data, cloud, finance and more", color: "bg-[#f3c9c0]" },
  { icon: Certificate, text: "A certificate anyone can check", color: "bg-[#c8e3cd]" },
];

/** The subscription, on navy, with a learner's photo and a slim strip of the same colours. */
export const PlanPanel = () => (
  <section className="container-page pb-4" aria-labelledby="plan">
    <div className="grid items-center gap-8 rounded-3xl bg-brand-deep p-6 text-chalk md:p-10 lg:grid-cols-[1fr_1.25fr] lg:gap-12 lg:p-12">
      <div>
        <h2 id="plan" className="text-chalk">
          Build your career with a <strong>Personal Plan</strong>
        </h2>
        <p className="mt-3 text-chalk-soft">One plan for our weekend workshops, so you can stop paying workshop by workshop. Opening soon.</p>
        <ul className="mt-6 grid gap-x-5 gap-y-4 text-[0.9375rem] leading-snug sm:grid-cols-2">
          {POINTS.map(({ icon: PointIcon, text, color }) => (
            <li key={text} className="flex items-center gap-3">
              <span aria-hidden className={`grid size-8 shrink-0 place-items-center rounded-full text-brand-deep ${color}`}>
                <PointIcon size={17} />
              </span>
              {text}
            </li>
          ))}
        </ul>
        <ButtonLink href="/subscribe" variant="light" className="mt-7">
          See the plan
        </ButtonLink>
      </div>
      <div aria-hidden className="grid h-72 grid-cols-[2.6fr_1fr] gap-3 md:h-[25rem]">
        <div className="relative overflow-hidden rounded-xl bg-paper">
          <Image src="/images/home/learner-plan.webp" alt="" fill sizes="(min-width:1024px) 460px, 70vw" className="object-cover object-[50%_35%]" draggable={false} />
        </div>
        <svg viewBox="0 0 150 400" preserveAspectRatio="xMidYMid slice" className="size-full rounded-xl bg-[#f4efe6]">
          <g fill="none" strokeWidth="34">
            <ellipse cx="150" cy="120" rx="105" ry="62" stroke="#e9ae3a" transform="rotate(-24 150 120)" />
            <ellipse cx="20" cy="250" rx="105" ry="62" stroke="#e8623c" transform="rotate(-24 20 250)" />
            <ellipse cx="130" cy="345" rx="80" ry="48" stroke="#2f6f5b" transform="rotate(-24 130 345)" />
          </g>
        </svg>
      </div>
    </div>
  </section>
);
