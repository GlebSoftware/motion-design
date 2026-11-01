import { EASE, easeAt } from "@/lib/motion";
/** EASE and easeAt: the motion tokens file (gallery/2026-11-01-motion-tokens-kit/src/lib/motion.ts). */
const prefersReducedNow = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A 1 s EASE.quart glide of the window to y, for a click on Home (which runs on native scroll: no Lenis).
 * The visitor's own wheel, touch or key ends it at once; reduced motion jumps.
 */
export function glideTo(y: number, seconds = 1) {
  const top = Math.max(0, Math.min(y, document.documentElement.scrollHeight - window.innerHeight));
  if (prefersReducedNow()) {
    window.scrollTo(0, top);
    return;
  }
  const from = window.scrollY;
  const start = performance.now();
  let raf = 0;
  const stop = () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("wheel", stop);
    window.removeEventListener("touchstart", stop);
    window.removeEventListener("keydown", stop);
  };
  window.addEventListener("wheel", stop, { passive: true });
  window.addEventListener("touchstart", stop, { passive: true });
  window.addEventListener("keydown", stop);
  const step = (now: number) => {
    const k = Math.min(1, (now - start) / (seconds * 1000));
    window.scrollTo(0, from + (top - from) * easeAt(EASE.quart, k));
    if (k < 1) raf = requestAnimationFrame(step);
    else stop();
  };
  raf = requestAnimationFrame(step);
}
