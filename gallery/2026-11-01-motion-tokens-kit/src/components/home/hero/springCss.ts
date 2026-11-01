import { SPRING, springAt, type SpringName } from "@/lib/motion";

/**
 * SPRING tokens as CSS `linear()` easings (no JavaScript at run time): the spring's step
 * response springAt() sampled over its settle time and normalized to land exactly on 1, so a
 * CSS keyframe can ride the same spring as Motion and GSAP code. Pure: server and client agree.
 */
export function springSettle(name: SpringName) {
  const { zeta, hz } = SPRING[name];
  return Math.log(1000) / (zeta * 2 * Math.PI * hz);
}

export function springLinear(name: SpringName, steps = 40) {
  const { zeta, hz } = SPRING[name];
  const T = springSettle(name);
  const end = springAt(T, zeta, hz);
  const pts: string[] = ["0"];
  for (let i = 1; i <= steps; i++) pts.push((springAt((i / steps) * T, zeta, hz) / end).toFixed(4));
  return `linear(${pts.join(", ")})`;
}
