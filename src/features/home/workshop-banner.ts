import "server-only";
import { existsSync } from "node:fs";
import { join } from "node:path";

const FILES = ["workshop.png", "workshop.jpg"];

/** The address of the workshop picture in public/banners, or null until one is saved there. */
export function workshopBanner(): string | null {
  const file = FILES.find((name) => existsSync(join(process.cwd(), "public", "banners", name)));
  return file ? `/banners/${file}` : null;
}
