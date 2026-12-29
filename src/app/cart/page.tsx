import type { Metadata } from "next";
import { Page } from "@/components/layout/page";
import { CartView } from "@/features/cart/cart-view";

export const metadata: Metadata = { title: "Cart", robots: { index: false } };

export default function CartPage() {
  return (
    <Page title="Your cart">
      <CartView />
    </Page>
  );
}
