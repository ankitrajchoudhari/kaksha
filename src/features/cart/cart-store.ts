"use client";

import { useSyncExternalStore } from "react";

/** The cart is a list of course slugs kept in this browser. Nothing is reserved or charged until someone enrols. */
const KEY = "kaksha.cart";
const EMPTY: string[] = [];

/** Reads what was stored. Anything that isn't a list of names counts as an empty cart. */
export function parseCart(stored: string | null): string[] {
  try {
    const value: unknown = JSON.parse(stored ?? "[]");
    return Array.isArray(value) ? [...new Set(value.filter((item): item is string => typeof item === "string"))] : EMPTY;
  } catch {
    return EMPTY;
  }
}

const listeners = new Set<() => void>();
let cached: { raw: string | null; items: string[] } = { raw: null, items: EMPTY };
// Used when the browser blocks storage, so the cart still works until the page is closed.
let memory: string | null = null;

function read(): string[] {
  let raw = memory;
  try {
    raw = localStorage.getItem(KEY) ?? memory;
  } catch {
    // Storage is blocked.
  }
  if (raw !== cached.raw) cached = { raw, items: parseCart(raw) };
  return cached.items;
}

function write(items: string[]) {
  memory = JSON.stringify(items);
  try {
    localStorage.setItem(KEY, memory);
  } catch {
    // Storage is blocked.
  }
  listeners.forEach((notify) => notify());
}

export const addToCart = (slug: string) => write([...new Set([...read(), slug])]);
export const removeFromCart = (slug: string) => write(read().filter((item) => item !== slug));

function subscribe(notify: () => void) {
  listeners.add(notify);
  // Another tab changed the cart.
  window.addEventListener("storage", notify);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", notify);
  };
}

/** The slugs in the cart, in the order they were added. Empty on the server. */
export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY);
