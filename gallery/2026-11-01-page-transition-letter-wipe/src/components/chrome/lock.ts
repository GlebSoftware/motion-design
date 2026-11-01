"use client";

import { getLenis } from "./scroll";

/**
 * Scroll lock for the chrome overlays (page transition, menus, dialogs). Reference counted, so overlays
 * can stack without fighting. The scrollbar width is published as --chrome-sbw so fixed chrome does not
 * jump when the scrollbar disappears.
 */
let locks = 0;

export function lockScroll(): () => void {
  locks++;
  if (locks === 1) {
    const html = document.documentElement;
    const sbw = Math.max(0, window.innerWidth - html.clientWidth);
    html.style.setProperty("--chrome-sbw", `${sbw}px`);
    if (sbw) document.body.style.paddingRight = `${sbw}px`;
    const lenis = getLenis();
    if (lenis) lenis.stop();
    else html.style.overflow = "hidden";
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    locks = Math.max(0, locks - 1);
    if (locks === 0) {
      const html = document.documentElement;
      html.style.removeProperty("--chrome-sbw");
      document.body.style.paddingRight = "";
      html.style.overflow = "";
      getLenis()?.start();
    }
  };
}
