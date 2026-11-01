import { seeded } from "@/lib/motion";

/**
 * Closed contour rings in the loader's survey grammar: seeded polar noise, 6 percent amplitude
 * across 5 harmonics, centered on (0, 0). Pure: the same seed always draws the same ring.
 */
export function contourRing(seed: number, r: number, amplitude = 0.06, steps = 120): string {
  return contourRingAt(seed, r, 0, 0, amplitude, steps);
}

/** The same ring centered on (cx, cy): every radius of one seed shares one command list, so CSS can interpolate between them. */
export function contourRingAt(seed: number, r: number, cx: number, cy: number, amplitude = 0.06, steps = 120): string {
  const rnd = seeded(seed);
  const weights = [1, 0.7, 0.5, 0.35, 0.25];
  const total = weights.reduce((a, b) => a + b, 0);
  const harmonics = weights.map((w, k) => ({ a: (amplitude * w) / total, k: k + 2, p: rnd() * Math.PI * 2 }));
  let d = "";
  for (let j = 0; j <= steps; j++) {
    const th = (j / steps) * Math.PI * 2;
    let f = 1;
    for (const h of harmonics) f += h.a * Math.sin(h.k * th + h.p);
    d += `${j ? "L" : "M"}${(cx + r * f * Math.cos(th)).toFixed(2)} ${(cy + r * f * Math.sin(th)).toFixed(2)}`;
  }
  return `${d}Z`;
}

/** A CSS linear() easing sampled from a damped spring (zeta, Hz) over `duration` seconds. */
export function springEasing(zeta: number, hz: number, duration: number, samples = 40): string {
  const w = 2 * Math.PI * hz;
  const at = (t: number) => {
    if (t <= 0) return 0;
    if (zeta >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
    const wd = w * Math.sqrt(1 - zeta * zeta);
    return 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t));
  };
  const pts: string[] = [];
  for (let i = 0; i <= samples; i++) pts.push((i === samples ? 1 : at((i / samples) * duration)).toFixed(4));
  return `linear(${pts.join(", ")})`;
}
