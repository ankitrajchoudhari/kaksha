import type { Metadata } from "next";
import { JoinClass } from "@/features/learn/join-class";

export const metadata: Metadata = { title: "Join class", robots: { index: false }, referrer: "no-referrer" };

export default async function JoinPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <JoinClass token={token} />;
}
