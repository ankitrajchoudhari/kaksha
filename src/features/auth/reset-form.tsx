"use client";

import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { env } from "@/config/env";

export function ResetForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function request() {
    setError("");
    if (env.dataSource === "http") {
      const response = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      }).catch(() => null);
      if (!response?.ok) return setError("The link couldn't be sent. Try again in a moment.");
    }
    setSent(true);
  }

  if (sent) {
    return (
      <div className="grid gap-5">
        <p>
          {/* The same answer either way, so nobody can use this page to find out who has an account. */}
          If {email} has an account, a reset link is on its way.
          {env.dataSource === "demo" && " (The demo doesn't send real email.)"}
        </p>
        <ButtonLink href="/login">Back to log in</ButtonLink>
      </div>
    );
  }
  return (
    <form
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        void request();
      }}
    >
      <TextField label="Email" type="email" autoComplete="email" required error={error || undefined} value={email} onChange={(event) => setEmail(event.target.value)} />
      <Button type="submit" size="lg">
        Send reset link
      </Button>
    </form>
  );
}
