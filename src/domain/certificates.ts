import type { Settings } from "./types";

export interface Participation {
  attended: number;
  total: number;
  percent: number;
  qualifies: boolean;
  /** How many more sessions the learner needs, assuming they miss none of the rest. */
  stillNeeded: number;
}

export function participation(
  attended: number,
  total: number,
  { participationThresholdPercent }: Pick<Settings, "participationThresholdPercent">,
): Participation {
  const required = Math.ceil((total * participationThresholdPercent) / 100);
  return {
    attended,
    total,
    percent: total === 0 ? 0 : Math.round((attended / total) * 100),
    qualifies: total > 0 && attended >= required,
    stillNeeded: Math.max(0, required - attended),
  };
}

export const defaultCpeCredits = (hours: number, settings: Pick<Settings, "cpeCreditsPerHour">) =>
  Math.round(hours * settings.cpeCreditsPerHour * 2) / 2;

export interface LinkedInCertificate {
  courseTitle: string;
  organisation: string;
  issuedAt: string;
  publicCode: string;
  verifyUrl: string;
}

/** LinkedIn's "add to profile" form, already filled in. */
export function linkedInAddUrl(certificate: LinkedInCertificate): string {
  const issued = new Date(certificate.issuedAt);
  const query = new URLSearchParams({
    startTask: "CERTIFICATION_NAME",
    name: certificate.courseTitle,
    organizationName: certificate.organisation,
    issueYear: String(issued.getUTCFullYear()),
    issueMonth: String(issued.getUTCMonth() + 1),
    certUrl: certificate.verifyUrl,
    certId: certificate.publicCode,
  });
  return `https://www.linkedin.com/profile/add?${query}`;
}
