import { VerifyForm } from "@/features/certificates/verify-form";
import { CertificateFace } from "@/features/certificates/certificate-face";
import type { CertificateView } from "@/services/certificates";

const SPECIMEN: CertificateView = {
  publicCode: "CERT-SAMPLE",
  status: "valid",
  revokedAt: null,
  namePrinted: "Your name here",
  cpeCredits: 16,
  totalHours: 16,
  issuedAt: "2026-11-29T12:00:00Z",
  courseTitle: "The course you finished",
  courseSlug: "",
  category: "security",
  instructors: ["your instructor"],
  startsAt: "2026-11-07T04:30:00Z",
  endsAt: "2026-11-29T06:30:00Z",
  organisation: "Kaksha",
  verifyUrl: "https://example.com/verify/CERT-SAMPLE",
};

export function CertificateCheck() {
  return (
    <section className="overflow-hidden bg-board text-chalk" aria-labelledby="check">
      <div className="container-page grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-2">
        <div>
          <h2 id="check">Got a certificate from someone? Check it.</h2>
          <p className="mt-4 max-w-md text-lg text-chalk/85">
            Type the ID or scan the code. You&apos;ll see the name, the course and the CPE credits, straight from our records. No account needed.
          </p>
          <div className="mt-8 rounded-lg bg-paper p-5 text-ink">
            <VerifyForm />
          </div>
        </div>
        <div className="text-ink [perspective:1400px]" aria-hidden>
          <CertificateFace
            certificate={SPECIMEN}
            className="[transform:rotateY(-20deg)_rotateX(9deg)_rotateZ(2deg)] transition-transform duration-500 hover:[transform:none]"
          />
        </div>
      </div>
    </section>
  );
}
