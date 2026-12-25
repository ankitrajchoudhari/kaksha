"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { DAY } from "@/domain/time";

const keyFor = (courseId: string) => `kaksha.partner-code.${courseId}`;

function readSaved(courseId: string): string {
  try {
    const { code, until } = JSON.parse(localStorage.getItem(keyFor(courseId)) ?? "{}");
    return until > Date.now() ? code : "";
  } catch {
    return "";
  }
}

/** A code from a partner's link is kept for that one course, for as long as settings say. */
export function usePartnerCode(courseId: string, memoryDays: number) {
  const fromLink = useSearchParams().get("code") ?? "";
  const [code, setCode] = useState("");

  const remember = useCallback(
    (next: string) => {
      setCode(next);
      try {
        if (next) localStorage.setItem(keyFor(courseId), JSON.stringify({ code: next, until: Date.now() + memoryDays * DAY }));
        else localStorage.removeItem(keyFor(courseId));
      } catch {
        // Private windows can refuse storage. The code still works on this page.
      }
    },
    [courseId, memoryDays],
  );

  useEffect(() => {
    if (fromLink) remember(fromLink);
    else setCode(readSaved(courseId));
  }, [fromLink, courseId, remember]);

  return [code, remember] as const;
}
