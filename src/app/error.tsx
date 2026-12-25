"use client";

import { Page } from "@/components/layout/page";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <Page title="Something broke on this page" intro="Your wallet and courses are safe. Try loading the page again.">
      <Button onClick={reset}>Try again</Button>
    </Page>
  );
}
