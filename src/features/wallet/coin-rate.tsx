"use client";

import { useData } from "@/data/hooks";
import { formatNumber, formatRupees } from "@/lib/format";

/** "₹1,000 puts 1,000 coins in your wallet", at today's rate from the admin settings. */
export function CoinRate({ className }: { className?: string }) {
  const recharge = useData("site.info", undefined).data?.recharge;
  return <span className={className}>{recharge ? `${formatRupees(recharge.amountInr)} puts ${formatNumber(recharge.coins)} coins in your wallet` : "Recharge once, then pay for any workshop"}</span>;
}
