"use client";

import { startTransition, useEffect, useState, type RefObject } from "react";

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
  cancelIdleCallback?: (id: number) => void;
};

/**
 * True once the element comes within `margin` of the viewport (an IntersectionObserver rootMargin; default one
 * viewport below and above), and from then on. For heavy below-the-fold drawings that the server
 * HTML leaves out (Gleb, 2026-10-26: Home's HTML was too heavy for a phone): the element keeps its box, and the
 * drawing renders as it approaches. The watch starts once the main thread is first idle after mount (at most
 * 3 s), or at the first scroll if that comes sooner, so a phone's hydration never pays for a drawing it cannot
 * see yet (nor measures a page whose flow is still settling), and the flip renders as a transition, so a
 * scroll never waits for it.
 */
export function useNear(ref: RefObject<Element | null>, margin = "100% 0px 100% 0px") {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    let io: IntersectionObserver | null = null;
    const watch = () => {
      if (io) return;
      window.removeEventListener("scroll", watch);
      io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          io?.disconnect();
          startTransition(() => setNear(true));
        },
        { rootMargin: margin },
      );
      io.observe(el);
    };
    const w = window as IdleWindow;
    const idle = w.requestIdleCallback ? w.requestIdleCallback(watch, { timeout: 3000 }) : null;
    const timer = idle === null ? window.setTimeout(watch, 300) : 0;
    window.addEventListener("scroll", watch, { passive: true });
    return () => {
      if (idle !== null) w.cancelIdleCallback?.(idle);
      window.clearTimeout(timer);
      window.removeEventListener("scroll", watch);
      io?.disconnect();
    };
  }, [ref, near, margin]);
  return near;
}
