"use client";

import { easeAt, EASE } from "@/lib/motion";

/**
 * The smooth-scroll seam for the page transition and the scroll lock. A project running Lenis calls
 * `registerLenis(lenis)` when it starts the instance (and `registerLenis(null)` when it stops); without
 * one, both helpers fall back to native scrolling. The library copy replaces the site's SmoothScroll
 * component with this shim, so the transition works with or without Lenis.
 */
type LenisLike = {
  stop(): void;
  start(): void;
  scrollTo(target: number | string | HTMLElement, opts?: Record<string, unknown>): void;
};

let lenis: LenisLike | null = null;

export const registerLenis = (instance: LenisLike | null) => {
  lenis = instance;
};

/** The live Lenis instance, or null (native scroll). */
export const getLenis = () => lenis;

/** Scroll to an element or y offset; smooth through Lenis when it runs (1.0 s, site.quart), native otherwise. */
export function scrollToTarget(target: HTMLElement | number, offset = -72) {
  if (lenis) {
    lenis.scrollTo(target, { offset, duration: 1.0, easing: (t: number) => easeAt(EASE.quart, t) });
    return;
  }
  if (typeof target === "number") window.scrollTo({ top: target });
  else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY + offset });
}
