import Image from "next/image";
import type { CategoryId } from "@/domain/types";
import { cn } from "@/lib/cn";

interface SubjectPictureProps {
  category: CategoryId;
  /** tall for the subject cards, wide for everything else. */
  shape?: "tall" | "wide";
  sizes?: string;
  className?: string;
}

/**
 * The picture for a subject, from public/images/subjects. It fills its parent, which must be
 * positioned and have a height. The subject is always named in text beside it, so alt is empty.
 */
export const SubjectPicture = ({ category, shape = "wide", sizes = "(min-width:1024px) 400px, 100vw", className }: SubjectPictureProps) => (
  <Image src={`/images/subjects/${shape}/${category}.webp`} alt="" fill sizes={sizes} draggable={false} className={cn("select-none object-cover", className)} />
);
