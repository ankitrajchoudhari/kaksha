import Image from "next/image";
import { ArrowRight, Check, PlayCircle, Sparkle } from "@phosphor-icons/react/dist/ssr";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const floating = "absolute rounded-lg bg-paper text-ink shadow-lift";

/** Words on one side, a picture on the other. Every second row swaps sides. Phone: the picture comes first. */
function Row({ title, text, points, picture, flip }: { title: string; text?: string; points?: string[]; picture: ReactNode; flip?: boolean }) {
  return (
    <div className="grid items-center gap-x-16 gap-y-7 md:grid-cols-2 lg:gap-x-24">
      <div className={cn("relative aspect-[16/10] w-full", flip && "md:order-last")}>{picture}</div>
      <div>
        <h2 className="max-w-md text-[1.75rem] leading-[1.15] md:text-[2.125rem]">{title}</h2>
        {text && <p className="mt-3 text-muted">{text}</p>}
        {points && (
          <ul className="mt-5 grid gap-2.5">
            {points.map((point) => (
              <li key={point} className="flex gap-3 text-[0.9375rem]">
                <Check size={16} weight="bold" className="mt-1 shrink-0 text-brand" /> {point}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export const FeatureRows = () => (
  <div className="container-page grid gap-16 py-16 md:gap-20 md:py-20">
    <Row
      title="Build the AI skills employers are hiring for"
      text="Learn how work gets done with language models, from someone who uses them in their job."
      points={["Build something of your own, week by week", "Bring a real problem from work and take it apart in class", "Go beyond simple prompting to things you can use on Monday"]}
      picture={
        <>
          <Image src="/images/subscribe/students.webp" alt="A student in headphones carrying notebooks, with a friend behind" fill sizes="(min-width:768px) 560px, 100vw" className="rounded-2xl object-cover object-[50%_24%]" />
          <div aria-hidden className={cn(floating, "-right-2 bottom-[16%] w-[52%] max-w-64 p-3.5")}>
            <p className="border-l-2 border-brand pl-2 text-sm font-medium">What do you want to learn?</p>
            <p className="mt-3 flex items-center justify-between text-xs text-muted">
              Saturday, 11 am
              <span className="grid size-6 place-items-center rounded-full bg-brand text-chalk">
                <ArrowRight size={12} weight="bold" />
              </span>
            </p>
          </div>
        </>
      }
    />
    <Row
      flip
      title="Learn live. Practise until you're ready."
      text="Every class is live with a real teacher, at the weekend, from wherever you are. Put your hand up, ask, and try it while help is there. If you miss one, the recording is waiting in your workshop room."
      picture={
        <>
          <Image src="/images/subscribe/online-class.webp" alt="A learner at a desk, taking part in an online class on a laptop" fill sizes="(min-width:768px) 560px, 100vw" className="rounded-2xl object-cover" />
          <div aria-hidden className={cn(floating, "-right-2 -top-3 w-44 p-3.5")}>
            <p className="text-sm font-bold leading-tight">Your next class</p>
            <p className="mt-1 text-xs text-muted">Sunday, 10 am</p>
            <p className="mt-2.5 rounded-md bg-brand py-1.5 text-center text-xs font-bold text-chalk">Join class</p>
          </div>
          <div aria-hidden className={cn(floating, "-left-2 bottom-[10%] flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium")}>
            <PlayCircle size={20} weight="fill" className="text-brand" /> Recording ready
          </div>
        </>
      }
    />
    <Row
      title="The best of DeepTrustxAI, all in one plan"
      points={["Always live: new batches start through the year", "Always broad: security, data, AI, cloud, finance and leadership", "Always yours to steer: follow one subject deeply, or move to something new"]}
      picture={
        <div className="absolute inset-0 rounded-2xl bg-[linear-gradient(135deg,#ffe08a,#ffc95c)]">
          <Image src="/images/subscribe/thinking-girl.webp" alt="A cartoon of a woman in a red kurta, thinking about what to learn" width={539} height={645} sizes="320px" className="absolute bottom-0 right-[8%] h-[94%] w-auto" />
          <div aria-hidden className={cn(floating, "left-[5%] top-[16%] max-w-[36%] p-3 md:max-lg:max-w-[33%] md:max-lg:text-xs text-sm font-medium")}>What should I learn next?</div>
          <div aria-hidden className="absolute bottom-[14%] left-[5%] flex items-center gap-2">
            <span className="flex gap-1.5 rounded-lg bg-paper px-4 py-3.5 shadow-lift">
              {["bg-accent-bright", "bg-brand-bright", "bg-brand"].map((dot) => (
                <span key={dot} className={cn("size-2 rounded-full", dot)} />
              ))}
            </span>
            <span className="grid size-10 place-items-center rounded-full bg-brand text-chalk">
              <Sparkle size={20} weight="fill" />
            </span>
          </div>
        </div>
      }
    />
  </div>
);
