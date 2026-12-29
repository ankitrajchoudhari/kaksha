import { COMPANY } from "@/config/brand";
import { env } from "@/config/env";
import type { CertificateView } from "@/services/certificates";

/**
 * The sample on the home page. It is labelled as a sample, invents no person, and its QR code
 * opens this site's real check page instead of an address that leads nowhere.
 */
export const SAMPLE_CERTIFICATE: CertificateView = {
  publicCode: "SAMPLE",
  status: "valid",
  revokedAt: null,
  namePrinted: "Your name here",
  cpeCredits: 16,
  totalHours: 16,
  issuedAt: "2026-11-29T12:00:00Z",
  courseTitle: "The course you finished",
  courseSlug: "",
  category: "security",
  instructors: ["your course's instructors"],
  startsAt: "2026-11-07T04:30:00Z",
  endsAt: "2026-11-29T06:30:00Z",
  organisation: COMPANY,
  verifyUrl: `${env.appUrl}/verify`,
};

export const SAMPLE_CAPTION = "Sample certificate. Yours shows your name, your course and its own ID.";
