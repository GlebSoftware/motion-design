import { seeded } from "@/lib/motion";

/**
 * Contour rings (the survey motif, MOTION_SCRIPT section 0, object 1). Same recipe as the
 * loader: closed rings of seeded polar noise, amplitude 6 percent, 5 harmonics. Rings share
 * their phases with a small per-ring drift so they nest without crossing, and inner rings
 * shift toward a peak so the set reads as terrain. Pure functions: the same seed draws the
 * same rings on the server and the client.
 */
export interface ContourOptions {
  cx: number;
  cy: number;
  count: number;
  rMin: number;
  rMax: number;
  seed: number;
  /** Radial noise amplitude as a fraction of the radius (script: 0.06). */
  amp?: number;
  harmonics?: number;
  /** Offset of the innermost ring's center toward the peak, in user units. */
  peak?: [number, number];
  /** Vertical squash of every ring (1 is round). */
  squash?: number;
  steps?: number;
}

const r3 = (n: number) => Math.round(n * 10) / 10;

/** Closed Catmull-Rom spline through points, as cubic Bezier segments. */
function closedSpline(pts: [number, number][]): string {
  const n = pts.length;
  const first = pts[0]!;
  let d = `M${r3(first[0])} ${r3(first[1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n]!;
    const p1 = pts[i]!;
    const p2 = pts[(i + 1) % n]!;
    const p3 = pts[(i + 2) % n]!;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${r3(c1x)} ${r3(c1y)} ${r3(c2x)} ${r3(c2y)} ${r3(p2[0])} ${r3(p2[1])}`;
  }
  return `${d}Z`;
}

export function contourRings(o: ContourOptions): string[] {
  const { cx, cy, count, rMin, rMax, seed, amp = 0.06, harmonics = 5, peak = [0, 0], squash = 1, steps = 48 } = o;
  const rand = seeded(seed);
  const phase = Array.from({ length: harmonics }, () => rand() * Math.PI * 2);
  const weightRaw = Array.from({ length: harmonics }, (_, k) => (0.45 + rand() * 0.55) / (k + 1));
  const wSum = weightRaw.reduce((a, b) => a + b, 0);
  const weight = weightRaw.map((w) => w / wSum);
  const rings: string[] = [];
  for (let i = 0; i < count; i++) {
    const u = count === 1 ? 0 : i / (count - 1);
    const r = rMin + (rMax - rMin) * u;
    // Inner rings sit closer to the peak; outer rings center on (cx, cy).
    const ox = cx + peak[0] * (1 - u);
    const oy = cy + peak[1] * (1 - u);
    const pts: [number, number][] = [];
    for (let s = 0; s < steps; s++) {
      const th = (s / steps) * Math.PI * 2;
      let n = 0;
      for (let k = 0; k < harmonics; k++) n += weight[k]! * Math.sin((k + 1) * th + phase[k]! + i * 0.11 * (k + 1));
      const rr = r * (1 + amp * n * 1.6);
      pts.push([ox + Math.cos(th) * rr, oy + Math.sin(th) * rr * squash]);
    }
    rings.push(closedSpline(pts));
  }
  return rings;
}
