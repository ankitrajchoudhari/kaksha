"use client";

import { ShoppingCartSimple } from "@phosphor-icons/react";
import Link from "next/link";
import { useCart } from "./cart-store";

/** The cart in the header, with how many courses are in it. */
export function CartLink() {
  const count = useCart().length;
  return (
    <Link href="/cart" aria-label={count ? `Cart, ${count}` : "Cart"} className="relative grid size-10 shrink-0 place-items-center rounded-lg text-ink transition-colors hover:text-brand">
      <ShoppingCartSimple size={22} />
      {count > 0 && (
        <span aria-hidden className="tabular absolute right-0 top-0 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-brand px-1 text-[0.6875rem] font-bold leading-none text-chalk">
          {count}
        </span>
      )}
    </Link>
  );
}
