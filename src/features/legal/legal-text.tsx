"use client";

import { Load } from "@/components/ui/states";
import { useData } from "@/data/hooks";
import { formatNumber, formatRupees, plural } from "@/lib/format";
import type { SiteInfo } from "@/services/catalog";

export type LegalPageId = "terms" | "privacy" | "refunds" | "contact";
type Section = [heading: string, text: string];

/** Working drafts that follow the platform's settings. The organisation's lawyer should replace them. */
const TEXT: Record<LegalPageId, (site: SiteInfo) => Section[]> = {
  terms: (site) => [
    ["Your account", "You need an account to enrol. Keep your password to yourself, and use your real name if you want it on a certificate."],
    ["Coins", `${formatRupees(site.recharge.amountInr)} buys ${formatNumber(site.recharge.coins)} coins. Coins can only be spent on workshops here. They can't be moved to another person.`],
    ["Classes", "Your join links are personal. Opening one marks you as present, so sharing it marks you and not the other person."],
    ["Recordings", `Recordings stay up for ${plural(site.recordingDays, "day")} after each class. They are for you alone. Copying or sharing them is not allowed.`],
    ["Certificates", `You earn a certificate by joining at least ${site.thresholdPercent}% of a workshop's classes. A certificate issued by mistake can be revoked.`],
  ],
  privacy: () => [
    ["What we keep", "Your name, email address, phone number if you add it, the workshops you join, which classes you attended and your wallet history."],
    ["Why", "To run your classes, send your links and invoices, and issue certificates."],
    ["Who sees it", "Instructors see the names, emails and attendance of their own learners. Partners see only how many people used their link."],
    ["Certificates are public", "Anyone who has a certificate ID can see the name printed on it and the workshop details. Nothing else about you is shown."],
    ["Payments", "Card and UPI details go to the payment company. They never reach us."],
    ["Your choices", "You can ask us to correct or delete your account. Invoices are kept for as long as the law requires."],
  ],
  refunds: (site) => [
    ["If we cancel a workshop", "Every coin you paid for it goes back to your wallet automatically."],
    ["Unused coins", "Coins you haven't spent stay in your wallet and are not paid out as money."],
    ["A payment that went wrong", `If money left your account and no coins arrived, write to ${site.organisation.contact} with the payment ID.`],
  ],
  contact: (site) => [
    ["Email", site.organisation.contact],
    ["Address", site.organisation.address],
    ["Before you write", "For a class or recording problem, include the workshop name. For a payment problem, include the payment ID from your bank or UPI app."],
  ],
};

export function LegalText({ page }: { page: LegalPageId }) {
  const site = useData("site.info", undefined);
  return (
    <Load query={site}>
      {(data) => (
        <div className="grid gap-8">
          {TEXT[page](data).map(([heading, text]) => (
            <section key={heading}>
              <h2 className="text-2xl">{heading}</h2>
              <p className="mt-2 max-w-prose text-lg">{text}</p>
            </section>
          ))}
        </div>
      )}
    </Load>
  );
}
