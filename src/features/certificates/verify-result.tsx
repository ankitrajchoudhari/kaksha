"use client";

import { SealCheck, SealWarning, XCircle } from "@phosphor-icons/react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Load } from "@/components/ui/states";
import { useData } from "@/data/hooks";
import { formatDate, formatDateRange } from "@/lib/format";
import type { CertificateView } from "@/services/certificates";
import { VerifyForm } from "./verify-form";

const detailsOf = (certificate: CertificateView): [string, string | number][] => [
  ["Name", certificate.namePrinted],
  ["Course", certificate.courseTitle],
  ["Instructor", certificate.instructors.join(" and ")],
  ["Dates", formatDateRange(certificate.startsAt, certificate.endsAt)],
  ["Hours", certificate.totalHours],
  ["CPE credits", certificate.cpeCredits],
  ["Issued", formatDate(certificate.issuedAt)],
  ["Certificate ID", certificate.publicCode],
];

export function VerifyResult({ code }: { code: string }) {
  const query = useData("certificate.verify", { code });
  return (
    <Load query={query}>
      {(certificate) => {
        if (!certificate) {
          return (
            <div className="grid gap-8">
              <Verdict icon={<XCircle size={52} weight="duotone" />} tone="text-ribbon" title="Not found">
                We have no certificate with the ID {code}. Check for a typing mistake and try again.
              </Verdict>
              <VerifyForm initial={code} />
            </div>
          );
        }
        const valid = certificate.status === "valid";
        return (
          <>
            {valid ? (
              <Verdict icon={<SealCheck size={52} weight="duotone" />} tone="text-board" title="Valid">
                {certificate.organisation} issued this certificate.
              </Verdict>
            ) : (
              <Verdict icon={<SealWarning size={52} weight="duotone" />} tone="text-ribbon" title="Revoked">
                {certificate.organisation} withdrew this certificate
                {certificate.revokedAt && ` on ${formatDate(certificate.revokedAt)}`}. It should not be accepted.
              </Verdict>
            )}
            <dl className="mt-8 border-t-2 border-ink/80">
              {detailsOf(certificate).map(([label, value]) => (
                <div key={label} className="grid grid-cols-[8rem_1fr] gap-4 border-b border-line py-2.5">
                  <dt className="text-muted">{label}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            <Link href={`/courses/${certificate.courseSlug}`} className="mt-6 inline-block font-semibold underline underline-offset-4">
              See what this course covered
            </Link>
          </>
        );
      }}
    </Load>
  );
}

const Verdict = ({ icon, tone, title, children }: { icon: ReactNode; tone: string; title: string; children: ReactNode }) => (
  <div className="flex items-start gap-4">
    <span className={tone}>{icon}</span>
    <div>
      <h2 className={`text-4xl ${tone}`}>{title}</h2>
      <p className="mt-1 text-lg">{children}</p>
    </div>
  </div>
);
