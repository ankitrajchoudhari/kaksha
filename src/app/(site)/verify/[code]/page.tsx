import type { Metadata } from "next";
import { Page } from "@/components/layout/page";
import { VerifyResult } from "@/features/certificates/verify-result";

export const metadata: Metadata = { title: "Certificate check", robots: { index: false } };

export default async function VerifyCodePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return (
    <Page narrow title="Certificate check">
      <VerifyResult code={decodeURIComponent(code)} />
    </Page>
  );
}
