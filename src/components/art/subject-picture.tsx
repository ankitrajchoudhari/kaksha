import Image from "next/image";
import type { CategoryId } from "@/domain/types";
import { cn } from "@/lib/cn";

interface SubjectPictureProps {
  category: CategoryId;
  /** The course's own picture, which wins over its subject's. */
  cover?: string | null;
  /** tall for the subject cards, wide for everything else. */
  shape?: "tall" | "wide";
  sizes?: string;
  className?: string;
}

/**
 * The picture for a subject, from public/images/subjects. It fills its parent, which must be
 * positioned and have a height. The subject is always named in text beside it, so alt is empty.
 */
export const SubjectPicture = ({ category, cover, shape = "wide", sizes = "(min-width:1024px) 400px, 100vw", className }: SubjectPictureProps) =>
  cover ? (
    // Uploaded by staff, already small, and sometimes on another address, so next/image has nothing to add.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={cover} alt="" loading="lazy" draggable={false} className={cn("absolute inset-0 size-full select-none object-cover", className)} />
  ) : (
  <Image src={`/images/subjects/${shape}/${category}.webp`} alt="" fill sizes={sizes} draggable={false} className={cn("select-none object-cover", className)} />
  );
