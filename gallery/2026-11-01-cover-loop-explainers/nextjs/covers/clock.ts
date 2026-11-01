"use client";

/**
 * One requestAnimationFrame clock for every cover.
 *
 * Each cover registers a subscriber with its own loop time. The clock advances only the covers that are on screen
 * (an IntersectionObserver in CoverFrame flips `visible`), and the frame loop itself stops when nothing moves, so an
 * off-screen grid costs nothing.
 *
 * A cover's picture is a pure function of its loop time: draw(t) reads t and nothing else. Speed is the only state
 * here. Hover moves the speed target from 1.0x to 1.6x and the speed approaches it with a 0.3 s time constant, so
 * the phase never jumps. Pause works the same way: the target drops to 0 and every loop glides to a stop.
 */

/** Every cover is a seamless 6 s loop (360 frames at 60 fps). */
export const LOOP_S = 6;

/** Loop speed multipliers: rest, card hover or focus, and phones. */
export const COVER_SPEED = { rest: 1, hot: 1.6, mobile: 0.8 } as const;

/** Seconds for the speed to cover 63 percent of the way to its target. */
const SPEED_TAU = 0.3;
/** Longest step the clock takes after a stall (tab switch, long task), in seconds. */
const MAX_DT = 0.05;

export interface CoverSub {
  draw: (t: number) => void;
  /** Loop time in seconds, 0 to LOOP_S. */
  t: number;
  speed: number;
  target: number;
  visible: boolean;
}

const subs = new Set<CoverSub>();
let raf = 0;
let last = 0;
let paused = false;
/** Lab override: every cover draws this loop time and the clock stops (`?t=2.5`). */
let frozen: number | null = null;

function frame(now: number) {
  const dt = last ? Math.min(MAX_DT, (now - last) / 1000) : 0;
  last = now;
  let live = 0;
  const k = 1 - Math.exp(-dt / SPEED_TAU);
  for (const s of subs) {
    if (!s.visible) continue;
    const goal = paused ? 0 : s.target;
    s.speed += (goal - s.speed) * k;
    if (goal === 0 && s.speed < 0.004) {
      s.speed = 0;
      continue;
    }
    s.t = (s.t + dt * s.speed) % LOOP_S;
    s.draw(s.t);
    live++;
  }
  if (live > 0 && frozen === null) {
    raf = requestAnimationFrame(frame);
  } else {
    raf = 0;
    last = 0;
  }
}

function wake() {
  if (raf || frozen !== null) return;
  for (const s of subs) {
    if (s.visible) {
      last = 0;
      raf = requestAnimationFrame(frame);
      return;
    }
  }
}

/** Register a cover. It draws its current frame at once, so it is never blank. Returns the unregister function. */
export function addCover(sub: CoverSub) {
  subs.add(sub);
  sub.draw(frozen ?? sub.t);
  wake();
  return () => {
    subs.delete(sub);
  };
}

export function setCoverVisible(sub: CoverSub, visible: boolean) {
  sub.visible = visible;
  if (visible) wake();
}

/**
 * The pause control's hook (WCAG 2.2.2: motion that starts by itself and runs over 5 s needs a pause control).
 * Every loop glides to a stop on SPEED_TAU, then the clock sleeps; resuming glides back up.
 */
export function setCoversPaused(p: boolean) {
  paused = p;
  wake();
}

export const coversPaused = () => paused;

/** Freeze every cover on loop time t (seconds), or pass null to resume. Used by lab pages and renders. */
export function freezeCovers(t: number | null) {
  frozen = t === null ? null : ((t % LOOP_S) + LOOP_S) % LOOP_S;
  if (frozen !== null) {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
    for (const s of subs) s.draw(frozen);
  } else {
    wake();
  }
}

export const coversFrozenAt = () => frozen;
