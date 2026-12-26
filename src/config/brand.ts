/**
 * The brand palette for places CSS can't reach: PDFs, the 3D coin, QR codes and the payment
 * window. The same values are the colour tokens in app/globals.css; change both together.
 *
 * Warm paper, graphite ink and one terracotta accent. Gold belongs to coins and nothing else.
 */
export const BRAND = {
  paper: "#ffffff",
  canvas: "#faf8f4",
  ink: "#1a181d",
  muted: "#6f6a63",
  line: "#ebe5da",
  graphite: "#1d1b20",
  accent: "#b4532c",
} as const;

/** One coin, drawn the same way by the SVG icon and the 3D scene. */
export const COIN = {
  face: "#f5b429",
  raised: "#ffd673",
  rim: "#e0a01c",
  edge: "#a86f05",
  shadow: "#b57a06",
  mark: "#7a4f00",
} as const;
