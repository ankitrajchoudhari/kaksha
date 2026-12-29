import type { Metadata } from "next";
import { AuthPage } from "@/features/auth/auth-page";
import { ResetForm } from "@/features/auth/reset-form";

export const metadata: Metadata = { title: "Reset your password" };

export default function ResetPasswordPage() {
  return (
    <AuthPage title="Reset your password" intro="Enter your email and we'll send you a link to choose a new one.">
      <ResetForm />
    </AuthPage>
  );
}
