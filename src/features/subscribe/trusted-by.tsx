import Image from "next/image";
import { TRUSTED_BY } from "@/config/subscription";
import { cn } from "@/lib/cn";

export const TrustedBy = ({ className }: { className?: string }) => (
  <section aria-label="Trusted by" className={cn("container-page text-center", className)}>
    <p className="text-muted">DeepTrustxAI is trusted by</p>
    <ul className="mt-5 flex flex-wrap items-center justify-center gap-x-14 gap-y-6 md:gap-x-20">
      {TRUSTED_BY.map(({ name, logo, width, height }) => (
        <li key={name}>
          <Image src={logo} alt={name} width={width} height={height} sizes="140px" className="h-20 w-auto md:h-24" />
        </li>
      ))}
    </ul>
  </section>
);
