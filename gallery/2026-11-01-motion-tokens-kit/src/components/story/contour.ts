/**
 * Helpers shared by the Home sections (capabilities, story, writing, credentials,
 * contact, footer). Pure functions only: no React, no DOM writes.
 */
import { seeded } from "@/lib/motion";

/** Reads prefers-reduced-motion directly, so a GSAP setup never runs one frame of motion before the hook settles. */
export function prefersReduced(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Fine pointer (mouse or trackpad), read at call time. */
export function finePointer(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

/**
 * Offset of `el` inside `root` from the offsetParent chain. It ignores CSS transforms,
 * so ports measured mid-entrance (rows still translated) land where the rows come to rest.
 */
export function offsetWithin(el: HTMLElement, root: HTMLElement): { x: number; y: number } {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== root) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y };
}

export interface RingOptions {
  seed: number;
  rings: number;
  cx: number;
  cy: number;
  rMin: number;
  rMax: number;
  /** Radial noise amplitude as a fraction of the radius (MOTION_SCRIPT 1: 6 percent). */
  amp?: number;
  /** Harmonics of the polar noise (MOTION_SCRIPT 1: 5). */
  harmonics?: number;
  /** Horizontal stretch: elongated rings read as terrain contours. */
  stretch?: number;
  steps?: number;
}

/**
 * Closed contour rings from seeded polar noise, the survey motif of the loader and the
 * hero terrain. Neighboring rings share their harmonics with a small phase drift, so they
 * nest without crossing. Each ring starts at a seeded angle, so DrawSVG reveals do not all
 * begin at three o'clock. Smoothed with closed Catmull-Rom splines.
 */
export function ringPaths(o: RingOptions): string[] {
  const rand = seeded(o.seed);
  const H = o.harmonics ?? 5;
  const amp = o.amp ?? 0.06;
  const stretch = o.stretch ?? 1.25;
  const steps = o.steps ?? 64;
  const phase = Array.from({ length: H }, () => rand() * Math.PI * 2);
  const weight = Array.from({ length: H }, (_, h) => (0.6 + 0.4 * rand()) / (h + 1));
  const drift = Array.from({ length: H }, () => (rand() - 0.5) * 0.5);
  const wsum = weight.reduce((a, b) => a + b, 0);
  const out: string[] = [];
  for (let k = 0; k < o.rings; k++) {
    const t = o.rings === 1 ? 0 : k / (o.rings - 1);
    const r = o.rMin + (o.rMax - o.rMin) * t;
    const start = rand() * Math.PI * 2;
    const pts: [number, number][] = [];
    for (let i = 0; i < steps; i++) {
      const th = start + (i / steps) * Math.PI * 2;
      let f = 0;
      for (let h = 0; h < H; h++) f += (weight[h] ?? 0) * Math.sin((h + 1) * th + (phase[h] ?? 0) + (drift[h] ?? 0) * k);
      const rr = r * (1 + (amp * 1.6 * f) / wsum);
      pts.push([o.cx + Math.cos(th) * rr * stretch, o.cy + Math.sin(th) * rr]);
    }
    out.push(closedSpline(pts));
  }
  return out;
}

const f1 = (n: number) => Math.round(n * 10) / 10;

function closedSpline(p: [number, number][]): string {
  const n = p.length;
  const at = (i: number) => p[((i % n) + n) % n] as [number, number];
  let d = `M${f1(at(0)[0])} ${f1(at(0)[1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${f1(c1x)} ${f1(c1y)} ${f1(c2x)} ${f1(c2y)} ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return `${d}Z`;
}

const MONTHS: Record<string, string> = {
  January: "01",
  February: "02",
  March: "03",
  April: "04",
  May: "05",
  June: "06",
  July: "07",
  August: "08",
  September: "09",
  October: "10",
  November: "11",
  December: "12",
};

/** "April 30, 2026" to "2026-04-30" for <time dateTime>, without Date and its time zones. */
export function isoDate(human: string): string | undefined {
  const m = /^([A-Za-z]+) (\d{1,2}), (\d{4})$/.exec(human.trim());
  if (!m) return undefined;
  const month = MONTHS[m[1] ?? ""];
  if (!month) return undefined;
  return `${m[3]}-${month}-${String(m[2]).padStart(2, "0")}`;
}
