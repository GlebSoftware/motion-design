/**
 * The story terrain (TerrainTrack, desktop): one peak drawn as contour rings in perspective,
 * with the story's nodes climbing it from the far left (the first node, near the foot) to the
 * summit (the last node). Pure functions of the relief scale `hs` (0 flat, 1 full), so an
 * entrance can raise the relief frame by frame, a film can render any frame on its own, and the
 * server renders the final frame.
 *
 * Space: a 1280 x 430 viewBox (the SVG scales uniformly with its column), an oblique camera
 * 30 degrees above the ground with mild perspective. Node i sits under label column i
 * (x = i / N of the width, plus the 6 px dot inset), so the labels above read as a grid while the
 * nodes stand at their own depth and elevation.
 *
 * Contours are equal-height rings of h(r) = HMAX (1 - r / R)^1.6 around the summit, with an
 * east-west ridge and 5 seeded harmonics. Every 4th ring is an index contour.
 * Rounded to 1 decimal so server and client markup match.
 *
 * Back-saved from alikhver.com (2026-11-01). `smoothClosed` is copied in from the site's cover kit,
 * so this file needs only `seeded` from src/lib/motion.ts.
 */
import { seeded } from "@/lib/motion";

export const VBW = 1280;
/** 50 px below the near reference line stay for the fade at the terrain's foot. */
export const VBH = 430;

/**
 * Camera: an oblique view 30 degrees above the ground (SQ = sin 30) with mild perspective
 * (ground depth gz shrinks by k = 1 / (1 + gz / PD) toward a vanishing x at VX). BASE_Y is the
 * screen y of the near reference line (gz 0, height 0).
 */
const SQ = 0.5;
const PD = 1600;
const VX = VBW * 0.6;
const BASE_Y = 380;
/** Ring footprint: the ridge runs east to west, so rings are 0.55 as deep as they are wide. */
const ELZ = 0.55;
/** Peak height in px before perspective, and the profile exponent (concave: steep near the top). */
const HMAX = 287;
const PROFILE = 1.6;
/** Contour count: fine steps read as a slope, every 4th ring is an index contour. */
export const RINGS = 16;
const VERTS = 96;
/**
 * Node depths in ground px: a switchback, every node on the near side of the summit. Six depths for
 * six nodes; a longer story reuses the last depth for its extra nodes (write more depths here).
 */
const NODE_Z = [40, 150, 60, 170, 90, 200] as const;
/** Samples per path segment between two nodes. */
const SEG = 28;
/** Dot inset from the column's left edge. */
const DOT_INSET = 6;

const r1 = (v: number) => Math.round(v * 10) / 10;
const kOf = (gz: number) => 1 / (1 + Math.max(gz, -PD * 0.45) / PD);

/** Positive modulo. */
const mod = (x: number, m: number) => ((x % m) + m) % m;
const fmt = (v: number) => {
  const r = Math.round(v * 100) / 100;
  return Object.is(r, -0) ? "0" : String(r);
};

/** A closed Catmull-Rom curve through the points, as cubic bezier path data (from the site's cover kit). */
export function smoothClosed(pts: readonly (readonly [number, number])[]) {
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

/** Screen point of a ground point (gx, gz in px) at height h px. */
function project(gx: number, gz: number, h: number): [number, number] {
  const k = kOf(gz);
  return [VX + (gx - VX) * k, BASE_Y - (gz * SQ + h) * k];
}

/** Ground x that projects to screen x at depth gz. */
const groundX = (x: number, gz: number) => VX + (x - VX) / kOf(gz);

/** Ridge and harmonics shared by every ring (neighbors drift a little in phase, so they nest). */
const HARM = (() => {
  const r = seeded(0x57a7);
  return Array.from({ length: 5 }, (_, i) => ({ h: i + 1, a: (0.06 / (i + 1)) / 2.28, p: r() * Math.PI * 2 }));
})();
const RIDGE = 0.35;
function shape(theta: number, k: number) {
  let g = 1 + 0.08 * Math.cos(2 * (theta - RIDGE));
  for (const { h, a, p } of HARM) g += a * Math.cos(h * theta + p + 0.06 * k);
  return g;
}

export interface NodePoint {
  x: number;
  y: number;
  /** Ground point, for the path between nodes. */
  gx: number;
  gz: number;
}

export interface TerrainGeo {
  /** Ring path data, outermost (lowest) first: the painter's order. */
  rings: string[];
  nodes: NodePoint[];
  /** The climb as a screen polyline, path data and cumulative length 0 to 1 per point. */
  pathD: string;
  pts: [number, number][];
  cum: number[];
  /** Normalized path length at each node, for lighting nodes as the tip passes. */
  stops: number[];
}

/** Summit (the last node) on the ground, and the base radius R: the first node sits just past it. */
function frame(n: number) {
  const col = (i: number) => (i / n) * VBW + DOT_INSET;
  const zOf = (i: number) => NODE_Z[Math.min(i, NODE_Z.length - 1)] ?? 100;
  const sz = zOf(n - 1);
  const sx = groundX(col(n - 1), sz);
  const fz = zOf(0);
  const fx = groundX(col(0), fz);
  const r0 = Math.hypot(fx - sx, (fz - sz) / ELZ);
  return { col, zOf, sx, sz, R: r0 * 1.08 };
}

export function terrainGeometry(n: number, hs = 1): TerrainGeo {
  const { col, zOf, sx, sz, R } = frame(n);
  const height = (gx: number, gz: number) => {
    const dx = gx - sx;
    const dz = (gz - sz) / ELZ;
    const r = Math.hypot(dx, dz) / shape(Math.atan2(dz, dx), 0);
    return r >= R ? 0 : hs * HMAX * Math.pow(1 - r / R, PROFILE);
  };

  // Rings at equal height steps, outermost first.
  const rings: string[] = [];
  for (let k = 0; k < RINGS; k++) {
    const f = (k + 1) / (RINGS + 1);
    const r = R * (1 - Math.pow(f, 1 / PROFILE));
    const h = hs * HMAX * f;
    const pts: [number, number][] = [];
    for (let i = 0; i < VERTS; i++) {
      const th = (i / VERTS) * Math.PI * 2;
      const g = r * shape(th, k);
      const [x, y] = project(sx + g * Math.cos(th), sz + ELZ * g * Math.sin(th), h);
      pts.push([r1(x), r1(y)]);
    }
    rings.push(smoothClosed(pts));
  }

  const nodes: NodePoint[] = Array.from({ length: n }, (_, i) => {
    const gz = zOf(i);
    const gx = groundX(col(i), gz);
    const [x, y] = project(gx, gz, height(gx, gz));
    return { x: r1(x), y: r1(y), gx, gz };
  });

  // The climb: Catmull-Rom through the ground points, lifted onto the surface, projected.
  const pts: [number, number][] = [];
  const at = (i: number) => nodes[Math.max(0, Math.min(n - 1, i))]!;
  const stopsIdx: number[] = [0];
  for (let i = 0; i < n - 1; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    for (let j = i === 0 ? 0 : 1; j <= SEG; j++) {
      const t = j / SEG;
      const t2 = t * t;
      const t3 = t2 * t;
      const cr = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      const gx = cr(p0.gx, p1.gx, p2.gx, p3.gx);
      const gz = cr(p0.gz, p1.gz, p2.gz, p3.gz);
      const [x, y] = project(gx, gz, height(gx, gz));
      pts.push([r1(x), r1(y)]);
    }
    stopsIdx.push(pts.length - 1);
  }
  const lens = [0];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!;
    const b = pts[i]!;
    lens.push(lens[i - 1]! + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = lens[lens.length - 1] || 1;
  const cum = lens.map((l) => l / total);
  const stops = stopsIdx.map((i) => cum[i] ?? 0);
  const pathD = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x} ${y}`).join("");
  return { rings, nodes, pathD, pts, cum, stops };
}

/**
 * The survey grid on the ground plane (height 0): lines of constant depth receding toward the
 * horizon and lines of constant x converging on the vanishing point. Straight on the ground, so
 * straight on screen: two points per line.
 */
export function groundGrid(): string {
  const segs: string[] = [];
  const line = (a: [number, number], b: [number, number]) => segs.push(`M${r1(a[0])} ${r1(a[1])}L${r1(b[0])} ${r1(b[1])}`);
  for (let gz = -100; gz <= 900; gz += 100) line(project(-VBW, gz, 0), project(VBW * 2.4, gz, 0));
  for (let gx = -1600; gx <= 3200; gx += 200) line(project(gx, -150, 0), project(gx, 900, 0));
  return segs.join("");
}

/** Point at normalized length u along the climb (no DOM reads). */
export function pointAt(geo: TerrainGeo, u: number): [number, number] {
  const { pts, cum } = geo;
  if (u <= 0) return pts[0] ?? [0, 0];
  if (u >= 1) return pts[pts.length - 1] ?? [0, 0];
  let lo = 0;
  let hi = cum.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if ((cum[mid] ?? 0) < u) lo = mid;
    else hi = mid;
  }
  const a = pts[lo]!;
  const b = pts[hi]!;
  const span = (cum[hi] ?? 1) - (cum[lo] ?? 0) || 1;
  const t = (u - (cum[lo] ?? 0)) / span;
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

/** Index contours: every 4th ring, drawn heavier, as on a survey sheet. */
export const isIndex = (k: number) => k % 4 === 3;

/** Stroke opacity of ring k (outermost 0): 10 to 18 percent ink, index contours 30 percent. */
export const ringOpacity = (k: number) => (isIndex(k) ? 0.3 : 0.1 + (0.08 * k) / (RINGS - 1));

/** Elevation tint: ring k filled with up to 3 percent ink over the page, so height reads as depth. */
export const ringTint = (k: number) => `color-mix(in srgb, var(--ink) ${((3 * (k + 1)) / RINGS).toFixed(2)}%, var(--bg))`;
