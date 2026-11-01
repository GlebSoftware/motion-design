"use client";

/**
 * GSAP core: gsap, ScrollTrigger, the site.* eases, and useGSAP.
 * Import gsap from here, never from "gsap" directly, so the eases are always registered.
 * Plugins load only in the chunks that use them (first-load weight):
 *   drawSVG tweens:  import "@/lib/gsapDraw";
 *   morphSVG tweens: import "@/lib/gsapMorph";
 * A tween that names drawSVG or morphSVG without its plugin module silently does nothing, so the
 * module goes in the same file as the tween (or the file that builds the timeline).
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { EASE, easeAt, type EaseName } from "@/lib/motion";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  // Exact curves from src/lib/motion.ts, so GSAP and Motion share one easing vocabulary. Registered
  // as plain cubic-bezier functions (easeAt, the CSS curve solved exactly): the CustomEase plugin
  // draws the same seven curves and costs about 3 KB gzipped on every GSAP route.
  for (const name of Object.keys(EASE) as EaseName[]) {
    const curve = EASE[name];
    gsap.registerEase(`site.${name}`, (p: number) => easeAt(curve, p));
  }
  gsap.defaults({ ease: "site.enter", duration: 0.5 });
  gsap.ticker.lagSmoothing(0);
  // With Lenis smooth scroll, update ScrollTrigger on each Lenis scroll event where Lenis is created:
  //   lenis.on("scroll", ScrollTrigger.update);
}

export { gsap, ScrollTrigger, useGSAP };
