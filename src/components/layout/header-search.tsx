"use client";

import { MagnifyingGlass } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { toUrl } from "@/features/courses/catalog-url";
import { cn } from "@/lib/cn";
import { NO_FILTERS } from "@/services/catalog-filters";

/** The long search box in the header. It opens the course list with the words filled in. */
export function HeaderSearch({ className }: { className?: string }) {
  const router = useRouter();
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const search = String(new FormData(event.currentTarget).get("q") ?? "").trim();
    const query = toUrl({ ...NO_FILTERS, search });
    router.push(query ? `/courses?${query}` : "/courses");
  };
  return (
    <form role="search" aria-label="Site" onSubmit={onSubmit} className={cn("relative", className)}>
      <button type="submit" aria-label="Search" className="absolute left-1 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full text-ink">
        <MagnifyingGlass size={18} />
      </button>
      <input
        name="q"
        type="search"
        aria-label="Search for anything"
        placeholder="Search for anything"
        autoComplete="off"
        className="h-11 w-full rounded-full border border-muted/35 bg-paper pl-11 pr-4 text-sm text-ink transition-colors placeholder:text-muted hover:border-ink"
      />
    </form>
  );
}
