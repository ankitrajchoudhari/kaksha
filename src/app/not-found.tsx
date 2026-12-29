import { Page } from "@/components/layout/page";
import { SiteShell } from "@/components/layout/site-shell";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <SiteShell>
      <Page title="This page doesn't exist" intro="The link may be old, or a letter may be missing.">
        <ButtonLink href="/courses">See workshops</ButtonLink>
      </Page>
    </SiteShell>
  );
}
