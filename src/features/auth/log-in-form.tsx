"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { env } from "@/config/env";
import { DEMO_ACCOUNTS } from "@/config/demo-accounts";
import { useAuth } from "@/data/hooks";
import { useDataClient } from "@/data/provider";
import { homeFor, safeNext } from "./next-path";

export function LogInForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const client = useDataClient();
  const { logIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isDemo = env.dataSource === "demo";

  async function enter(credentials: { email: string; password: string }) {
    setBusy(true);
    setError("");
    try {
      await logIn(credentials);
      const { user } = await client.query("account.me", undefined);
      router.push(next ?? homeFor(user?.roles ?? []));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Logging in didn't work. Try again.");
      setBusy(false);
    }
  }

  return (
    <>
      <form
        className="grid gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          void enter({ email, password });
        }}
      >
        <TextField label="Email" type="email" autoComplete="email" required error={error || undefined} value={email} onChange={(event) => setEmail(event.target.value)} />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          hint={isDemo ? "The demo doesn't check passwords, so don't type a real one." : undefined}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <Button type="submit" size="lg" busy={busy}>
          Log in
        </Button>
      </form>
      <p className="mt-5 flex justify-between gap-4">
        <Link href="/reset-password" className="underline underline-offset-2">
          Forgot your password?
        </Link>
        <Link href={next ? `/signup?next=${encodeURIComponent(next)}` : "/signup"} className="underline underline-offset-2">
          Create an account
        </Link>
      </p>
      {isDemo && (
        <div className="mt-8 border-t border-line pt-6">
          <h2 className="text-xl">Or look around as someone</h2>
          <ul className="mt-3 grid gap-2">
            {DEMO_ACCOUNTS.map((account) => (
              <li key={account.email}>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => enter({ email: account.email, password: "demo" })}
                  className="w-full rounded-md border border-ink/25 px-4 py-2.5 text-left leading-snug hover:border-ink/60 hover:bg-wall/50"
                >
                  <span className="block font-semibold">{account.label}</span>
                  <span className="text-[15px] text-muted">{account.detail}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
