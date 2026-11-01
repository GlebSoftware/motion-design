/**
 * Motion tokens: the subset the survey loader imports. Every animation reads its numbers from here;
 * no component writes an inline duration, easing or stagger. The CSS mirror is a `--ease-*` block on
 * :root. (The full token file, with springs, durations and staggers, is the motion-tokens-kit piece.)
 */

/** Cubic-bezier control points, usable by Motion (`ease: EASE.expo`) and CSS (`bezier(EASE.expo)`). */
export const EASE = {
  /** UI entrances. */
  enter: [0.2, 0.8, 0.2, 1],
  /** Exits and fades out. */
  exit: [0.4, 0, 1, 1],
  /** ease-out-expo: text and logo reveals, line draws, the mark's ink. */
  expo: [0.16, 1, 0.3, 1],
  /** ease-out-quint: premium entrances (cards, panels, the loader's plates rising). */
  quint: [0.22, 1, 0.36, 1],
  /** ease-in-out-quart: camera moves, curtains, wipes. */
  quart: [0.76, 0, 0.24, 1],
  /** ease-in-expo: fast exits. */
  inExpo: [0.7, 0, 0.84, 0],
  /** ease-out-back: one pop with overshoot. */
  back: [0.34, 1.56, 0.64, 1],
} as const satisfies Record<string, readonly [number, number, number, number]>;

export type EaseName = keyof typeof EASE;

export const bezier = (e: readonly [number, number, number, number]) =>
  `cubic-bezier(${e[0]}, ${e[1]}, ${e[2]}, ${e[3]})`;

/** Cubic-bezier easing as a pure function (x in 0..1), for path morphs, shaders and scrubbed timelines. */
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

/** Seeded PRNG (mulberry32): every procedural layout is reproducible, and the server and client agree. */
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
