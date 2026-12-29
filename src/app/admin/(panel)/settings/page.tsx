import type { Metadata } from "next";
import { Gate } from "@/components/layout/gate";
import { SettingsForm } from "@/features/admin/settings-form";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsFormPage() {
  return (
    <Gate needs="manage_settings">
      <SettingsForm />
    </Gate>
  );
}
