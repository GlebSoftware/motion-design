// motion-tokens.js: one tokens file for every piece: easing, springs, timing, beats,
// seeded randomness and loopable noise, all as pure functions of time.
// Use it as an ES module in projects with a bundler (import { EASE, spring } from './motion-tokens.js'),
// or paste the parts you need into a single-file piece (templates inline a copy).
// Rule: no inline magic numbers in a piece. Name it here, or name it in the piece's TOKENS block.

// ---------------------------------------------------------------------------------------
// Easing. Values from easings.net (Andrey Sitnik). Enter with ease-out, exit with ease-in
// (exits 40-50% shorter), move across the screen with ease-in-out. Linear only for rotation,
// progress bars and loop phase.
export const EASE_BEZIER = {
  outExpo:    [0.16, 1, 0.3, 1],     // text and logo reveals
  outQuint:   [0.22, 1, 0.36, 1],    // premium entrances
  outCubic:   [0.33, 1, 0.68, 1],    // UI entrances
  inOutQuart: [0.76, 0, 0.24, 1],    // moves and camera pushes
  inOutCubic: [0.65, 0, 0.35, 1],    // softer moves
  inOutSine:  [0.37, 0, 0.63, 1],    // ambient drift, camera orbits
  inExpo:     [0.7, 0, 0.84, 0],     // fast exits
  inCubic:    [0.32, 0, 0.67, 0],    // falls, exits
  outBack:    [0.34, 1.56, 0.64, 1], // playful pop with overshoot
};
export const EASE = Object.fromEntries(
  Object.entries(EASE_BEZIER).map(([k, v]) => [k, `cubic-bezier(${v.join(', ')})`]),
);
// Semantic aliases: what the piece means, not which curve it is.
EASE.enter = EASE.outExpo; EASE.move = EASE.inOutQuart; EASE.exit = EASE.inExpo; EASE.pop = EASE.outBack;
EASE_BEZIER.enter = EASE_BEZIER.outExpo; EASE_BEZIER.move = EASE_BEZIER.inOutQuart;
EASE_BEZIER.exit = EASE_BEZIER.inExpo; EASE_BEZIER.pop = EASE_BEZIER.outBack;

// cubic-bezier as a JS function of progress (same math as CSS). Newton-Raphson with a
// bisection fallback, accurate to ~1e-6, so renderAt(t) can ease without any library.
export function cubicBezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t) => ((ax * t + bx) * t + cx) * t;
  const sy = (t) => ((ay * t + by) * t + cy) * t;
  const dx = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const e = sx(t) - x;
      if (Math.abs(e) < 1e-7) return sy(t);
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    let lo = 0, hi = 1; t = x;
    for (let i = 0; i < 30; i++) { const v = sx(t); if (Math.abs(v - x) < 1e-7) break; if (v < x) lo = t; else hi = t; t = (lo + hi) / 2; }
    return sy(t);
  };
}
export const ease = Object.fromEntries(Object.entries(EASE_BEZIER).map(([k, v]) => [k, cubicBezier(...v)]));
ease.linear = (x) => x;

// ---------------------------------------------------------------------------------------
// Durations (ms) and stagger. Feedback 100-200 ms feels instant (NN/g). Say it in frames
// for video: frames(400, 24) = 10.
export const MS = { feedback: 150, move: 400, hero: 750, exit: 240 };
export const STAGGER = { letter: 30, word: 90, item: 60 };
export const frames = (ms, fps) => Math.round((ms / 1000) * fps);
// On-screen text holds at least 0.3 s per word + 0.5 s before it moves.
export const holdSeconds = (words) => 0.3 * words + 0.5;

// ---------------------------------------------------------------------------------------
// Springs. One number translates between libraries: the damping ratio zeta.
// 1.0 never bounces · 0.7-0.85 premium · 0.4-0.6 playful · under 0.3 cartoon.
// Position and size may bounce; opacity and color never do (Material 3).
export const dampingRatio = (stiffness, damping, mass = 1) => damping / (2 * Math.sqrt(stiffness * mass));

// From zeta + natural frequency (Hz) to library knobs (Motion, react-spring, Remotion, Framer).
export function springParams(zeta = 0.7, f = 2, mass = 1) {
  const k = (2 * Math.PI * f) ** 2 * mass;
  return { stiffness: k, damping: 2 * zeta * Math.sqrt(k * mass), mass };
}

// Step response of a spring from 0 to 1, as a pure function of t (seconds). No simulation:
// frame 84 renders without computing frames 0-83. zeta: damping ratio. f: natural frequency, Hz.
export function spring(t, zeta = 0.7, f = 2) {
  if (t <= 0) return 0;
  const w = 2 * Math.PI * f;
  if (zeta < 1) {
    const wd = w * Math.sqrt(1 - zeta * zeta);
    return 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t));
  }
  if (zeta === 1) return 1 - Math.exp(-w * t) * (1 + w * t);
  const s = Math.sqrt(zeta * zeta - 1);
  const r1 = -w * (zeta - s), r2 = -w * (zeta + s);
  return 1 - (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);
}

// Time for the spring to stay within 2% of its target (handy for "settled by 1.4 s").
export const settleTime = (zeta = 0.7, f = 2) => 4 / (Math.min(zeta, 1) * 2 * Math.PI * f);

// A value that retargets many times and stays a pure function of t: the sum of one step
// response per change (exact, because a spring is linear in its target).
// keys: [{ t: 0, to: 0 }, { t: 1.0, to: 100 }, { t: 2.4, to: 40, zeta: 0.5 }]
export function springTrack(t, keys, zeta = 0.7, f = 2) {
  let v = keys[0].to;
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    v += (k.to - keys[i - 1].to) * spring(t - k.t, k.zeta ?? zeta, k.f ?? f);
  }
  return v;
}

// ---------------------------------------------------------------------------------------
// Timeline math. Every shot is a window of time; inside it, progress runs 0 -> 1.
export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a, b, p) => a + (b - a) * p;
export const mapRange = (v, inLo, inHi, outLo, outHi) => lerp(outLo, outHi, clamp((v - inLo) / (inHi - inLo)));
export const smoothstep = (a, b, v) => { const x = clamp((v - a) / (b - a)); return x * x * (3 - 2 * x); };
export const wrap = (v, period) => ((v % period) + period) % period;
// seg(t, 1.2, 1.6) -> 0 before 1.2 s, 1 after 1.6 s, linear in between.
export const seg = (t, start, end) => clamp((t - start) / (end - start));
// tween(t, 1.2, 1.6, 0, 300, ease.outExpo)
export const tween = (t, start, end, from, to, fn = ease.outExpo) => lerp(from, to, fn(seg(t, start, end)));
// Stagger start times: i-th item starts at base + i * step; from 'center' or 'end' too.
export function staggerAt(i, count, step, from = 'start') {
  const origin = from === 'center' ? (count - 1) / 2 : from === 'end' ? count - 1 : 0;
  return Math.abs(i - origin) * step;
}

// ---------------------------------------------------------------------------------------
// Beat grid. frames per beat = fps * 60 / BPM. Compute every beat from its index and round
// each one; adding a rounded frame count drifts off the music (2 frames after 32 beats at 128 BPM).
export const beatSeconds = (n, bpm) => (n * 60) / bpm;
export const beatFrame = (n, bpm, fps) => Math.round(((n * 60) / bpm) * fps);
export const framesPerBeat = (bpm, fps) => (fps * 60) / bpm;

// ---------------------------------------------------------------------------------------
// Seeded randomness. Never Math.random in a piece: it changes every render.
export function mulberry32(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Stateless hash -> [0,1): same inputs, same output, any order (use for per-frame grain).
export function hash(...n) {
  let h = 2166136261;
  for (const v of n) { h ^= Math.floor(v * 1000003) | 0; h = Math.imul(h, 16777619); }
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

// 2D value noise with smooth interpolation, in [-1, 1].
export function noise2(x, y, seed = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const r = (a, b) => hash(a, b, seed) * 2 - 1;
  return lerp(lerp(r(xi, yi), r(xi + 1, yi), u), lerp(r(xi, yi + 1), r(xi + 1, yi + 1), u), v);
}
// Organic drift that comes back to where it started: sample noise along a circle.
// phase in [0, 1) = t / duration. Larger radius = more variation per loop.
export function loopNoise(phase, { seed = 0, radius = 1.5, cx = 0, cy = 0 } = {}) {
  const a = phase * Math.PI * 2;
  return noise2(cx + radius * Math.cos(a), cy + radius * Math.sin(a), seed);
}
// Whole cycles per loop keep periodic motion seamless: cycles(t, 6, 2) does exactly 2 turns in 6 s.
export const cycles = (t, duration, n = 1) => ((t / duration) * n) % 1;
