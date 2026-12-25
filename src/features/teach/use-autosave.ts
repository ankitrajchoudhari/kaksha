"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type SaveState = "saved" | "waiting" | "saving" | "failed";

/** Saves a short while after the last change. `flush` saves at once and waits for it. */
export function useAutosave<Value>(value: Value, save: (value: Value) => Promise<unknown>, delay = 900) {
  const [state, setState] = useState<SaveState>("saved");
  const latest = useRef(value);
  const saved = useRef(value);
  const saveRef = useRef(save);
  saveRef.current = save;
  latest.current = value;

  const flush = useCallback(async () => {
    const pending = latest.current;
    if (pending === saved.current) return;
    setState("saving");
    try {
      await saveRef.current(pending);
      saved.current = pending;
      setState(latest.current === pending ? "saved" : "waiting");
    } catch (error) {
      setState("failed");
      throw error;
    }
  }, []);

  useEffect(() => {
    if (value === saved.current) return;
    setState("waiting");
    const timer = setTimeout(() => void flush().catch(() => undefined), delay);
    return () => clearTimeout(timer);
  }, [value, delay, flush]);

  // Leaving the page inside the delay must not lose the last edit.
  useEffect(() => () => void flush().catch(() => undefined), [flush]);

  return { state, flush };
}
