"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";

export function VerifyForm({ initial = "" }: { initial?: string }) {
  const router = useRouter();
  const [code, setCode] = useState(initial);
  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        router.push(`/verify/${encodeURIComponent(code.trim().toUpperCase())}`);
      }}
    >
      <TextField
        label="Certificate ID"
        className="min-w-60 flex-1"
        placeholder="CERT-2026-000001"
        autoComplete="off"
        spellCheck={false}
        required
        value={code}
        onChange={(event) => setCode(event.target.value)}
      />
      <Button type="submit">Check certificate</Button>
    </form>
  );
}
