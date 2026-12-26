"use client";

import { Check, LinkSimple, LinkedinLogo, WhatsappLogo, XLogo } from "@phosphor-icons/react";
import { useState } from "react";
import { cn } from "@/lib/cn";

const TARGETS = [
  { name: "WhatsApp", icon: WhatsappLogo, href: (url: string, text: string) => `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}` },
  { name: "LinkedIn", icon: LinkedinLogo, href: (url: string) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
  { name: "X", icon: XLogo, href: (url: string, text: string) => `https://x.com/intent/post?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}` },
];

const style = "grid size-11 place-items-center rounded-md border border-ink/25 hover:border-ink/60";

export function ShareButtons({ path, text, className }: { path: string; text: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window === "undefined" ? path : new URL(path, window.location.origin).href;
  return (
    <div className={cn("flex gap-2", className)}>
      {TARGETS.map(({ name, icon: TargetIcon, href }) => (
        <a key={name} href={href(url, text)} target="_blank" rel="noreferrer" aria-label={`Share on ${name}`} className={style}>
          <TargetIcon size={22} />
        </a>
      ))}
      <button
        type="button"
        className={style}
        aria-label={copied ? "Link copied" : "Copy link"}
        onClick={async () => {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }}
      >
        {copied ? <Check size={22} weight="bold" className="text-accent" /> : <LinkSimple size={22} />}
      </button>
    </div>
  );
}
