import { Star } from "@phosphor-icons/react/dist/ssr";
import { cn } from "@/lib/cn";

/** Five stars, the earned ones in yellow. The number is read out, so it isn't only a picture. */
export const Stars = ({ value, size = 18, className }: { value: number; size?: number; className?: string }) => (
  <span role="img" aria-label={`${value} out of 5 stars`} className={cn("inline-flex gap-0.5", className)}>
    {[1, 2, 3, 4, 5].map((star) => (
      <Star key={star} size={size} weight="fill" className={star <= Math.round(value) ? "text-star" : "text-line"} />
    ))}
  </span>
);
