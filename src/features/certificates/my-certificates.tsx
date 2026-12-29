"use client";

import { ButtonLink } from "@/components/ui/button";
import { Empty, Load } from "@/components/ui/states";
import { useData } from "@/data/hooks";
import { CertificateActions } from "./certificate-actions";
import { CertificateFace } from "./certificate-face";

export function MyCertificates() {
  const query = useData("certificate.mine", undefined);
  return (
    <Load query={query}>
      {(certificates) =>
        certificates.length === 0 ? (
          <Empty title="No certificates yet" action={<ButtonLink href="/dashboard">Go to my classes</ButtonLink>}>
            Join enough classes in a workshop and your certificate appears here after the last one.
          </Empty>
        ) : (
          <ul className="grid gap-14 lg:grid-cols-2">
            {certificates.map((certificate) => (
              <li key={certificate.publicCode} className="grid content-start gap-6">
                <CertificateFace certificate={certificate} />
                {certificate.status === "valid" && <CertificateActions certificate={certificate} />}
              </li>
            ))}
          </ul>
        )
      }
    </Load>
  );
}
