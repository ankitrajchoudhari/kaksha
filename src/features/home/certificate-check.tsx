import { QrCode, SealCheck, ShieldCheck } from "@phosphor-icons/react/dist/ssr";
import { CertificateFace } from "@/features/certificates/certificate-face";
import { VerifyForm } from "@/features/certificates/verify-form";
import { SAMPLE_CAPTION, SAMPLE_CERTIFICATE } from "./certificate-sample";

const PROMISES = [
  { icon: SealCheck, text: "Name, course and CPE credits, from our records" },
  { icon: QrCode, text: "Every certificate carries a QR code" },
  { icon: ShieldCheck, text: "No account needed to check" },
];

/**
 * Phone and tablet: copy, form, then the sample certificate flat.
 * Desktop: side by side.
 */
export function CertificateCheck() {
  return (
    <section className="below-fold relative overflow-hidden bg-brand-deep text-chalk" aria-labelledby="check">
      <div className="container-page relative grid items-center gap-12 py-12 lg:grid-cols-2">
        <div>
          <h2 id="check">
            Got a <em>certificate</em> from someone? <strong>Check it.</strong>
          </h2>
          <p className="mt-4 max-w-md text-chalk-soft md:text-lg">Type the ID or scan the code. You&apos;ll see what we issued, straight from our records.</p>
          <ul className="mt-6 grid gap-2.5 md:grid-cols-3 md:gap-4 lg:grid-cols-1 lg:gap-2.5">
            {PROMISES.map(({ icon: ItemIcon, text }) => (
              <li key={text} className="flex items-center gap-3 text-base">
                <span className="grid size-8 shrink-0 place-items-center rounded-full border border-chalk/15">
                  <ItemIcon size={16} weight="light" className="text-chalk" />
                </span>
                {text}
              </li>
            ))}
          </ul>
          <div className="mt-8 rounded-2xl bg-paper p-6 text-ink">
            <VerifyForm />
          </div>
        </div>
        <div className="mx-auto w-full max-w-xl text-ink">
          <div aria-hidden>
            <CertificateFace
              certificate={SAMPLE_CERTIFICATE}
            />
          </div>
          <p className="mt-5 text-center text-sm text-chalk-soft">{SAMPLE_CAPTION}</p>
        </div>
      </div>
    </section>
  );
}
