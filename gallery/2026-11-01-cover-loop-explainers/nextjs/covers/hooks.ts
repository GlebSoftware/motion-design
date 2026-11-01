"use client";

import { startTransition, useEffect, useState, type RefObject } from "react";

/** SSR-safe media query hook. Returns `fallback` on the server and the first client render. */
export function useMedia(query: string, fallback = false) {
  const [matches, setMatches] = useState(fallback);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const on = () => setMatches(mql.matches);
    on();
    mql.addEventListener("change", on);
    return () => mql.removeEventListener("change", on);
  }, [query]);
  return matches;
}

/** prefers-reduced-motion: reduce. Every cover renders its key frame and never ticks when true. */
export const useReducedMotion = () => useMedia("(prefers-reduced-motion: reduce)", false);

/** Below 768 px the covers run at 0.8x. */
export const useIsMobile = () => useMedia("(max-width: 767px)", false);

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
  cancelIdleCallback?: (id: number) => void;
};

/**
 * True once the element comes within `margin` of the viewport, and from then on. For heavy below-the-fold drawings
 * the server HTML leaves out: the element keeps its box, and the drawing renders as it approaches. Six covers came to
 * about 110 KB and 900 elements of server HTML on the source site, parsed and hydrated before a phone could read the
 * hero. The watch starts once the main thread is first idle after mount (at most 3 s), or at the first scroll if that
 * comes sooner, and the flip renders as a transition, so a scroll never waits for it.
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
