import { COIN } from "@/config/brand";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";

export const CoinIcon = ({ size = 20, className }: { size?: number; className?: string }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden className={cn("shrink-0", className)}>
    <circle cx="12" cy="13.2" r="10" fill={COIN.shadow} />
    <circle cx="12" cy="11" r="10" fill={COIN.face} />
    <circle cx="12" cy="11" r="7.2" fill="none" stroke={COIN.shadow} strokeWidth="1.3" />
    <path d="M8.2 7.4h7.6M12 7.4v7.8M12 10.4c-1.2-1.2-3.4-.8-3.4 1s2.3 2.2 3.4.5m0-1.5c1.3-1.1 3.4-.7 3.4 1 0 1-.5 1.7-1.2 2.2" fill="none" stroke={COIN.mark} strokeWidth="1.4" strokeLinecap="round" />
  </svg>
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
