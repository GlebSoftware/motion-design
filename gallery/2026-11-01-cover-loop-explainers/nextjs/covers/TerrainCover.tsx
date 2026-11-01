"use client";

import { easeAt, seeded } from "./motion";
import { CoverFrame, type CoverProps } from "./CoverFrame";
import { attr, clamp01, EASE, ease, F, mod, op, q, qa, quad, quadHead, smoothClosed, springAt, style, text, type Pt } from "./kit";
import s from "./covers.module.css";

/*
 * Cover A: survey sweep.
 * Nine contour rings model one peak seen from about 30 degrees of elevation (ground y squashed to 0.5, height lifted
 * up the screen). POINT_COUNT seeded points sit on the slopes. Every 6 s a sweep ring leaves the summit and runs down
 * the terrain; each point lights as the ring reaches it, and six of them send a packet up an arc to the summit.
 * Painter's order (outer ring first, each ring filled with the theater background) hides whatever sits behind a
 * higher contour, so the peak reads as a solid.
 */

/** Sample point count. On a real page bind it to data ({COUNT from your content file}): a typed count drifts. */
export const POINT_COUNT = 120;

const CX = 186;
const CY = 120;
const SQ = 0.5;
const RINGS = 9;
/** Ground radius of ring k, innermost first. */
const R = Array.from({ length: RINGS }, (_, k) => 15 + 20.5 * k);
const HMAX = 54;
const RH = 196;
const heightAt = (rho: number) => (rho >= RH ? 0 : HMAX * Math.pow(1 - rho / RH, 1.8));

/** Contour shape: a NE to SW ridge plus 5 seeded harmonics, 6 percent total amplitude. */
const HARM = (() => {
  const r = seeded(0xa1e5);
  return Array.from({ length: 5 }, (_, i) => ({ h: i + 1, a: (0.06 * (1 / (i + 1))) / 2.28, p: r() * Math.PI * 2 }));
})();
const RIDGE = -0.7;
function shape(theta: number, kf: number) {
  let g = 1 + 0.16 * Math.cos(2 * (theta - RIDGE)) + 0.012 * Math.cos(3 * theta + 0.7 * kf);
  for (const { h, a, p } of HARM) g += a * Math.cos(h * theta + p);
  return g;
}
const kOf = (rho: number) => (rho - R[0]!) / 20.5;

/** Two decimals: server (Node) and browser V8 builds differ in the last bit of cos and pow, so SSR markup must round. */
const r2 = (v: number) => Math.round(v * 100) / 100;

function project(rho: number, theta: number): [number, number] {
  const g = rho * shape(theta, kOf(rho));
  return [r2(CX + g * Math.cos(theta)), r2(CY + g * Math.sin(theta) * SQ - heightAt(rho))];
}

const RING_VERTS = 64;
function ringPath(rho: number) {
  const pts: [number, number][] = [];
  for (let i = 0; i < RING_VERTS; i++) pts.push(project(rho, (i / RING_VERTS) * Math.PI * 2));
  return smoothClosed(pts);
}
const RING_D = R.map(ringPath);
/** Stroke opacity per ring: 42 percent innermost to 16 percent outermost. */
const RING_OP = R.map((_, k) => 0.42 - (0.26 * k) / (RINGS - 1));

/**
 * Sweep: ground radius 0 to 205 over 4.6 s from the summit at t = 0. The ring is the loop's phase (a polling cycle),
 * so it runs at constant speed: linear is allowed for loop phase. An enter curve here lit three quarters of the points
 * by 0.75 s and then idled for 3 s.
 */
const SWEEP_R = 205;
const SWEEP_T = 4.6;
const sweepRho = (t: number) => SWEEP_R * clamp01(t / SWEEP_T);
function sweepTimeFor(rho: number) {
  let lo = 0;
  let hi = SWEEP_T;
  for (let i = 0; i < 28; i++) {
    const mid = (lo + hi) / 2;
    if (sweepRho(mid) < rho) lo = mid;
    else hi = mid;
  }
  return hi;
}

/** Band b holds everything between ring b and ring b + 1 (band -1 inside ring 0, band 8 outside ring 8). */
const bandOf = (rho: number) => {
  let b = -1;
  for (let k = 0; k < RINGS; k++) if (rho >= R[k]!) b = k;
  return b;
};
const BANDS = Array.from({ length: RINGS + 1 }, (_, i) => RINGS - 1 - i); // 8, 7, ..., 0, -1

interface Dot {
  i: number;
  x: number;
  y: number;
  rho: number;
  band: number;
  t0: number;
}

/** POINT_COUNT points: seeded, denser toward the summit, at least MIN_GAP units apart, all inside the frame. */
const MIN_GAP = 5.8;
const DOTS: Dot[] = (() => {
  const r = seeded(0x5eedc0);
  const out: Dot[] = [];
  let tries = 0;
  while (out.length < POINT_COUNT && tries < 60000) {
    tries++;
    const rho = 7 + 186 * Math.pow(r(), 0.75);
    const th = r() * Math.PI * 2;
    const [x, y] = project(rho, th);
    if (x < 10 || x > 310 || y < 12 || y > 190) continue;
    if (out.some((d) => Math.hypot(d.x - x, d.y - y) < MIN_GAP)) continue;
    out.push({ i: out.length, x, y, rho, band: bandOf(rho), t0: sweepTimeFor(rho) });
  }
  return out;
})();

const SUMMIT: Pt = [CX, CY - HMAX];
const DOT_R = 1.2;

/** Six packets: one per 60 degree sector, from points on the middle and lower slopes. */
const PACKETS = (() => {
  const picks: { dot: Dot; c: Pt; launch: number }[] = [];
  for (let sector = 0; sector < 6; sector++) {
    const cand = DOTS.filter((d) => {
      if (d.rho < 60 || d.rho > 176) return false;
      const a = mod(Math.atan2((d.y - CY) / SQ, d.x - CX) + Math.PI / 6, Math.PI * 2);
      return Math.floor(a / (Math.PI / 3)) === sector;
    });
    const dot = cand[Math.floor(cand.length * 0.37)] ?? cand[0];
    if (!dot) continue;
    const mx = (dot.x + SUMMIT[0]) / 2;
    const dist = Math.hypot(dot.x - SUMMIT[0], dot.y - SUMMIT[1]);
    picks.push({ dot, c: [r2(mx), r2(Math.min(dot.y, SUMMIT[1]) - 22 - 0.12 * dist)], launch: dot.t0 + 0.2 });
  }
  return picks;
})();
/** Packet flight 0.85 s on quint; its trail fades over 0.5 s after it lands. */
const FLIGHT = 0.85;
const ARRIVALS = PACKETS.map((p) => p.launch + FLIGHT);

const KEY_T = 2.6;

function setup(root: HTMLDivElement) {
  const dots = new Array<SVGCircleElement>(DOTS.length);
  const halos = new Array<SVGCircleElement>(DOTS.length);
  const rings = new Array<SVGPathElement>(RINGS);
  for (const el of qa<SVGCircleElement>(root, "[data-dot]")) dots[Number(el.dataset.i)] = el;
  for (const el of qa<SVGCircleElement>(root, "[data-halo]")) halos[Number(el.dataset.i)] = el;
  // By ring index: the DOM runs outermost first (painter's order), so document order is the reverse of k.
  for (const el of qa<SVGPathElement>(root, "[data-ring]")) rings[Number(el.dataset.k)] = el;
  const sweeps = new Map<number, SVGPathElement>();
  for (const el of qa<SVGPathElement>(root, "[data-sweep]")) sweeps.set(Number(el.dataset.b), el);
  const trails = qa<SVGPathElement>(root, "[data-trail]");
  const packets = qa<SVGCircleElement>(root, "[data-packet]");
  const pulseOrigin = q<SVGEllipseElement>(root, "[data-pulse-origin]");
  const pulseHit = q<SVGEllipseElement>(root, "[data-pulse-hit]");
  const beam = q<SVGLineElement>(root, "[data-beam]");
  const count = q<HTMLSpanElement>(root, "[data-count]");
  const readout = q<HTMLSpanElement>(root, "[data-readout]");

  return (t: number) => {
    const sweeping = t < SWEEP_T;
    const rho = sweeping ? sweepRho(t) : -1;
    // Sweep line: 95 percent at the summit thinning toward the edge, out over the last 0.6 s.
    const sweepOp = sweeping ? (0.95 - (0.5 * rho) / SWEEP_R) * ease(t, 0, 0.15, EASE.quint) * (1 - ease(t, SWEEP_T - 0.6, 0.6, EASE.inExpo)) : 0;
    const active = sweeping ? bandOf(rho) : -99;
    for (const [b, el] of sweeps) {
      if (b === active && sweepOp > 0.01) {
        attr(el, "d", ringPath(Math.max(1, rho)));
        attr(el, "opacity", op(sweepOp));
      } else attr(el, "opacity", 0);
    }

    // Contours brighten as the sweep crosses them (Gaussian, 10 units wide).
    rings.forEach((el, k) => {
      const d = rho < 0 ? 99 : (rho - R[k]!) / 10;
      attr(el, "stroke-opacity", op(RING_OP[k]! + 0.5 * Math.exp(-d * d) * sweepOp));
    });

    // Points: 2-frame jump to 1.8x, spring home (zeta 0.5, 3 Hz); brightness decays with a 1 s time constant.
    let lit = 0;
    for (const d of DOTS) {
      if (t >= d.t0) lit++;
      const a = mod(t - d.t0, 6);
      const k = a < 2 * F ? 1 + 0.8 * (a / (2 * F)) : 1.8 - 0.8 * springAt(a - 2 * F, 0.5, 3);
      attr(dots[d.i], "r", DOT_R * k);
      attr(dots[d.i], "fill-opacity", op(0.3 + 0.7 * Math.exp(-a / 1)));
      const h = a < 0.7 ? a / 0.7 : 1;
      attr(halos[d.i], "r", DOT_R * (1 + 3.2 * easeAt(EASE.expo, h)));
      attr(halos[d.i], "stroke-opacity", op(0.55 * (1 - h) * (1 - h)));
    }

    // Packets: draw the arc behind the packet (as geometry, kit.ts), then let the trail fade.
    PACKETS.forEach((p, j) => {
      const u = ease(t, p.launch, FLIGHT, EASE.quint);
      const flying = t >= p.launch && t < p.launch + FLIGHT;
      const fade = 1 - ease(t, p.launch + FLIGHT, 0.5, EASE.quint);
      const trail = trails[j];
      const pk = packets[j];
      if (t < p.launch || fade <= 0) {
        attr(trail, "stroke-opacity", 0);
        attr(pk, "fill-opacity", 0);
        return;
      }
      attr(trail, "d", quadHead([p.dot.x, p.dot.y], p.c, SUMMIT, u));
      attr(trail, "stroke-opacity", op(0.55 * fade));
      const [px, py] = quad([p.dot.x, p.dot.y], p.c, SUMMIT, u);
      attr(pk, "cx", px);
      attr(pk, "cy", py);
      attr(pk, "fill-opacity", flying ? 1 : 0);
    });

    // Summit: one large pulse as the sweep leaves (1.2 s), one small pulse per packet landing (0.8 s).
    const po = clamp01(t / 1.2);
    attr(pulseOrigin, "rx", 4 * (1 + 1.6 * easeAt(EASE.expo, po)));
    attr(pulseOrigin, "ry", 4 * SQ * (1 + 1.6 * easeAt(EASE.expo, po)));
    attr(pulseOrigin, "stroke-opacity", op(0.6 * (1 - po)));
    let hit = -1;
    for (const a of ARRIVALS) if (t >= a && t - a < 0.8) hit = a;
    const ph = hit < 0 ? 1 : (t - hit) / 0.8;
    attr(pulseHit, "rx", 3 * (1 + 1.4 * easeAt(EASE.expo, ph)));
    attr(pulseHit, "ry", 3 * SQ * (1 + 1.4 * easeAt(EASE.expo, ph)));
    attr(pulseHit, "stroke-opacity", op(0.7 * (1 - ph)));
    attr(beam, "stroke-opacity", op(0.45 + 0.4 * (1 - Math.min(po, ph))));

    // The readout counts the points the sweep has reached; it fades out across the seam, so the reset never shows.
    text(count, String(Math.min(POINT_COUNT, lit)).padStart(3, "0"));
    style(readout, "opacity", op(Math.min(ease(t, 0, 0.3), 1 - ease(t, 5.5, 0.4, EASE.inExpo))));
  };
}

export default function TerrainCover(props: CoverProps) {
  return (
    <CoverFrame
      {...props}
      keyT={KEY_T}
      setup={setup}
      label="Cover A: a contour map of one peak with sample points on its slopes. A sweep ring runs out from the summit, each point lights as the ring reaches it, and six points send a packet up to the summit."
      overlay={
        <>
          <span className={s.caption}>Survey sweep</span>
          <span className={s.foot} data-readout>
            Points <span className={s.ink} data-count>000</span>/{POINT_COUNT}
          </span>
          <span className={s.footRight}>Sample data</span>
        </>
      }
    >
      {/* Faint latitude lines in the sky band, 6 percent. */}
      {[22, 38, 54].map((y) => (
        <line key={y} x1={0} x2={320} y1={y} y2={y} className="stroke-glow" strokeOpacity={0.06} strokeWidth={1} />
      ))}
      {BANDS.map((b) => (
        <g key={b}>
          <path data-sweep data-b={b} className="stroke-glow" fill="none" strokeWidth={1} opacity={0} />
          {DOTS.filter((d) => d.band === b).map((d) => (
            <g key={d.i}>
              <circle data-halo data-i={d.i} cx={d.x} cy={d.y} r={DOT_R} className="stroke-glow" fill="none" strokeWidth={1} strokeOpacity={0} />
              <circle data-dot data-i={d.i} cx={d.x} cy={d.y} r={DOT_R} className="fill-glow" fillOpacity={0.3} />
            </g>
          ))}
          {b >= 0 ? (
            <path data-ring data-k={b} d={RING_D[b]} className="fill-bg stroke-glow" strokeWidth={1} strokeOpacity={RING_OP[b]} />
          ) : null}
        </g>
      ))}
      {PACKETS.map((_, j) => (
        <path key={j} data-trail className="stroke-glow" fill="none" strokeWidth={1} strokeOpacity={0} />
      ))}
      {PACKETS.map((_, j) => (
        <circle key={j} data-packet r={1.6} cx={SUMMIT[0]} cy={SUMMIT[1]} className="fill-ink" fillOpacity={0} />
      ))}
      <line data-beam x1={SUMMIT[0]} x2={SUMMIT[0]} y1={SUMMIT[1]} y2={SUMMIT[1] - 24} className="stroke-glow" strokeWidth={1} strokeOpacity={0.5} />
      <ellipse data-pulse-origin cx={SUMMIT[0]} cy={SUMMIT[1]} rx={4} ry={2} className="stroke-glow" fill="none" strokeWidth={1} strokeOpacity={0} />
      <ellipse data-pulse-hit cx={SUMMIT[0]} cy={SUMMIT[1]} rx={3} ry={1.5} className="stroke-ink" fill="none" strokeWidth={1} strokeOpacity={0} />
      <circle cx={SUMMIT[0]} cy={SUMMIT[1]} r={2} className="fill-ink" />
    </CoverFrame>
  );
}
