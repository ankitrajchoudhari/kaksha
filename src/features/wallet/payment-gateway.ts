import { BRAND } from "@/config/brand";
import type { GatewayEvent } from "@/services/wallet";

/**
 * The real checkout. Razorpay's script is loaded when someone pays, and its answer is only
 * used to know when to refresh. Coins are added by the server after Razorpay's signed webhook.
 */
interface RazorpayOptions {
  key: string;
  order_id: string;
  name: string;
  prefill: { email: string };
  theme: { color: string };
  handler: () => void;
  modal: { ondismiss: () => void };
}
declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open(): void };
  }
}

const SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

const loadScript = () =>
  new Promise<void>((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const script = Object.assign(document.createElement("script"), { src: SCRIPT, onload: () => resolve() });
    script.onerror = () => reject(new Error("The payment window couldn't load. Check your connection and try again."));
    document.head.append(script);
  });

export async function payWithRazorpay(order: { orderId: string; email: string; organisation: string }): Promise<"paid" | "dismissed"> {
  await loadScript();
  const { Razorpay } = window;
  const key = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  if (!Razorpay || !key) throw new Error("Payments aren't set up yet.");
  return new Promise((resolve) => {
    new Razorpay({
      key,
      order_id: order.orderId,
      name: order.organisation,
      prefill: { email: order.email },
      theme: { color: BRAND.graphite },
      handler: () => resolve("paid"),
      modal: { ondismiss: () => resolve("dismissed") },
    }).open();
  });
}

/** What the gateway would send us, made up for the demo. */
export const demoEvent = (orderId: string, method: string, outcome: GatewayEvent["outcome"]): GatewayEvent => ({
  orderId,
  method,
  outcome,
  gatewayPaymentId: `demo_${orderId}`,
});
