import type { ReactNode } from "react";
import { JsonLd } from "@/components/layout/json-ld";
import { SiteShell } from "@/components/layout/site-shell";
import { SITE_FACTS } from "@/config/seo";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <JsonLd data={SITE_FACTS} />
      <SiteShell>{children}</SiteShell>
    </>
  );
}
