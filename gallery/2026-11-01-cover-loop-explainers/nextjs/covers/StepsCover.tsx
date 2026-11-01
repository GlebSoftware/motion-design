"use client";

import { CoverFrame, type CoverProps } from "./CoverFrame";
import { attr, EASE, ease, envelope, F, lin, op, pct, poly, q, qa, style, subPath, text } from "./kit";
import s from "./covers.module.css";

/*
 * Cover B: gated publishing.
 * A page travels a five-station rail: Draft (its lines write in), Preview (a viewfinder closes on it), Review link
 * (a hashed link types out, a reviewer's tick lands, and the gate on the rail lifts), Publish (a clock hand sweeps:
 * a scheduled publish), Live (a lock shackle drops 4 units with a 2-frame squash and the page turns read-only).
 * Every station writes an audit entry under its label as the page leaves. Moves between stations: 0.45 s on quart.
 * Everything clears over 5.60 to 5.95 s.
 */

const RAIL_Y = 104;
/** Mechanism glyphs (viewfinder aside) sit on this line above the rail. */
const GLYPH_Y = 74;
const X = [40, 100, 160, 220, 280] as const;
const STATIONS = ["Draft", "Preview", "Review link", "Publish", "Live"] as const;
const GATE_X = 190;
const MOVE = 0.45;
/** Departure from station i (moves to i + 1). */
const DEPART = [0.95, 2.05, 3.45, 4.5] as const;
/** Arrival at station i. */
const ARRIVE = [0.25, DEPART[0] + MOVE, DEPART[1] + MOVE, DEPART[2] + MOVE, DEPART[3] + MOVE] as const;
const LOCK_DROP = 5.1;
const LOCK_HIT = LOCK_DROP + 5 * F;
const CLEAR = 5.6;
const CLEAR_D = 0.35;
const HASH = "#9f2c";
const LINE_W = [10, 7, 9] as const;
/** The reviewer's tick, chip-local, drawn on as geometry (kit.ts explains why not a dash). */
const TICK = poly([[15, 0.2], [17.4, 2.6], [22, -2.4]]);
const KEY_T = 5.4;

function tokenX(t: number) {
  let x: number = X[0];
  DEPART.forEach((d, i) => {
    x += (X[i + 1]! - X[i]!) * ease(t, d, MOVE, EASE.quart);
  });
  return x;
}

function setup(root: HTMLDivElement) {
  const token = q<SVGGElement>(root, "[data-token]");
  const tokenLock = q<SVGPathElement>(root, "[data-token-locked]");
  const tokenOpen = q<SVGPathElement>(root, "[data-token-open]");
  const lines = qa<SVGLineElement>(root, "[data-line]");
  const fill = q<SVGLineElement>(root, "[data-fill]");
  const stations = qa<SVGCircleElement>(root, "[data-station]");
  const labels = qa<HTMLSpanElement>(root, "[data-label]");
  const audits = qa<SVGGElement>(root, "[data-audit]").map((g) =>
    qa<SVGLineElement>(g, "line").map((ln) => ({ ln, w: Number(ln.dataset.w) })),
  );
  const brackets = q<SVGGElement>(root, "[data-brackets]");
  const corners = qa<SVGPathElement>(root, "[data-corner]");
  const chip = q<SVGGElement>(root, "[data-chip]");
  const hash = q<HTMLSpanElement>(root, "[data-hash]");
  const tick = q<SVGPathElement>(root, "[data-tick]");
  const gate = q<SVGGElement>(root, "[data-gate]");
  const clock = q<SVGGElement>(root, "[data-clock]");
  const hand = q<SVGLineElement>(root, "[data-hand]");
  const et = q<HTMLSpanElement>(root, "[data-et]");
  const lock = q<SVGGElement>(root, "[data-lock]");
  const shackle = q<SVGPathElement>(root, "[data-shackle]");
  const ring = q<SVGCircleElement>(root, "[data-live-ring]");
  const step = q<HTMLSpanElement>(root, "[data-step]");

  return (t: number) => {
    const clear = 1 - ease(t, CLEAR, CLEAR_D, EASE.inExpo);
    const x = tokenX(t);

    // The page: drops in 6 units and scales 0.85 to 1 over 0.30 s (quint).
    const appear = ease(t, 0.1, 0.3, EASE.quint);
    attr(token, "transform", `translate(${x.toFixed(2)} ${(RAIL_Y - 6 * (1 - appear)).toFixed(2)}) scale(${(0.85 + 0.15 * appear).toFixed(3)})`);
    attr(token, "opacity", op(appear * clear));
    lines.forEach((el, j) => {
      const u = ease(t, 0.3 + j * 0.09, 0.35, EASE.expo);
      attr(el, "x2", -5 + LINE_W[j]! * u);
    });
    const locked = t >= LOCK_HIT ? 1 : 0;
    attr(tokenOpen, "stroke-opacity", 0.85 * (1 - locked));
    attr(tokenLock, "stroke-opacity", locked);
    lines.forEach((el) => attr(el, "stroke-opacity", locked ? 0.4 : 0.8));

    // Rail progress follows the page; stations fill on arrival.
    attr(fill, "x2", x);
    attr(fill, "stroke-opacity", op(0.9 * appear * clear));
    let at = 0;
    stations.forEach((el, i) => {
      const u = ease(t, ARRIVE[i]!, 0.2, EASE.quint);
      if (t >= ARRIVE[i]!) at = i;
      attr(el, "fill-opacity", op(u * clear));
    });
    labels.forEach((el, i) => {
      const here = t >= ARRIVE[i]! - 0.05 && (i === 4 ? t < CLEAR : t < DEPART[i]! + 0.1);
      style(el, "opacity", here ? 1 : 0.55);
    });
    text(step, `Step 0${at + 1}/05`);
    // The readout resets with the page, so it fades with it and the 05 to 01 change never shows.
    style(step, "opacity", op(appear * clear));

    // Audit entries: three strokes per station, written as the page leaves it (50 ms apart, 0.3 s expo).
    audits.forEach((g, i) => {
      const t0 = i < 4 ? DEPART[i]! : LOCK_HIT;
      g.forEach(({ ln, w }, j) => {
        const u = ease(t, t0 + j * 0.05, 0.3, EASE.expo);
        attr(ln, "x2", X[i]! - 7 + w * u);
        attr(ln, "stroke-opacity", op(0.7 * Math.min(1, u * 4) * clear));
      });
    });

    // Preview: the viewfinder closes from 7 units out to the page's edge (0.3 s expo).
    const bOff = 7 * (1 - ease(t, ARRIVE[1], 0.3, EASE.expo));
    attr(brackets, "opacity", op(envelope(t, ARRIVE[1], 0.15, DEPART[1] - 0.12, 0.15)));
    corners.forEach((c, i) => {
      const sx = i % 2 === 0 ? -1 : 1;
      const sy = i < 2 ? -1 : 1;
      attr(c, "transform", `translate(${(sx * bOff).toFixed(2)} ${(sy * bOff).toFixed(2)})`);
    });

    // Review link: chip pops in, the hash types two frames per character, the reviewer's tick draws, the gate lifts.
    const chipIn = ease(t, ARRIVE[2], 0.25, EASE.quint);
    attr(chip, "opacity", op(envelope(t, ARRIVE[2], 0.25, 3.4, 0.2)));
    attr(chip, "transform", `translate(${X[2]} ${GLYPH_Y}) scale(${(0.9 + 0.1 * chipIn).toFixed(3)})`);
    const typed = Math.max(0, Math.min(HASH.length, Math.floor((t - (ARRIVE[2] + 0.12)) / (2 * F)) + 1));
    text(hash, t < ARRIVE[2] + 0.12 ? "" : HASH.slice(0, typed));
    style(hash, "opacity", op(envelope(t, ARRIVE[2], 0.25, 3.4, 0.2)));
    attr(tick, "d", subPath(TICK, 0, TICK.len * ease(t, 3.0, 0.2, EASE.expo)));
    const lift = ease(t, 3.15, 0.25, EASE.quart) * (1 - ease(t, CLEAR, CLEAR_D, EASE.quint));
    attr(gate, "transform", `translate(0 ${(-14 * lift).toFixed(2)})`);
    attr(gate, "opacity", op(1 - 0.8 * lift));

    // Publish: a scheduled publish; the hand sweeps 270 degrees (linear: rotation).
    attr(clock, "opacity", op(envelope(t, ARRIVE[3], 0.2, 4.45, 0.15)));
    attr(hand, "transform", `rotate(${(270 * lin(t, 4.0, 0.45)).toFixed(1)})`);
    style(et, "opacity", op(envelope(t, ARRIVE[3], 0.2, 4.45, 0.15)));

    // Live: lock in with the shackle raised 4 units, drop over 5 frames (inExpo), 2-frame squash, release.
    attr(lock, "opacity", op(envelope(t, ARRIVE[4], 0.12, CLEAR, CLEAR_D)));
    const drop = ease(t, LOCK_DROP, 5 * F, EASE.inExpo);
    attr(shackle, "transform", `translate(0 ${(-4 * (1 - drop)).toFixed(2)})`);
    let sx = 1;
    let sy = 1;
    if (t >= LOCK_HIT && t < LOCK_HIT + 2 * F) {
      sx = 1.08;
      sy = 0.86;
    } else if (t >= LOCK_HIT + 2 * F && t < LOCK_HIT + 5 * F) {
      const u = (t - LOCK_HIT - 2 * F) / (3 * F);
      sx = 1.08 - 0.08 * u;
      sy = 0.86 + 0.14 * u;
    }
    attr(lock, "transform", `translate(${X[4]} ${GLYPH_Y + 7}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(0 -7)`);
    const rp = lin(t, LOCK_HIT, 0.6);
    attr(ring, "r", 4 + 8 * ease(t, LOCK_HIT, 0.6, EASE.expo));
    attr(ring, "stroke-opacity", t < LOCK_HIT ? 0 : op(0.7 * (1 - rp) * (1 - rp)));
  };
}

export default function StepsCover(props: CoverProps) {
  return (
    <CoverFrame
      {...props}
      keyT={KEY_T}
      setup={setup}
      label="Cover B: a page moves along five stations: Draft, Preview, Review link, Publish and Live. A reviewer approves at the review link before a gate lifts, the page publishes on a schedule, and a lock closes it at Live. Each station writes an audit entry."
      overlay={
        <>
          <span className={s.caption}>Gated publishing</span>
          <span className={s.corner} data-step>
            Step 01/05
          </span>
          {STATIONS.map((name, i) => (
            <span key={name} data-label className={`${s.at} ${s.ink} ${name.includes(" ") ? s.fold : ""}`} style={{ ...pct(X[i]!, RAIL_Y + 22), opacity: 0.55 }}>
              {name}
            </span>
          ))}
          <span data-hash className={`${s.atLeft} ${s.ink}`} style={{ ...pct(X[2] - 9, GLYPH_Y + 0.5), opacity: 0 }} />
          <span data-et className={s.atLeft} style={{ ...pct(X[3] + 11, GLYPH_Y + 0.5), opacity: 0 }}>
            ET
          </span>
        </>
      }
    >
      {/* Rail and stations */}
      <line x1={X[0]} x2={X[4]} y1={RAIL_Y} y2={RAIL_Y} className="stroke-line" strokeWidth={1} />
      <line data-fill x1={X[0]} x2={X[0]} y1={RAIL_Y} y2={RAIL_Y} className="stroke-glow" strokeWidth={1} strokeOpacity={0} />
      {X.map((x) => (
        <g key={x}>
          <circle cx={x} cy={RAIL_Y} r={3.2} className="fill-bg stroke-muted" strokeWidth={1} strokeOpacity={0.6} />
          <circle data-station cx={x} cy={RAIL_Y} r={3.2} className="fill-glow" fillOpacity={0} />
          <g data-audit>
            {[14, 10, 12].map((w, j) => (
              <line key={j} data-w={w} x1={x - 7} x2={x - 7} y1={RAIL_Y + 36 + j * 3.5} y2={RAIL_Y + 36 + j * 3.5} className="stroke-muted" strokeWidth={1} strokeOpacity={0} />
            ))}
          </g>
        </g>
      ))}
      {/* Gate between Review link and Publish: lifts only after the reviewer's tick. */}
      <g data-gate>
        <line x1={GATE_X} x2={GATE_X} y1={RAIL_Y - 8} y2={RAIL_Y + 8} className="stroke-ink" strokeWidth={1} strokeOpacity={0.75} />
        <line x1={GATE_X - 3} x2={GATE_X + 3} y1={RAIL_Y - 8} y2={RAIL_Y - 8} className="stroke-ink" strokeWidth={1} strokeOpacity={0.75} />
      </g>
      <circle data-live-ring cx={X[4]} cy={RAIL_Y} r={4} className="stroke-glow" fill="none" strokeWidth={1} strokeOpacity={0} />

      {/* Preview viewfinder */}
      <g data-brackets opacity={0} transform={`translate(${X[1]} ${RAIL_Y})`}>
        {["M-12 -10 V-14 H-8", "M8 -14 H12 V-10", "M-12 10 V14 H-8", "M8 14 H12 V10"].map((d) => (
          <path key={d} data-corner d={d} className="stroke-ink" fill="none" strokeWidth={1} />
        ))}
      </g>

      {/* Review link chip: link glyph, typed hash (overlay), the reviewer's tick */}
      <g data-chip opacity={0} transform={`translate(${X[2]} ${GLYPH_Y})`}>
        <rect x={-27} y={-7.5} width={54} height={15} rx={3} className="fill-surface stroke-line" strokeWidth={1} />
        <g className="stroke-muted" fill="none" strokeWidth={1}>
          <rect x={-23} y={-2.4} width={6} height={4} rx={2} />
          <rect x={-19.5} y={-1.6} width={6} height={4} rx={2} />
        </g>
        <path data-tick className="stroke-accent" fill="none" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
        <line x1={0} x2={0} y1={7.5} y2={RAIL_Y - GLYPH_Y - 11} className="stroke-line" strokeWidth={1} />
      </g>

      {/* Publish: schedule clock */}
      <g data-clock opacity={0} transform={`translate(${X[3]} ${GLYPH_Y})`}>
        <circle r={7} className="fill-surface stroke-line" strokeWidth={1} />
        {[0, 90, 180, 270].map((a) => (
          <line key={a} x1={0} x2={0} y1={-7} y2={-5.6} transform={`rotate(${a})`} className="stroke-muted" strokeWidth={1} />
        ))}
        <line data-hand x1={0} x2={0} y1={0.8} y2={-5} className="stroke-ink" strokeWidth={1} strokeLinecap="round" />
        <line x1={0} x2={0} y1={7} y2={RAIL_Y - GLYPH_Y - 11} className="stroke-line" strokeWidth={1} />
      </g>

      {/* Live: lock (origin at the body's base, 7 units under its center) */}
      <g data-lock opacity={0} transform={`translate(${X[4]} ${GLYPH_Y + 7}) translate(0 -7)`}>
        <path data-shackle d="M-3.6 -2 V-5 A3.6 3.6 0 0 1 3.6 -5 V-2" className="stroke-ink" fill="none" strokeWidth={1.2} />
        <rect x={-6} y={-2} width={12} height={9} rx={1.6} className="fill-glow" />
        <circle cx={0} cy={2.2} r={1} className="fill-bg" />
      </g>

      {/* The page */}
      <g data-token opacity={0} transform={`translate(${X[0]} ${RAIL_Y})`}>
        <path d="M-8 -10 H4 L8 -6 V10 H-8 Z" className="fill-bg" />
        <path data-token-open d="M-8 -10 H4 L8 -6 V10 H-8 Z M4 -10 V-6 H8" className="stroke-ink" fill="none" strokeWidth={1} strokeOpacity={0.85} />
        <path data-token-locked d="M-8 -10 H4 L8 -6 V10 H-8 Z M4 -10 V-6 H8" className="stroke-glow" fill="none" strokeWidth={1} strokeOpacity={0} />
        {[-3, 1, 5].map((y) => (
          <line key={y} data-line x1={-5} x2={-5} y1={y} y2={y} className="stroke-ink" strokeWidth={1} strokeOpacity={0.8} />
        ))}
      </g>
    </CoverFrame>
  );
}
