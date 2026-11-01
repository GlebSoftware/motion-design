"use client";

import { useEffect, useState } from "react";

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

/**
 * The reduced-motion preference read right now. useReducedMotion reports false on the first client
 * render (the server cannot know), so an effect that starts motion must also check this before it does.
 */
export const prefersReducedNow = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** prefers-reduced-motion: reduce. Every set piece renders its static twin when true. */
export const useReducedMotion = () => useMedia("(prefers-reduced-motion: reduce)", false);

/** Below 768 px the site runs its mobile choreography (no pins, stacked sequences). */
export const useIsMobile = () => useMedia("(max-width: 767px)", false);

/** Fine pointer (mouse or trackpad): the custom cursor and hover-only effects run only here. */
export const useFinePointer = () => useMedia("(hover: hover) and (pointer: fine)", false);
