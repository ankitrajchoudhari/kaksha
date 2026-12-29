"use client";

import { ShieldCheck } from "@phosphor-icons/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useSession } from "@/data/hooks";
import { LogInForm } from "@/features/auth/log-in-form";

export function AdminLogin() {
  const { state } = useSession();
  const router = useRouter();
  // Someone who logs in here is taken on by the form. This is for people who arrive logged in.
  const wasGuest = useRef(false);
  useEffect(() => {
    if (state === "guest") wasGuest.current = true;
    if (state === "member" && !wasGuest.current) router.replace("/admin");
  }, [state, router]);

  return (
    <main id="main" className="grid min-h-dvh place-items-center bg-brand-deep px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-paper p-6 sm:p-9">
        <Image src="/images/logo.webp" alt="DeepTrustxAI" width={792} height={180} unoptimized priority className="h-7 w-auto" />
        <h1 className="mt-6 flex items-center gap-2.5 text-[1.9rem]">
          <ShieldCheck size={30} className="text-brand" /> Admin
        </h1>
        <p className="mb-7 mt-2 text-muted">For staff only. Learner accounts don&apos;t work here.</p>
        <LogInForm />
      </div>
    </main>
  );
}
