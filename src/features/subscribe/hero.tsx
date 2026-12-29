import Image from "next/image";
import { CalendarCheck } from "@phosphor-icons/react/dist/ssr";
import { SUBSCRIPTION } from "@/config/subscription";
import { formatRupees } from "@/lib/format";
import { SubscribeButton } from "./subscribe-button";

/** One thick brush stroke, zigzagging. The photo shows through it. */
const BRUSH = "M68 210 C130 130 210 90 230 130 C250 180 90 300 120 330 C160 360 330 60 400 80 C470 100 200 430 250 460 C310 490 500 130 560 170 C620 210 390 500 450 520 C500 535 580 430 640 350";

const price = SUBSCRIPTION.monthlyPriceInr;

/** Phone: the card, then the picture. Tablet and up: side by side on deep violet. */
export const SubscribeHero = () => (
  <section className="overflow-hidden bg-[linear-gradient(100deg,#2f1160_0%,#3f1679_45%,#1d0d4a_100%)]">
    <div className="container-page grid items-center gap-x-8 md:grid-cols-2 lg:grid-cols-[minmax(0,29rem)_minmax(0,1fr)]">
      <div className="relative z-10 rounded-2xl bg-paper p-6 text-ink max-md:mt-6 md:my-12 md:p-8">
        <p className="inline-flex items-center gap-1.5 rounded-md bg-wall px-2.5 py-1 text-xs font-bold">
          <CalendarCheck size={15} /> Live every Saturday and Sunday
        </p>
        <h1 className="mt-3 text-[2rem] font-medium leading-[1.1] md:text-[2.375rem]">The best of DeepTrustxAI, all in one plan</h1>
        <p className="mt-3">Job skills move fast. Stay ahead with live classes from people who do the work, recordings to go back to, and certificates anyone can check.</p>
        <div className="mt-5">
          <SubscribeButton className="w-full sm:w-60" />
        </div>
        <p className="mt-4 text-sm text-muted">{price ? `${formatRupees(price)} a month. Cancel anytime.` : "The monthly plan opens soon. An account is free."}</p>
      </div>
      <div className="relative mx-auto w-full max-w-[42rem] self-end">
        <svg viewBox="0 0 720 560" className="block w-full" role="img" aria-label="A learner in headphones, smiling, in a classroom">
          <defs>
            <mask id="brush" maskUnits="userSpaceOnUse" x="0" y="0" width="720" height="560">
              <path d={BRUSH} fill="none" stroke="#fff" strokeWidth="128" strokeLinecap="round" strokeLinejoin="round" />
              {/* Keeps the face whole where the stroke would cut across it. */}
              <ellipse cx="352" cy="200" rx="155" ry="180" fill="#fff" />
              <path d="M255 560 C255 420 300 330 390 320 C500 330 560 430 580 560Z" fill="#fff" />
            </mask>
          </defs>
          <g mask="url(#brush)">
            <image href="/images/subscribe/learner.webp" x="0" y="-70" width="720" height="720" preserveAspectRatio="xMidYMid slice" />
          </g>
          <g fill="none" strokeLinecap="round" strokeWidth="13">
            <path d="M222 262 C184 140 236 36 330 10" stroke="#6fdcc0" />
            <path d="M560 268 C612 330 632 420 628 512" stroke="#6fdcc0" />
            <path d="M112 300 C130 250 168 226 210 224" stroke="#e6ec3a" />
          </g>
        </svg>
        <Image src="/images/subscribe/thinking-girl.webp" alt="" width={539} height={645} sizes="170px" className="absolute bottom-0 left-0 h-auto w-[23%]" />
      </div>
    </div>
  </section>
);
