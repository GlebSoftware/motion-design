"use client";

/** GSAP MorphSVG (morphSVG tweens between path shapes). Import this module in every file whose tweens use it (see src/lib/gsap.ts). */
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { gsap } from "./gsap";

if (typeof window !== "undefined") gsap.registerPlugin(MorphSVGPlugin);

export { MorphSVGPlugin };
