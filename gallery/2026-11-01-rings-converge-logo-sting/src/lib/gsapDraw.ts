"use client";

/** GSAP DrawSVG (drawSVG tweens on SVG strokes). Import this module in every file whose tweens use it (see src/lib/gsap.ts). */
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { gsap } from "./gsap";

if (typeof window !== "undefined") gsap.registerPlugin(DrawSVGPlugin);

export { DrawSVGPlugin };
