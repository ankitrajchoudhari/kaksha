"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

/** How far from the pointer dots are pushed, as a share of the word's height. */
const REACH = 0.42;
/** Dots are drawn in this many colour steps, one path each, which is far quicker than one by one. */
const STEPS = 14;
const LOOKS = {
  /** On light backgrounds: near-black turning violet over the last letters. */
  dark: { from: [42, 43, 63], to: [122, 72, 200] },
  /** On navy: white turning lilac. */
  light: { from: [236, 236, 244], to: [183, 156, 245] },
} as const;

interface Dot {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  step: number;
}

/** The same scatter every time, so the word doesn't change when the window is resized. */
function makeRandom() {
  let seed = 7;
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

/** Writes the word on a hidden canvas and puts a dot wherever there is ink. */
function dotsFor(word: string, width: number, height: number, family: string): Dot[] {
  const page = Object.assign(document.createElement("canvas"), { width, height });
  const pen = page.getContext("2d", { willReadFrequently: true });
  if (!pen) return [];
  const font = (size: number) => `700 ${size}px ${family}`;
  pen.font = font(100);
  const size = Math.min((width * 0.96 * 100) / pen.measureText(word).width, height * 1.08);
  pen.font = font(size);
  pen.textAlign = "center";
  pen.fillText(word, width / 2, height / 2 + size * 0.35);
  const ink = pen.getImageData(0, 0, width, height).data;
  const gap = Math.max(2.6, size / 52);
  const random = makeRandom();
  const dots: Dot[] = [];
  for (let gridY = 0; gridY < height; gridY += gap) {
    for (let gridX = 0; gridX < width; gridX += gap) {
      const x = gridX + (random() - 0.5) * gap * 0.9;
      const y = gridY + (random() - 0.5) * gap * 0.9;
      const r = gap * (0.24 + random() * 0.17);
      if ((ink[(Math.round(y) * width + Math.round(x)) * 4 + 3] ?? 0) < 128) continue;
      // The colour turns over the last third of the word.
      const share = Math.min(1, Math.max(0, (x / width - 0.62) / 0.3));
      dots.push({ homeX: x, homeY: y, x, y, vx: 0, vy: 0, r, step: Math.round(share * (STEPS - 1)) });
    }
  }
  return dots;
}

/**
 * A word made of small dots that jump away from the pointer and spring back. It draws only while
 * something moves, so it costs nothing at rest. On load the dots fly together, except for people
 * who ask for less motion. Give it a width; the height follows.
 */
export function ParticleWord({ word, tone = "dark", className }: { word: string; tone?: keyof typeof LOOKS; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const pen = canvas?.getContext("2d");
    if (!canvas || !pen) return;
    const { from, to } = LOOKS[tone];
    const colors = Array.from({ length: STEPS }, (_, at) => `rgb(${from.map((value, i) => Math.round(value + ((to[i]! - value) * at) / (STEPS - 1))).join(" ")})`);
    const family = getComputedStyle(canvas).fontFamily;
    let dots: Dot[] = [];
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;
    let width = 0;
    let height = 0;
    let gone = false;
    let arrived = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const draw = () => {
      pen.clearRect(0, 0, width, height);
      colors.forEach((color, step) => {
        pen.fillStyle = color;
        pen.beginPath();
        for (const dot of dots) {
          if (dot.step !== step) continue;
          pen.moveTo(dot.x + dot.r, dot.y);
          pen.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
        }
        pen.fill();
      });
    };

    const tick = () => {
      frame = 0;
      const reach = height * REACH;
      let moving = false;
      for (const dot of dots) {
        if (pointer) {
          const dx = dot.x - pointer.x;
          const dy = dot.y - pointer.y;
          const distance = Math.hypot(dx, dy) || 1;
          if (distance < reach) {
            const push = ((1 - distance / reach) * reach * 0.075) / distance;
            dot.vx += dx * push;
            dot.vy += dy * push;
          }
        }
        dot.vx = (dot.vx + (dot.homeX - dot.x) * 0.045) * 0.84;
        dot.vy = (dot.vy + (dot.homeY - dot.y) * 0.045) * 0.84;
        dot.x += dot.vx;
        dot.y += dot.vy;
        if (Math.abs(dot.vx) + Math.abs(dot.vy) > 0.02) moving = true;
      }
      draw();
      if (moving) wake();
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const layOut = () => {
      const box = canvas.getBoundingClientRect();
      if (gone || box.width === 0 || (Math.round(box.width) === width && Math.round(box.height) === height)) return;
      width = Math.round(box.width);
      height = Math.round(box.height);
      const sharp = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * sharp;
      canvas.height = height * sharp;
      pen.setTransform(sharp, 0, 0, sharp, 0, 0);
      dots = dotsFor(word, width, height, family);
      if (!arrived) {
        arrived = true;
        for (const dot of dots) {
          dot.x += (Math.random() - 0.5) * width * 0.5;
          dot.y += (Math.random() - 0.5) * height * 1.6;
        }
        wake();
      }
      draw();
    };

    const onMove = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
      wake();
    };
    const onLeave = () => {
      pointer = null;
      wake();
    };
    const resized = new ResizeObserver(layOut);
    // The word is measured from its letters, so the font has to be there first.
    document.fonts.load(`700 100px ${family}`, word).catch(() => []).then(() => {
      if (!gone) resized.observe(canvas);
    });
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onMove);
    for (const end of ["pointerleave", "pointercancel"] as const) canvas.addEventListener(end, onLeave);
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      resized.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onMove);
      for (const end of ["pointerleave", "pointercancel"] as const) canvas.removeEventListener(end, onLeave);
    };
  }, [word, tone]);

  return <canvas ref={ref} role="img" aria-label={word} className={cn("block aspect-[4/1] w-full touch-pan-y font-display", className)} />;
}
