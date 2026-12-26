import { QrCode, SealCheck, ShieldCheck } from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/ui/reveal";
import { CertificateFace } from "@/features/certificates/certificate-face";
import { VerifyForm } from "@/features/certificates/verify-form";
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

const PROMISES = [
  { icon: SealCheck, text: "Name, course and CPE credits, from our records" },
  { icon: QrCode, text: "Every certificate carries a QR code" },
  { icon: ShieldCheck, text: "No account needed to check" },
];

/**
 * Phone and tablet: copy, form, then the sample certificate flat.
 * Desktop: side by side, the certificate tilted in 3D and straightening under the pointer.
 */
export function CertificateCheck() {
  return (
    <section className="relative overflow-hidden bg-brand text-chalk" aria-labelledby="check">
      <div aria-hidden className="dot-grid absolute inset-0 opacity-20 invert" />
      <div aria-hidden className="absolute -right-40 top-1/2 size-[36rem] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(255_255_255/0.07),transparent_65%)]" />
      <div className="container-page relative grid items-center gap-12 py-16 md:py-20 lg:grid-cols-2 lg:py-28">
        <Reveal>
          <p className="eyebrow text-chalk/60">Certificate check</p>
          <h2 id="check" className="mt-2">
            Got a certificate from someone? Check it.
          </h2>
          <p className="mt-4 max-w-md text-chalk/80 md:text-lg">Type the ID or scan the code. You&apos;ll see what we issued, straight from our records.</p>
          <ul className="mt-6 grid gap-2.5 md:grid-cols-3 md:gap-4 lg:grid-cols-1 lg:gap-2.5">
            {PROMISES.map(({ icon: ItemIcon, text }) => (
              <li key={text} className="flex items-center gap-3 text-[15px] text-chalk/90">
                <span className="grid size-8 shrink-0 place-items-center rounded-full border border-chalk/15">
                  <ItemIcon size={16} weight="light" className="text-chalk" />
                </span>
                {text}
              </li>
            ))}
          </ul>
          <div className="mt-8 rounded-2xl bg-paper p-5 text-ink shadow-lift md:p-6">
            <VerifyForm />
          </div>
        </Reveal>
        <Reveal delay={2} className="mx-auto w-full max-w-xl text-ink lg:[perspective:1400px]">
          <div aria-hidden>
            <CertificateFace
              certificate={SPECIMEN}
              className="transition-transform duration-700 ease-out lg:[transform:rotateY(-18deg)_rotateX(8deg)_rotateZ(2deg)] lg:hover:[transform:none]"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
