import type { CategoryId } from "@/domain/types";
import { cn } from "@/lib/cn";
import { IsoArt, type IsoBox } from "./iso";

const slab = (color: IsoBox["color"]): IsoBox => ({ at: [0, 0, 0], size: [4, 4, 0.35], color });

/** One object per category: a padlock, a bar chart, a chip, a server rack, a ledger, a table. */
const ART: Record<CategoryId, IsoBox[]> = {
  security: [
    slab("navy"),
    { at: [1, 1.5, 2.2], size: [0.45, 0.6, 1.3], color: "slate" },
    { at: [2.6, 1.5, 2.2], size: [0.45, 0.6, 1.3], color: "slate" },
    { at: [1, 1.5, 3.5], size: [2.05, 0.6, 0.45], color: "slate" },
    { at: [0.6, 1, 0.35], size: [2.85, 1.7, 1.9], color: "marigold" },
    { at: [1.75, 2.7, 0.95], size: [0.5, 0.08, 0.8], color: "navy" },
  ],
  data: [
    slab("board"),
    { at: [0.5, 0.5, 0.35], size: [0.75, 0.9, 1.1], color: "sky" },
    { at: [1.6, 0.5, 0.35], size: [0.75, 0.9, 1.9], color: "marigold" },
    { at: [2.7, 0.5, 0.35], size: [0.75, 0.9, 3], color: "ribbon" },
    { at: [0.5, 2.3, 0.35], size: [2.95, 0.9, 0.3], color: "paper" },
  ],
  ai: [
    slab("board"),
    ...[0.7, 1.6, 2.5].flatMap((offset): IsoBox[] => [
      { at: [offset, 0.2, 0.35], size: [0.4, 0.5, 0.25], color: "marigold" },
      { at: [0.2, offset, 0.35], size: [0.5, 0.4, 0.25], color: "marigold" },
    ]),
    { at: [0.7, 0.7, 0.35], size: [2.6, 2.6, 0.7], color: "navy" },
    { at: [1.3, 1.3, 1.05], size: [1.4, 1.4, 0.55], color: "sky" },
    { at: [1.7, 1.7, 1.6], size: [0.6, 0.6, 0.5], color: "ribbon" },
    ...[0.7, 1.6, 2.5].flatMap((offset): IsoBox[] => [
      { at: [offset, 3.3, 0.35], size: [0.4, 0.5, 0.25], color: "marigold" },
      { at: [3.3, offset, 0.35], size: [0.5, 0.4, 0.25], color: "marigold" },
    ]),
  ],
  cloud: [
    slab("sky"),
    ...[0.35, 1.35, 2.35].flatMap((z): IsoBox[] => [
      { at: [0.8, 0.8, z], size: [2.3, 2.3, 0.85], color: "slate" },
      { at: [1.1, 3.1, z + 0.3], size: [0.9, 0.06, 0.25], color: "marigold" },
      { at: [2.4, 3.1, z + 0.3], size: [0.35, 0.06, 0.25], color: "ribbon" },
    ]),
  ],
  finance: [
    slab("ribbon"),
    { at: [0.5, 0.5, 0.35], size: [2.9, 2.2, 0.45], color: "navy" },
    { at: [0.6, 0.6, 0.8], size: [2.7, 2, 0.35], color: "paper" },
    { at: [0.5, 0.5, 1.15], size: [2.9, 2.2, 0.2], color: "board" },
    { at: [1, 0.8, 1.35], size: [0.9, 0.9, 0.3], color: "marigold" },
    { at: [1.05, 0.85, 1.65], size: [0.9, 0.9, 0.3], color: "marigold" },
    { at: [0.95, 0.8, 1.95], size: [0.9, 0.9, 0.3], color: "marigold" },
  ],
  leadership: [
    slab("marigold"),
    { at: [1.6, 0.3, 0.35], size: [0.8, 0.6, 1.3], color: "ribbon" },
    { at: [0.3, 1.6, 0.35], size: [0.6, 0.8, 1.3], color: "navy" },
    { at: [1.1, 1.1, 0.35], size: [1.8, 1.8, 1], color: "wood" },
    { at: [1.5, 1.4, 1.35], size: [0.8, 0.6, 0.08], color: "paper" },
    { at: [3.1, 1.6, 0.35], size: [0.6, 0.8, 1.3], color: "board" },
    { at: [1.6, 3.1, 0.35], size: [0.8, 0.6, 1.3], color: "sky" },
  ],
};

export const CourseArt = ({ category, className }: { category: CategoryId; className?: string }) => (
  <IsoArt boxes={ART[category]} className={cn("size-full", className)} />
);

export const CLASSROOM_ART: IsoBox[] = [
  { at: [0, 0, 0], size: [7, 7, 0.3], color: "paper" },
  { at: [0, 0, 0.3], size: [7, 0.3, 4], color: "sky" },
  { at: [0, 0.3, 0.3], size: [0.3, 6.7, 4], color: "paper" },
  { at: [1, 0.3, 1.6], size: [4.6, 0.12, 2], color: "board" },
  ...[2, 4.4].flatMap((y) =>
    [1.2, 4].flatMap((x): IsoBox[] => [
      { at: [x, y, 0.3], size: [2, 0.7, 0.9], color: "wood" },
      { at: [x, y + 1, 0.3], size: [2, 0.5, 0.5], color: "navy" },
    ]),
  ),
];
