/**
 * Drawing kit shared by the six covers. Every helper is pure: a cover's draw(t) computes each attribute from t,
 * writes it through `attr` (which skips unchanged values), and keeps no state between frames.
 */
import { EASE, easeAt, springAt } from "./motion";

/** Cover drawing space: 16:10, matching the card's cover box exactly. */
export const VW = 320;
export const VH = 200;
/** One frame at 60 fps, in seconds. */
export const F = 1 / 60;

export type Bezier = readonly [number, number, number, number];
export type Pt = readonly [number, number];
export { EASE, springAt };

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/** Eased 0..1 progress of a move that starts at `a` seconds and lasts `d` seconds. */
export const ease = (t: number, a: number, d: number, curve: Bezier = EASE.quint) => easeAt(curve, (t - a) / d);

/** Linear 0..1 progress (loop phase, rotation, progress bars only). */
export const lin = (t: number, a: number, d: number) => clamp01((t - a) / d);

/** Fade in over [a, a+din], hold, fade out over [b, b+dout]: opacity envelope, never overshoots. */
export function envelope(t: number, a: number, din: number, b: number, dout: number, inCurve: Bezier = EASE.quint, outCurve: Bezier = EASE.inExpo) {
  if (t < a || t > b + dout) return 0;
  if (t < a + din) return easeAt(inCurve, (t - a) / din);
  if (t <= b) return 1;
  return 1 - easeAt(outCurve, (t - b) / dout);
}

/** Positive modulo. */
export const mod = (x: number, m: number) => ((x % m) + m) % m;

const fmt = (v: number) => {
  const r = Math.round(v * 100) / 100;
  return Object.is(r, -0) ? "0" : String(r);
};

type Cached = Element & { __cv?: Record<string, string> };

/** Set an attribute only when its formatted value changed (no layout reads, ever). */
export function attr(el: Element | null | undefined, name: string, v: number | string) {
  if (!el) return;
  const s = typeof v === "number" ? fmt(v) : v;
  const c = ((el as Cached).__cv ??= {});
  if (c[name] === s) return;
  c[name] = s;
  el.setAttribute(name, s);
}

/** Set an inline style property only when it changed (overlay text uses opacity and transform). */
export function style(el: HTMLElement | SVGElement | null | undefined, prop: "opacity" | "transform" | "clipPath", v: number | string) {
  if (!el) return;
  const s = typeof v === "number" ? fmt(v) : v;
  const c = ((el as Cached).__cv ??= {});
  const key = `s:${prop}`;
  if (c[key] === s) return;
  c[key] = s;
  el.style[prop] = s;
}

export function text(el: Element | null | undefined, s: string) {
  if (!el) return;
  const c = ((el as Cached).__cv ??= {});
  if (c.text === s) return;
  c.text = s;
  el.textContent = s;
}

/** Opacity that reads as fully off below one percent, so idle elements stop painting. */
export const op = (v: number) => (v < 0.01 ? 0 : v > 0.999 ? 1 : v);

/** Query helpers scoped to a cover root. */
export const q = <T extends Element = SVGElement>(root: ParentNode, sel: string) => root.querySelector<T>(sel);
export const qa = <T extends Element = SVGElement>(root: ParentNode, sel: string) => Array.from(root.querySelectorAll<T>(sel));

/** Percent position of a cover-space point, for HTML overlay labels. */
export const pct = (x: number, y: number) => ({ left: `${(x / VW) * 100}%`, top: `${(y / VH) * 100}%` });

/** A closed Catmull-Rom curve through the points, as cubic bezier path data. */
export function smoothClosed(pts: readonly Pt[]) {
  const n = pts.length;
  const p = (i: number) => pts[mod(i, n)]!;
  const first = p(0);
  let d = `M${fmt(first[0])} ${fmt(first[1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = p(i - 1);
    const p1 = p(i);
    const p2 = p(i + 1);
    const p3 = p(i + 2);
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${fmt(c1x)} ${fmt(c1y)} ${fmt(c2x)} ${fmt(c2y)} ${fmt(p2[0])} ${fmt(p2[1])}`;
  }
  return `${d}Z`;
}

/** Quadratic bezier point. */
export function quad(p0: Pt, c: Pt, p1: Pt, u: number): [number, number] {
  const a = (1 - u) * (1 - u);
  const b = 2 * (1 - u) * u;
  const d = u * u;
  return [a * p0[0] + b * c[0] + d * p1[0], a * p0[1] + b * c[1] + d * p1[1]];
}

/*
 * Draw-ons are geometry. Under vector-effect: non-scaling-stroke (covers.module.css) the browser runs dash lengths
 * in screen pixels, so a dasharray/dashoffset draw-on tuned in cover units breaks at every size but one: a tick
 * comes out truncated on a 560 px card and dashed on a 1200 px one. These helpers build the drawn part as path data.
 */

/** The first u of a quadratic bezier as path data (de Casteljau split); '' while nothing is drawn. */
export function quadHead(p0: Pt, c: Pt, p1: Pt, u: number) {
  if (u <= 0.001) return "";
  const c1: Pt = [lerp(p0[0], c[0], u), lerp(p0[1], c[1], u)];
  const e = quad(p0, c, p1, u);
  return `M${fmt(p0[0])} ${fmt(p0[1])}Q${fmt(c1[0])} ${fmt(c1[1])} ${fmt(e[0])} ${fmt(e[1])}`;
}

export interface Poly {
  pts: readonly Pt[];
  /** Cumulative length at each point. */
  L: number[];
  len: number;
}

/** A polyline with cumulative lengths (setup time). */
export function poly(pts: readonly Pt[]): Poly {
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
  return { pts, L, len: L[L.length - 1]! };
}

/** Round each interior corner of a polyline with a quadratic of radius r, sampled n times (setup time). */
export function roundCorners(pts: readonly Pt[], r = 3, n = 4): Pt[] {
  const out: Pt[] = [pts[0]!];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1]!, p = pts[i]!, b = pts[i + 1]!;
    const da = Math.hypot(a[0] - p[0], a[1] - p[1]);
    const db = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const pin: Pt = [p[0] + ((a[0] - p[0]) * r) / da, p[1] + ((a[1] - p[1]) * r) / da];
    const pout: Pt = [p[0] + ((b[0] - p[0]) * r) / db, p[1] + ((b[1] - p[1]) * r) / db];
    for (let k = 0; k <= n; k++) out.push(quad(pin, p, pout, k / n));
  }
  out.push(pts[pts.length - 1]!);
  return out;
}

/** The point at length d along a polyline. */
export function pointAt({ pts, L }: Poly, d: number): Pt {
  if (d <= 0) return pts[0]!;
  for (let i = 1; i < pts.length; i++) {
    if (d <= L[i]!) {
      const u = (d - L[i - 1]!) / (L[i]! - L[i - 1]! || 1);
      return [lerp(pts[i - 1]![0], pts[i]![0], u), lerp(pts[i - 1]![1], pts[i]![1], u)];
    }
  }
  return pts[pts.length - 1]!;
}

/** Path data for the stretch of a polyline between lengths a and b; '' when empty. */
export function subPath(pl: Poly, a: number, b: number) {
  const lo = Math.max(0, a);
  const hi = Math.min(pl.len, b);
  if (hi - lo < 0.01) return "";
  const s = pointAt(pl, lo);
  let d = `M${fmt(s[0])} ${fmt(s[1])}`;
  for (let i = 1; i < pl.pts.length; i++) if (pl.L[i]! > lo && pl.L[i]! < hi) d += `L${fmt(pl.pts[i]![0])} ${fmt(pl.pts[i]![1])}`;
  const e = pointAt(pl, hi);
  return `${d}L${fmt(e[0])} ${fmt(e[1])}`;
}
