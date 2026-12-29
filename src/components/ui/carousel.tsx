"use client";

import { CaretLeft, CaretRight, Pause, Play } from "@phosphor-icons/react";
import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useAutoAdvance } from "@/lib/use-carousel";

const SWIPE_PX = 48;

export interface Slide {
  id: string;
  content: ReactNode;
}

/** The round white arrow used beside and below carousels. */
export function ArrowButton({ direction, label, onClick, className }: { direction: "previous" | "next"; label: string; onClick: () => void; className?: string }) {
  const ArrowIcon = direction === "next" ? CaretRight : CaretLeft;
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn("grid size-11 place-items-center rounded-full border border-line bg-paper text-ink shadow-lift transition-colors hover:bg-wall", className)}
    >
      <ArrowIcon size={20} weight="regular" />
    </button>
  );
}

/** One dot per slide or page. The dot is small; the part you can press is 24px. */
export function Dots({ count, index, label, onPick }: { count: number; index: number; label: string; onPick: (to: number) => void }) {
  return (
    <div className="flex items-center">
      {Array.from({ length: count }, (_, at) => (
        <button
          key={at}
          type="button"
          aria-label={`Go to ${label} ${at + 1}`}
          aria-current={at === index ? "true" : undefined}
          onClick={() => onPick(at)}
          className="group/dot grid h-6 min-w-6 place-items-center px-1"
        >
          <span className={cn("block h-2.5 rounded-full transition-[width,background-color]", at === index ? "w-10 bg-brand" : "w-2.5 bg-[#d3cee4] group-hover/dot:bg-accent-bright")} />
        </button>
      ))}
    </div>
  );
}

/**
 * Full-width slides, one at a time. It moves on by itself, round and round. It waits only while
 * the pointer is on a link or button inside a slide, or keyboard focus is in it, so nobody presses a
 * button that has just slid away; a pointer resting on the picture does not stop it. Arrows, dots, arrow keys and a swipe move it too, and Pause
 * stops it. People who ask for reduced motion get a fade instead of a slide. With one slide there is nothing to control, so no controls.
 * Phone: the arrows sit in the row with the dots. Tablet and up: at the sides of the slide.
 */
export function Carousel({ label, slides }: { label: string; slides: Slide[] }) {
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const { index, go } = useAutoAdvance(slides.length, !playing || held);
  // Which slide is leaving, and which way things move. Null until the first move, so nothing slides in on load.
  const [move, setMove] = useState<{ to: number; from: number | null; forward: boolean }>({ to: index, from: null, forward: true });
  if (move.to !== index) {
    const forward = index === (move.to + 1) % slides.length || (index > move.to && move.to !== (index + 1) % slides.length);
    setMove({ to: index, from: move.to, forward });
  }
  const swipeFrom = useRef<number | null>(null);
  // A swipe ends with a tap on whatever is under the finger; that tap must not open a link.
  const swiped = useRef(false);
  const many = slides.length > 1;

  const onKeyDown = (event: KeyboardEvent) => {
    if (!many || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    event.preventDefault();
    go(index + (event.key === "ArrowRight" ? 1 : -1));
  };
  const onPointerDown = (event: PointerEvent) => {
    swiped.current = false;
    if (many && event.pointerType === "touch") swipeFrom.current = event.clientX;
  };
  const onPointerUp = (event: PointerEvent) => {
    if (swipeFrom.current === null) return;
    const moved = event.clientX - swipeFrom.current;
    swipeFrom.current = null;
    swiped.current = Math.abs(moved) > SWIPE_PX;
    if (swiped.current) go(index + (moved < 0 ? 1 : -1));
  };

  return (
    <section aria-roledescription="carousel" aria-label={label} onKeyDown={onKeyDown}>
      <div
        className="relative"
        onFocusCapture={(event) => event.target.matches(":focus-visible") && setHeld(true)}
        onBlurCapture={() => setHeld(false)}
      >
        {/* Every slide sits in the same grid cell, so the carousel is as tall as the tallest one and never jumps. */}
        <div
          className="grid touch-pan-y overflow-hidden max-md:rounded-xl"
          aria-live={playing ? "off" : "polite"}
          onPointerOver={(event) => event.pointerType === "mouse" && setHeld((event.target as Element).closest("a, button") !== null)}
          onPointerLeave={() => setHeld(false)}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (swipeFrom.current = null)}
          onClickCapture={(event) => {
            if (!swiped.current) return;
            swiped.current = false;
            event.preventDefault();
          }}
        >
          {slides.map((slide, at) => (
            <div
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${at + 1} of ${slides.length}`}
              inert={at !== index}
              className={cn(
                "min-w-0 [grid-area:1/1]",
                at === index && move.from !== null && ["slide-in", move.forward ? "animate-in-right" : "animate-in-left"],
                at !== index && "pointer-events-none",
                at !== index && (at === move.from ? (move.forward ? "animate-out-left" : "animate-out-right") : "invisible"),
              )}
            >
              {slide.content}
            </div>
          ))}
        </div>
        {many &&
          (["previous", "next"] as const).map((direction) => (
            <ArrowButton
              key={direction}
              direction={direction}
              label={direction === "next" ? "Next slide" : "Previous slide"}
              onClick={() => go(index + (direction === "next" ? 1 : -1))}
              className={cn(
                "absolute z-10 max-md:-bottom-15 md:top-1/2 md:-translate-y-1/2",
                direction === "next" ? "right-0 md:-right-4 lg:-right-5" : "left-0 md:-left-4 lg:-left-5",
              )}
            />
          ))}
      </div>
      <div className="mt-4 min-h-11 md:mt-3">
        {many && (
          <div className="flex h-11 items-center justify-center gap-2">
            <Dots count={slides.length} index={index} label="slide" onPick={go} />
            <button
              type="button"
              aria-label={playing ? "Pause" : "Play"}
              onClick={() => setPlaying(!playing)}
              className="grid size-11 place-items-center rounded-full text-ink transition-colors hover:bg-wall"
            >
              {playing ? <Pause size={18} weight="regular" /> : <Play size={18} weight="regular" />}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
