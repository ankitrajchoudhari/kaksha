import { Page } from "@/components/layout/page";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <Page title="This page doesn't exist" intro="The link may be old, or a letter may be missing.">
      <ButtonLink href="/courses">See courses</ButtonLink>
    </Page>
  );
}
