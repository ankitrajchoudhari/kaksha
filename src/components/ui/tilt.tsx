"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

const MAX_DEG = 8;

/**
 * Leans its content a few degrees toward the pointer, like a card picked up off a desk.
 * Mouse and pen only: on touch screens it stays still. The angles are CSS variables, so
 * React does not re-render while the pointer moves.
 */
export function Tilt({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  function lean(event: PointerEvent<HTMLDivElement>) {
    const element = ref.current;
    if (!element || event.pointerType === "touch") return;
    const box = element.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    element.style.setProperty("--tilt-x", `${(-y * MAX_DEG).toFixed(2)}deg`);
    element.style.setProperty("--tilt-y", `${(x * MAX_DEG).toFixed(2)}deg`);
  }

  function settle() {
    ref.current?.style.setProperty("--tilt-x", "0deg");
    ref.current?.style.setProperty("--tilt-y", "0deg");
  }

  return (
    <div ref={ref} onPointerMove={lean} onPointerLeave={settle} className={cn("[perspective:1200px]", className)}>
      <div className="size-full transition-transform duration-300 ease-out [transform:rotateX(var(--tilt-x,0deg))_rotateY(var(--tilt-y,0deg))] motion-reduce:transform-none">
        {children}
      </div>
    </div>
  );
}
