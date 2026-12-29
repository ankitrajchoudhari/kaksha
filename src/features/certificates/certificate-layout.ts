import type { CertificateView } from "@/services/certificates";

/**
 * The certificate is one picture, the design without a name, signatures or number, and the words
 * printed on it. Screen and PDF both use this file, so they always say the same in the same place.
 * Every measure is a share of the page's width; the page is A4 on its side.
 */
export const CERTIFICATE_BLANK = "/images/certificate-blank.jpg";

export const PLACE = {
  name: { top: 0.279, size: 0.041 },
  body: { top: 0.366, side: 0.075, size: 0.0195, line: 2.05 },
  facts: { top: 0.497, size: 0.0125 },
  signer: { top: 0.532, size: 0.021, left: 0.06, right: 0.64, width: 0.37, rightWidth: 0.24 },
  qr: { top: 0.527, size: 0.082 },
  number: { bottom: 0.018, right: 0.045, size: 0.0145 },
} as const;

/** The two people named on the design. Their signatures are not in the public picture: the QR code is the proof. */
export const SIGNERS = ["Narayanaswamy NS", "Jaimandeep Singh, PhD"] as const;

const ORDINALS: Record<string, string> = { one: "st", two: "nd", few: "rd", other: "th" };
const parts = (iso: string) => {
  const get = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...options }).format(new Date(iso));
  const day = Number(get({ day: "numeric" }));
  return { day: `${day}${ORDINALS[new Intl.PluralRules("en", { type: "ordinal" }).select(day)]}`, month: get({ month: "long" }), year: get({ year: "numeric" }) };
};

/** "on 26th September 2026", or "from 7th November to 29th November 2026". */
export function certificateDates(startsAt: string, endsAt: string) {
  const [from, to] = [parts(startsAt), parts(endsAt)];
  if (from.day === to.day && from.month === to.month && from.year === to.year) return `on ${to.day} ${to.month} ${to.year}`;
  return `from ${from.day} ${from.month}${from.year === to.year ? "" : ` ${from.year}`} to ${to.day} ${to.month} ${to.year}`;
}

/** Long names and titles are set smaller, so they stay on their lines. */
export const nameSize = (name: string) => PLACE.name.size * Math.min(1, 24 / Math.max(1, name.length));

export const certificateWords = (certificate: CertificateView) => ({
  before: `for successfully completing the hands-on workshop held ${certificateDates(certificate.startsAt, certificate.endsAt)}, on `,
  title: certificate.courseTitle,
  after: ", conducted by DeepTrustxAI Pvt. Ltd. in collaboration with ASTRA Lab, CSE Department, IIT Madras.",
  facts: `${certificate.totalHours} hours of live classes, ${certificate.cpeCredits} CPE credits`,
  number: `Certificate No.: ${certificate.publicCode.replaceAll("-", "/")}`,
});
