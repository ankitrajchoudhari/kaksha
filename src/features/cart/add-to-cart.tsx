"use client";

import { ShoppingCartSimple } from "@phosphor-icons/react";
import { Button, ButtonLink } from "@/components/ui/button";
import { addToCart, useCart } from "./cart-store";

interface AddToCartProps {
  slug: string;
  className?: string;
  /** Small and without the cart picture, for cards. */
  compact?: boolean;
  /** Filled, for places where it is the main thing to press. */
  primary?: boolean;
}

export function AddToCart({ slug, className, compact, primary }: AddToCartProps) {
  const look = { size: compact ? ("sm" as const) : ("lg" as const), className };
  return useCart().includes(slug) ? (
    <ButtonLink href="/cart" variant="outline" {...look}>
      Go to cart
    </ButtonLink>
  ) : (
    <Button variant={primary ? "primary" : "outline"} {...look} onClick={() => addToCart(slug)}>
      {!compact && <ShoppingCartSimple size={18} />} Add to cart
    </Button>
  );
}
