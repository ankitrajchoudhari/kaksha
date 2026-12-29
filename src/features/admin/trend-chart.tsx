"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { formatDayMonth } from "@/lib/format";
import type { Trends } from "@/services/trends";

type Point = Trends["points"][number];

/** "12 Dec", or "8 Dec to 14 Dec" when one bar covers a week. */
const nameOf = (point: Point) => (point.from === point.to ? formatDayMonth(point.from) : `${formatDayMonth(point.from)} to ${formatDayMonth(point.to)}`);

/** The next round number above the highest value: 1, 2, 4, 5 or 10 times a power of ten, so the lines halve cleanly. */
export function niceTop(highest: number) {
  if (highest <= 2) return 2;
  const power = 10 ** Math.floor(Math.log10(highest));
  const top = [1, 2, 4, 5, 10].find((step) => step * power >= highest)! * power;
  return top % 2 ? top + 1 : top;
}

interface TrendChartProps {
  title: string;
  /** The total for the period, beside the title. */
  total: string;
  points: Point[];
  measure: "rupees" | "enrolments" | "learners";
  show: (value: number) => string;
  className?: string;
}

/**
 * One measure over time, as columns. Pointing at a column, or the arrow keys once the chart has
 * focus, says its exact value. "Show as a table" has every number for anyone who can't use the picture.
 */
export function TrendChart({ title, total, points, measure, show, className }: TrendChartProps) {
  const [at, setAt] = useState<number | null>(null);
  const top = niceTop(Math.max(...points.map((point) => point[measure])));
  const chosen = at === null ? null : points[at];
  // First, middle and last are enough to read the axis, and never run into each other.
  const ticks = [points[0]!, points[Math.floor(points.length / 2)]!, points.at(-1)!];

  function onKeyDown(event: KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    setAt((current) => Math.min(points.length - 1, Math.max(0, (current ?? (step > 0 ? -1 : points.length)) + step)));
  }

  return (
    <Panel title={title} aside={<span className="text-xl font-semibold">{total}</span>} className={className}>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 text-xs text-muted">
        <div aria-hidden className="tabular flex h-48 flex-col justify-between text-right leading-none">
          <span className="-mt-1.5">{show(top)}</span>
          <span>{show(top / 2)}</span>
          <span className="-mb-1.5">{show(0)}</span>
        </div>
        <div
          role="group"
          tabIndex={0}
          aria-label={`${title}. Use the left and right arrow keys to read each ${points[0]!.from === points[0]!.to ? "day" : "week"}.`}
          className="relative h-48 rounded-sm"
          onKeyDown={onKeyDown}
          onPointerLeave={() => setAt(null)}
          onBlur={() => setAt(null)}
        >
          {[0, 50, 100].map((line) => (
            <span key={line} aria-hidden className="absolute inset-x-0 h-px bg-line" style={{ bottom: `${line}%` }} />
          ))}
          <div aria-hidden className="absolute inset-0 flex">
            {points.map((point, index) => (
              <div key={point.from} className="flex h-full min-w-0 flex-1 items-end justify-center px-px" onPointerEnter={() => setAt(index)} onPointerDown={() => setAt(index)}>
                <div
                  className={cn("w-full max-w-6 rounded-t bg-brand transition-[height,opacity] duration-300", at !== null && at !== index && "opacity-45")}
                  style={{ height: `${(point[measure] / top) * 100}%`, minHeight: point[measure] ? 3 : 0 }}
                />
              </div>
            ))}
          </div>
          {chosen && (
            <div
              role="status"
              className="pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-md border border-line bg-paper px-3 py-2 text-ink shadow-card"
              style={at! < points.length / 2 ? { left: `calc(${((at! + 1) / points.length) * 100}% + 4px)` } : { right: `calc(${((points.length - at!) / points.length) * 100}% + 4px)` }}
            >
              <span className="block text-base font-semibold">{show(chosen[measure])}</span>
              <span className="text-muted">{nameOf(chosen)}</span>
            </div>
          )}
        </div>
        <span />
        <div aria-hidden className="mt-2 flex justify-between">
          {ticks.map((point) => (
            <span key={point.from}>{formatDayMonth(point.from)}</span>
          ))}
        </div>
      </div>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer font-medium text-accent">Show as a table</summary>
        <div className="mt-2 max-h-56 overflow-y-auto">
          <table className="w-full">
            <caption className="sr-only">{title}</caption>
            <tbody>
              {points.map((point) => (
                <tr key={point.from} className="border-b border-line">
                  <th scope="row" className="py-1.5 text-left font-normal">{nameOf(point)}</th>
                  <td className="tabular py-1.5 text-right font-medium">{show(point[measure])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </Panel>
  );
}

/** The white box every part of the overview sits in. */
export const Panel = ({ title, aside, className, children }: { title: string; aside?: ReactNode; className?: string; children: ReactNode }) => (
  <section className={cn("min-w-0 rounded-xl border border-line bg-paper p-5 md:p-6", className)}>
    <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h2 className="text-lg font-semibold">{title}</h2>
      {aside}
    </div>
    {children}
  </section>
);
