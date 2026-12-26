import type { ReactNode } from "react";
import { COURSE_STATUS, type Tone } from "@/config/catalog";
import type { CourseStatus } from "@/domain/types";
import { cn } from "@/lib/cn";

const TONES: Record<Tone, string> = {
  neutral: "bg-ink/6 text-ink ring-ink/10",
  info: "bg-[#e6edf9] text-[#22407e] ring-[#22407e]/15",
  good: "bg-[#e0f1e8] text-accent ring-brand/15",
  warn: "bg-marigold-pale text-marigold-deep ring-marigold-deep/15",
  bad: "bg-ribbon-pale text-ribbon ring-ribbon/15",
  live: "bg-ribbon text-white ring-ribbon",
};

export const Tag = ({ tone = "neutral", className, children }: { tone?: Tone; className?: string; children: ReactNode }) => (
  <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[13px] font-semibold leading-5 ring-1 ring-inset", TONES[tone], className)}>
    {children}
  </span>
);

export const CourseStatusTag = ({ status }: { status: CourseStatus }) => (
  <Tag tone={COURSE_STATUS[status].tone}>{COURSE_STATUS[status].label}</Tag>
);
