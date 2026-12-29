import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthPage } from "@/features/auth/auth-page";
import { SignUpForm } from "@/features/auth/sign-up-form";

export const metadata: Metadata = { title: "Sign up" };

export default function SignUpPage() {
  return (
    <AuthPage guestOnly title="Create your account" intro="It's free. You only pay when you recharge your wallet.">
      <Suspense>
        <SignUpForm />
      </Suspense>
    </AuthPage>
  );
}
