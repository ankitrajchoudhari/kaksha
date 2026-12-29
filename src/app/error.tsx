"use client";

import { Page } from "@/components/layout/page";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  // After an update the old page's scripts can be gone. Only a full reload fetches the new ones.
  const retry = () => (error.name === "ChunkLoadError" ? window.location.reload() : reset());
  return (
    <Page title="Something broke on this page" intro="Your wallet and workshops are safe. Try loading the page again.">
      <Button onClick={retry}>Try again</Button>
    </Page>
  );
}
