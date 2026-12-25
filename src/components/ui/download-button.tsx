"use client";

import { DownloadSimple } from "@phosphor-icons/react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { downloadBlob } from "@/lib/download";
import { Button } from "./button";

interface DownloadButtonProps {
  filename: string;
  /** Called on click, so the PDF library is only downloaded when someone wants a PDF. */
  create: () => Promise<Blob>;
  children: ReactNode;
  variant?: "primary" | "outline" | "ghost";
  size?: "sm" | "md";
}

export function DownloadButton({ filename, create, children, variant = "outline", size = "md" }: DownloadButtonProps) {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      variant={variant}
      size={size}
      busy={busy}
      onClick={async () => {
        setBusy(true);
        try {
          downloadBlob(await create(), filename);
        } catch {
          toast.error("The PDF couldn't be made. Try again.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <DownloadSimple size={18} /> {children}
    </Button>
  );
}
