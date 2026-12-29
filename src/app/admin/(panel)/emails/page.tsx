import type { Metadata } from "next";
import { Gate } from "@/components/layout/gate";
import { Emails } from "@/features/admin/system";

export const metadata: Metadata = { title: "Emails" };

export default function EmailsPage() {
  return (
    <Gate needs="support_learners">
      <Emails />
    </Gate>
  );
}
