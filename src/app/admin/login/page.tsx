import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminLogin } from "@/features/admin/admin-login";

export const metadata: Metadata = { title: "Log in" };

export default function AdminLoginPage() {
  return (
    <Suspense>
      <AdminLogin />
    </Suspense>
  );
}
