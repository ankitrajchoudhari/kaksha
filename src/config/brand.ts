/** The company. The admin settings start with this name, and it is what certificates and invoices print. */
export const COMPANY = "DeepTrustxAI";
/** The part of the company that runs the workshops and online classes. Written small, under the company name. */
export const SUB_BRAND = "Kaksha";

/**
 * The brand palette for places CSS can't reach: PDFs, QR codes and the payment
 * window. They match the colour tokens in app/globals.css, except paper: print needs pure white, the screen a softer one.
 *
 * White, cool grey and violet. Gold belongs to coins and nothing else.
 */
export const BRAND = {
  paper: "#ffffff",
  canvas: "#f6f7fa",
  ink: "#2a2b3f",
  muted: "#5a5d6e",
  line: "#dcdfe6",
  brand: "#6440b4",
  accent: "#6440b4",
} as const;
