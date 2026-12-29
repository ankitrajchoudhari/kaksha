import type { ReactNode } from "react";
import { COURSE_STATUS, type Tone } from "@/config/catalog";
import type { CourseStatus } from "@/domain/types";
import { cn } from "@/lib/cn";

const TONES: Record<Tone, string> = {
  neutral: "text-muted",
  info: "text-ink",
  good: "text-accent",
  warn: "text-ink",
  bad: "text-ribbon",
  live: "text-ribbon before:animate-pulse-dot",
};

/** A word or two of status: a small dot and coloured text, with no filled shape behind it. */
export const Tag = ({ tone = "neutral", className, children }: { tone?: Tone; className?: string; children: ReactNode }) => (
  <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm text-xs font-semibold leading-5 before:size-1.5 before:shrink-0 before:rounded-full before:bg-current before:content-['']", TONES[tone], className)}>
    {children}
  </span>
);

export const CourseStatusTag = ({ status }: { status: CourseStatus }) => (
  <Tag tone={COURSE_STATUS[status].tone}>{COURSE_STATUS[status].label}</Tag>
);
