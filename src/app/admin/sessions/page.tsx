import type { Metadata } from "next";
import { Gate } from "@/components/layout/gate";
import { Sessions } from "@/features/admin/sessions";

export const metadata: Metadata = { title: "Classes and recordings" };

export default function SessionsPage() {
  return (
    <Gate needs="view_admin">
      <Sessions />
    </Gate>
  );
}
