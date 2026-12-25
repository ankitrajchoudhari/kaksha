import type { ReactNode } from "react";
import { COURSE_STATUS, type Tone } from "@/config/catalog";
import type { CourseStatus } from "@/domain/types";
import { cn } from "@/lib/cn";

const TONES: Record<Tone, string> = {
  neutral: "bg-ink/8 text-ink",
  info: "bg-[#dfe7f6] text-[#22407e]",
  good: "bg-[#d9ece2] text-board",
  warn: "bg-marigold-pale text-marigold-deep",
  bad: "bg-ribbon-pale text-ribbon",
  live: "bg-ribbon text-white",
};

export const Tag = ({ tone = "neutral", className, children }: { tone?: Tone; className?: string; children: ReactNode }) => (
  <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm px-2 py-0.5 text-[15px] font-semibold leading-snug", TONES[tone], className)}>
    {children}
  </span>
);

export const CourseStatusTag = ({ status }: { status: CourseStatus }) => (
  <Tag tone={COURSE_STATUS[status].tone}>{COURSE_STATUS[status].label}</Tag>
);
