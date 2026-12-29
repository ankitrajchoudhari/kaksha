import { CATEGORIES } from "@/config/catalog";
import type { CategoryId } from "@/domain/types";
import { cn } from "@/lib/cn";
import { IsoArt, type IsoBox } from "./iso";

const slab = (color: IsoBox["color"]): IsoBox => ({ at: [0, 0, 0], size: [4, 4, 0.35], color });

/** One object per category: a padlock, a bar chart, a chip, a server rack, a ledger, a table. Gold and red stay out: they mean coins and live. */
const ART: Record<CategoryId, IsoBox[]> = {
  security: [
    slab("line"),
    { at: [1, 1.5, 2.2], size: [0.45, 0.6, 1.3], color: "navy" },
    { at: [2.6, 1.5, 2.2], size: [0.45, 0.6, 1.3], color: "navy" },
    { at: [1, 1.5, 3.5], size: [2.05, 0.6, 0.45], color: "navy" },
    { at: [0.6, 1, 0.35], size: [2.85, 1.7, 1.9], color: "subject" },
    { at: [1.75, 2.7, 0.95], size: [0.5, 0.08, 0.8], color: "white" },
  ],
  data: [
    slab("line"),
    { at: [0.5, 0.5, 0.35], size: [0.75, 0.9, 1.1], color: "navy" },
    { at: [1.6, 0.5, 0.35], size: [0.75, 0.9, 1.9], color: "white" },
    { at: [2.7, 0.5, 0.35], size: [0.75, 0.9, 3], color: "subject" },
    { at: [0.5, 2.3, 0.35], size: [2.95, 0.9, 0.3], color: "navy" },
  ],
  ai: [
    slab("line"),
    ...[0.7, 1.6, 2.5].flatMap((offset): IsoBox[] => [
      { at: [offset, 0.2, 0.35], size: [0.4, 0.5, 0.25], color: "subject" },
      { at: [0.2, offset, 0.35], size: [0.5, 0.4, 0.25], color: "subject" },
    ]),
    { at: [0.7, 0.7, 0.35], size: [2.6, 2.6, 0.7], color: "navy" },
    { at: [1.3, 1.3, 1.05], size: [1.4, 1.4, 0.55], color: "white" },
    { at: [1.7, 1.7, 1.6], size: [0.6, 0.6, 0.5], color: "subject" },
    ...[0.7, 1.6, 2.5].flatMap((offset): IsoBox[] => [
      { at: [offset, 3.3, 0.35], size: [0.4, 0.5, 0.25], color: "subject" },
      { at: [3.3, offset, 0.35], size: [0.5, 0.4, 0.25], color: "subject" },
    ]),
  ],
  cloud: [
    slab("line"),
    ...[0.35, 1.35, 2.35].flatMap((z): IsoBox[] => [
      { at: [0.8, 0.8, z], size: [2.3, 2.3, 0.85], color: "navy" },
      { at: [1.1, 3.1, z + 0.3], size: [0.9, 0.06, 0.25], color: "white" },
      { at: [2.4, 3.1, z + 0.3], size: [0.35, 0.06, 0.25], color: "subject" },
    ]),
  ],
  finance: [
    slab("line"),
    { at: [0.5, 0.5, 0.35], size: [2.9, 2.2, 0.45], color: "subject" },
    { at: [0.6, 0.6, 0.8], size: [2.7, 2, 0.35], color: "white" },
    { at: [0.5, 0.5, 1.15], size: [2.9, 2.2, 0.2], color: "subject" },
    { at: [1, 0.8, 1.35], size: [0.9, 0.9, 0.3], color: "navy" },
    { at: [1.05, 0.85, 1.65], size: [0.9, 0.9, 0.3], color: "navy" },
    { at: [0.95, 0.8, 1.95], size: [0.9, 0.9, 0.3], color: "navy" },
  ],
  leadership: [
    slab("line"),
    { at: [1.6, 0.3, 0.35], size: [0.8, 0.6, 1.3], color: "subject" },
    { at: [0.3, 1.6, 0.35], size: [0.6, 0.8, 1.3], color: "navy" },
    { at: [1.1, 1.1, 0.35], size: [1.8, 1.8, 1], color: "white" },
    { at: [1.5, 1.4, 1.35], size: [0.8, 0.6, 0.08], color: "navy" },
    { at: [3.1, 1.6, 0.35], size: [0.6, 0.8, 1.3], color: "subject" },
    { at: [1.6, 3.1, 0.35], size: [0.8, 0.6, 1.3], color: "navy" },
  ],
};

interface CourseArtProps {
  category: CategoryId;
  /** On a panel already painted in the subject's colour, the drawing uses a pale version so it stands out. */
  onColour?: boolean;
  className?: string;
}

export const CourseArt = ({ category, onColour, className }: CourseArtProps) => (
  <IsoArt
    boxes={ART[category]}
    subject={onColour ? `color-mix(in srgb, ${CATEGORIES[category].color} 38%, white)` : CATEGORIES[category].color}
    className={cn("size-full", className)}
  />
);
