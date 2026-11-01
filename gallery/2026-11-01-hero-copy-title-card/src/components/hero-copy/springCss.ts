/**
 * SPRING tokens as CSS `linear()` easings (no JavaScript at run time): the spring's step response springAt()
 * sampled over its settle time and normalized to land exactly on 1, so a CSS keyframe rides the same spring as
 * Motion and GSAP code. Pure: server and client agree.
 *
 * SPRING and springAt are inlined from alikhver.com `src/lib/motion.ts` (the full token file is the gallery's
 * motion-tokens-kit). Springs by damping ratio (zeta) and natural frequency (Hz): zeta 1 never bounces, 0.7 to 0.85
 * reads premium, 0.5 is playful. Position and scale may bounce; opacity and color never do.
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

/** A spring as a pure function of time (0 to 1 progress): no simulation, frame t renders on its own. */
export function springAt(t: number, zeta = 0.8, hz = 2): number {
  if (t <= 0) return 0;
  const w = 2 * Math.PI * hz;
  if (zeta >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
  const wd = w * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t));
}

/** Seconds until the spring stays within 0.1 percent of its target (premium: 0.687 s). */
export function springSettle(name: SpringName) {
  const { zeta, hz } = SPRING[name];
  return Math.log(1000) / (zeta * 2 * Math.PI * hz);
}

/** The spring as `linear(0, ..., 1)` with `steps` samples; pair it with springSettle(name) as the duration. */
export function springLinear(name: SpringName, steps = 40) {
  const { zeta, hz } = SPRING[name];
  const T = springSettle(name);
  const end = springAt(T, zeta, hz);
  const pts: string[] = ["0"];
  for (let i = 1; i <= steps; i++) pts.push((springAt((i / steps) * T, zeta, hz) / end).toFixed(4));
  return `linear(${pts.join(", ")})`;
}
