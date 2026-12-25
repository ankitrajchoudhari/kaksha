"use client";

import { useEffect, useState, type RefObject } from "react";

/** True while the element is on screen, so a 3D scene costs nothing once scrolled past. */
export function useVisible(ref: RefObject<Element | null>) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(Boolean(entry?.isIntersecting)));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return visible;
}
