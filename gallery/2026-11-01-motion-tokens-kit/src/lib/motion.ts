/**
 * Motion tokens. Every animation on the site reads its numbers from here;
 * no component writes an inline duration, easing, spring, or stagger.
 * The CSS mirror lives in globals.css (--ease-*). See MOTION_SCRIPT.md.
 */

/** Cubic-bezier control points, usable by Motion (`ease: EASE.expo`) and CSS (`bezier(EASE.expo)`). */
export const EASE = {
  /** Brief 8.3 enter curve: default for UI entrances. */
  enter: [0.2, 0.8, 0.2, 1],
  /** Brief 8.3 exit curve. */
  exit: [0.4, 0, 1, 1],
  /** ease-out-expo: text and logo reveals, hero type. */
  expo: [0.16, 1, 0.3, 1],
  /** ease-out-quint: premium entrances (cards, panels). */
  quint: [0.22, 1, 0.36, 1],
  /** ease-in-out-quart: camera moves, curtains, wipes. */
  quart: [0.76, 0, 0.24, 1],
  /** ease-in-expo: fast exits. */
  inExpo: [0.7, 0, 0.84, 0],
  /** ease-out-back: one playful pop with overshoot (counters landing, toasts). */
  back: [0.34, 1.56, 0.64, 1],
} as const satisfies Record<string, readonly [number, number, number, number]>;

export type EaseName = keyof typeof EASE;

export const bezier = (e: readonly [number, number, number, number]) =>
  `cubic-bezier(${e[0]}, ${e[1]}, ${e[2]}, ${e[3]})`;

/** GSAP accepts CustomEase only as a plugin; these named equivalents keep GSAP code on the same curves. */
export const GSAP_EASE = {
  enter: "power3.out",
  exit: "power2.in",
  expo: "expo.out",
  quint: "power4.out",
  quart: "power4.inOut",
  inExpo: "expo.in",
  back: "back.out(1.7)",
} as const;

/** Durations in seconds. Exits run 40 to 50 percent shorter than their entrances. */
export const DUR = {
  micro: 0.15,
  feedback: 0.15,
  move: 0.4,
  reveal: 0.5,
  hero: 0.75,
  heroType: 0.9,
  exit: 0.24,
  curtain: 0.75,
  pageOut: 0.15,
  letterWipe: 0.4,
  reducedCrossfade: 0.1,
} as const;

/** Stagger in seconds. Start the next element when the previous is 30 to 50 percent done. */
export const STAGGER = {
  /** One frame at 60 fps. */
  frame: 1 / 60,
  letter: 0.03,
  word: 0.09,
  line: 0.09,
  item: 0.06,
  /** Brief 8.4: reveal children stagger by 60 ms, at most six children animate. */
  maxChildren: 6,
} as const;

/**
 * Springs by damping ratio (zeta) and natural frequency (Hz).
 * zeta 1 never bounces; 0.7 to 0.85 reads premium; 0.5 is playful.
 * Position and scale may bounce. Opacity and color never do.
 */
export const SPRING = {
  premium: { zeta: 0.8, hz: 2 },
  ui: { zeta: 0.85, hz: 3 },
  card: { zeta: 0.7, hz: 2.4 },
  playful: { zeta: 0.55, hz: 2.2 },
  cursor: { zeta: 0.9, hz: 6 },
  settle: { zeta: 0.8, hz: 1.2 },
} as const;

export type SpringName = keyof typeof SPRING;

/** Convert a damping ratio and frequency to Motion's stiffness and damping (mass 1). */
export function motionSpring(name: SpringName) {
  const { zeta, hz } = SPRING[name];
  const w = 2 * Math.PI * hz;
  return { type: "spring" as const, stiffness: w * w, damping: 2 * zeta * w, mass: 1 };
}

/** Damping ratio from any library's numbers. */
export const dampingRatio = (k: number, d: number, m = 1) => d / (2 * Math.sqrt(k * m));

/**
 * A spring as a pure function of time (0 to 1 progress), for frame-exact
 * timelines and WebGL uniforms: no simulation, frame t renders on its own.
 */
export function springAt(t: number, zeta = 0.8, hz = 2): number {
  if (t <= 0) return 0;
  const w = 2 * Math.PI * hz;
  if (zeta >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
  const wd = w * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t));
}

/** Cubic-bezier easing as a pure function (x in 0..1), for shaders and scroll-scrubbed timelines. */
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

/** Clamp and remap a value from [a, b] to [0, 1]. */
export const progress = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));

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

/** Scroll reveal defaults (brief 8.4): rise 16 px, fade, 500 ms, at 20 percent in view, once. */
export const REVEAL = {
  rise: 16,
  amount: 0.2,
  once: true,
} as const;
