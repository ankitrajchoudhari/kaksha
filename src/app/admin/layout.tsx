import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DataProvider } from "@/data/provider";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | DeepTrustxAI admin" }, robots: { index: false, follow: false } };

/** The staff site: its own login, its own session and none of the learners' header, footer or offers. */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <DataProvider area="admin">{children}</DataProvider>;
}
