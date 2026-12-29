import { randomCode } from "./codes";
import { ms } from "./time";
import type { Id, PartnerLink } from "./types";

export type CodeCheck =
  | { ok: true; link: PartnerLink }
  | { ok: false; reason: string };

/** A code works on one course only, while it is switched on, in date and under its limit. */
export function checkPartnerCode(link: PartnerLink | undefined, courseId: Id, now: number): CodeCheck {
  if (!link) return { ok: false, reason: "We don't recognise this code." };
  if (link.courseId !== courseId) return { ok: false, reason: "This code is for a different workshop." };
  if (!link.active) return { ok: false, reason: "This code has been turned off." };
  if (link.expiresAt && ms(link.expiresAt) <= now) return { ok: false, reason: "This code has expired." };
  if (link.maxUses !== null && link.usesCount >= link.maxUses) return { ok: false, reason: "This code has been fully used." };
  return { ok: true, link };
}

export const generatePartnerCode = (random: () => number = Math.random) => `PTR-${randomCode(6, random)}`;
