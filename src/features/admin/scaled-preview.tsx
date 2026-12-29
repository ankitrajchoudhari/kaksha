"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** How wide a banner is on each screen. */
export const PREVIEW_WIDTHS = { phone: 358, tablet: 706, desktop: 1208 } as const;

/** Draws something at its real width and shrinks the picture of it to fit, so a small preview keeps the true layout. */
export function ScaledPreview({ width, children }: { width: number; children: ReactNode }) {
  const outside = useRef<HTMLDivElement>(null);
  const inside = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ scale: 1, height: 0 });
  useEffect(() => {
    const measure = () => {
      if (!outside.current || !inside.current) return;
      const scale = Math.min(1, outside.current.clientWidth / width);
      setSize({ scale, height: inside.current.offsetHeight * scale });
    };
    const watcher = new ResizeObserver(measure);
    watcher.observe(outside.current!);
    watcher.observe(inside.current!);
    return () => watcher.disconnect();
  }, [width]);
  return (
    <div ref={outside} className="overflow-hidden" style={{ height: size.height || undefined }}>
      <div ref={inside} className="origin-top-left" style={{ width, transform: `scale(${size.scale})`, marginLeft: `max(0px, calc((100% - ${width * size.scale}px) / 2))` }}>
        {children}
      </div>
    </div>
  );
}
