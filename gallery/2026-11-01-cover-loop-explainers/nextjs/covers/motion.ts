/**
 * Motion tokens the covers read: a subset of the source site's src/lib/motion.ts. Every number lives here or in a
 * cover's own constants; no cover writes an inline curve. The CSS mirror of the curves is --ease-* in the site's CSS.
 */

/** Cubic-bezier control points. */
export const EASE = {
  /** ease-out-expo: reveals, pulses, ripples. */
  expo: [0.16, 1, 0.3, 1],
  /** ease-out-quint: arrivals (cards, panels, packets). */
  quint: [0.22, 1, 0.36, 1],
  /** ease-in-out-quart: moves between places, wipes. */
  quart: [0.76, 0, 0.24, 1],
  /** ease-in-expo: fast exits and drops. */
  inExpo: [0.7, 0, 0.84, 0],
} as const satisfies Record<string, readonly [number, number, number, number]>;

/**
 * A spring as a pure function of time (0 to 1 progress), for frame-exact timelines: no simulation, frame t renders
 * on its own. zeta 1 never bounces; 0.7 to 0.85 reads premium; 0.5 is playful. Position and scale may bounce;
 * opacity and color never do.
 */
export function springAt(t: number, zeta = 0.8, hz = 2): number {
  if (t <= 0) return 0;
  const w = 2 * Math.PI * hz;
  if (zeta >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
  const wd = w * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t));
}

/** Cubic-bezier easing as a pure function (x in 0..1). */
export function easeAt(e: readonly [number, number, number, number], x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const [x1, y1, x2, y2] = e;
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  let t = x;
  for (let i = 0; i < 8; i++) {
    const fx = ((ax * t + bx) * t + cx) * t - x;
    const dx = (3 * ax * t + 2 * bx) * t + cx;
    if (Math.abs(fx) < 1e-6 || dx === 0) break;
    t -= fx / dx;
  }
  return ((ay * t + by) * t + cy) * t;
}

/** Seeded PRNG (mulberry32): every procedural layout is reproducible. Never use Math.random for visuals. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
