import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthPage } from "@/features/auth/auth-page";
import { LogInForm } from "@/features/auth/log-in-form";

export const metadata: Metadata = { title: "Log in" };

export default function LogInPage() {
  return (
    <AuthPage title="Log in" guestOnly>
      <Suspense>
        <LogInForm />
      </Suspense>
    </AuthPage>
  );
}
