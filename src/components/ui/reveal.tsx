"use client";

import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react";

interface RevealProps {
  as?: ElementType;
  /** Stagger siblings by passing their index. */
  delay?: number;
  className?: string;
  children: ReactNode;
}

const STEP_MS = 70;
/** An element shows once its top passes this share of the screen height. */
const TRIGGER = 0.92;

/*
 * One scroll listener serves every <Reveal> on the page. It checks positions rather than
 * waiting for an edge crossing, so a jump (End key, anchor link, fast fling) that skips
 * straight past an element still shows it.
 */
const waiting = new Map<Element, () => void>();
let frame = 0;

const reached = (element: Element) => element.getBoundingClientRect().top < window.innerHeight * TRIGGER;

function check() {
  frame = 0;
  for (const [element, show] of waiting) {
    if (!reached(element)) continue;
    show();
    waiting.delete(element);
  }
  if (waiting.size === 0) stopListening();
}

const schedule = () => {
  frame ||= requestAnimationFrame(check);
};

function startListening() {
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
}

function stopListening() {
  window.removeEventListener("scroll", schedule);
  window.removeEventListener("resize", schedule);
}

function watch(element: Element, show: () => void) {
  if (waiting.size === 0) startListening();
  waiting.set(element, show);
  return () => {
    waiting.delete(element);
    if (waiting.size === 0) stopListening();
  };
}

/**
 * Fades its content up the first time it scrolls into view. The styles live in globals.css
 * under [data-reveal]. The server renders it visible, so the page reads fine without
 * JavaScript, and reduced-motion users see everything at once.
 */
export function Reveal({ as: Tag = "div", delay = 0, className, children }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"idle" | "waiting" | "shown">("idle");

  useEffect(() => {
    const element = ref.current;
    if (!element || reached(element)) return setState("shown");
    setState("waiting");
    return watch(element, () => setState("shown"));
  }, []);

  return (
    <Tag
      ref={ref}
      className={className}
      data-reveal={state === "idle" ? undefined : state}
      style={delay ? ({ "--reveal-delay": `${delay * STEP_MS}ms` } as CSSProperties) : undefined}
    >
      {children}
    </Tag>
  );
}
