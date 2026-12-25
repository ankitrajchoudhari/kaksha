import type { WalletTransaction } from "./types";

/** The balance is always worked out from the ledger. It is never stored on the user. */
export const balanceOf = (ledger: Pick<WalletTransaction, "coins">[]): number =>
  ledger.reduce((total, row) => total + row.coins, 0);

export interface PriceQuote {
  listPrice: number;
  discountPercent: number;
  price: number;
}

export function quotePrice(listPrice: number, discountPercent = 0): PriceQuote {
  return {
    listPrice,
    discountPercent,
    price: Math.round((listPrice * (100 - discountPercent)) / 100),
  };
}

export interface Affordability {
  canAfford: boolean;
  balanceAfter: number;
  shortBy: number;
}

export function checkAffordability(balance: number, price: number): Affordability {
  return {
    canAfford: balance >= price,
    balanceAfter: balance - price,
    shortBy: Math.max(0, price - balance),
  };
}
