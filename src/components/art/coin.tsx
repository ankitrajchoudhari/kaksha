import Image from "next/image";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";

/** The coin at text size: a simpler face with a dark mark, so it still reads at 14px. */
export const CoinIcon = ({ size = 20, className }: { size?: number; className?: string }) => (
  <Image src="/images/coin/small.webp" alt="" width={size} height={size} unoptimized draggable={false} className={cn("shrink-0 select-none", className)} />
);

/** The big 3D coin. It turns under the pointer, and again each time `turns` changes. */
export const Coin3d = ({ turns = 0, className }: { turns?: number; className?: string }) => (
  <span key={turns} aria-hidden className={cn("coin-3d", turns > 0 && "coin-turning", className)} />
);

/** The one way a price or balance is written. */
export const Coins = ({ amount, size = 20, className, signed }: { amount: number; size?: number; className?: string; signed?: boolean }) => (
  <span className={cn("tabular inline-flex items-center gap-1.5 whitespace-nowrap font-semibold", className)}>
    <CoinIcon size={size} />
    {signed && amount > 0 && "+"}
    {formatNumber(amount)}
    <span className="sr-only"> coins</span>
  </span>
);
