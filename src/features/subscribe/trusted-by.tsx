import Image from "next/image";
import { PARTNERS } from "@/config/partners";
import { cn } from "@/lib/cn";

/** Who we work with, each with what they are to us. */
export const TrustedBy = ({ className }: { className?: string }) => (
  <section aria-label="Our partners" className={cn("container-page", className)}>
    <ul className="flex flex-wrap items-center justify-center gap-x-16 gap-y-8 md:gap-x-28">
      {PARTNERS.map(({ name, role, logo, width, height, size }) => (
        <li key={name} className="grid justify-items-center gap-3">
          <span className="text-sm text-muted">{role}</span>
          <span className="flex h-16 items-center"><Image src={logo} alt={name} width={width} height={height} sizes="180px" className={cn("w-auto", size)} /></span>
        </li>
      ))}
    </ul>
  </section>
);
