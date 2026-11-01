"use client";

import { CoverFrame, type CoverProps } from "./CoverFrame";
import { attr, EASE, ease, op, pct, poly, q, qa, springAt, subPath } from "./kit";
import s from "./covers.module.css";

/*
 * Cover E: citation gate.
 * Citation rows rise from the bottom into a queue, then up to a gate line. The gate scans each row's ledger dot
 * (0.3 s sweep). A row with a ledger entry opens the gate, passes through with a tick, and joins the accepted rows
 * above, which step up one slot per acceptance. The third row has no entry: it stops against the gate, recoils on a
 * spring (zeta 0.45, 5 Hz), shows NO LEDGER ENTRY, and slides out. Four rows per 6 s loop, 1.5 s apart. Each row
 * exists three times (last loop, this loop, next loop), so the accepted stack and the queue carry across the seam
 * with no reset.
 */

const GATE_Y = 92;
const CHECK_Y = 108;
const QUEUE_Y = 127;
const ENTER_Y = 216;
const SLOT0 = 74;
const PITCH = 16;
const ROW_W = 184;
const ROW_X = 176;
const GATE_X0 = 14;
const GATE_X1 = 306;
const START = (j: number) => 1.5 * j;
const PASS = 0.7;
/** Row-local tick, drawn on as geometry (kit.ts explains why not a dash). */
const TICK = poly([[77, 0.2], [79.6, 2.8], [84.4, -2.6]]);

/** Sample rows: source labels are placeholders; pass your own sources in. */
const ROWS = [
  { entry: true, src: "Archive", w: 62 },
  { entry: true, src: "Registry", w: 46 },
  { entry: false, src: "", w: 54 },
  { entry: true, src: "Index", w: 40 },
] as const;

/** Acceptance times of every row instance visible in this loop (last loop's and this loop's). */
const ACCEPTS = [-1, 0, 1].flatMap((L) => ROWS.flatMap((r, j) => (r.entry ? [START(j) + PASS + 6 * L] : [])));
const KEY_T = 3.95;

interface Inst {
  j: number;
  L: number;
}
const INSTANCES: Inst[] = [-1, 0, 1].flatMap((L) => ROWS.map((_, j) => ({ j, L })));

function rowState(t: number, { j, L }: Inst) {
  const row = ROWS[j]!;
  const s0 = START(j) + 6 * L;
  const s = t - s0;
  let y = ENTER_Y;
  let x = 0;
  let alpha = 0;
  if (s < -1) return { x, y, alpha, s };
  // Enter to the queue slot: 0.55 s quint; up to the gate: 0.4 s quart.
  y = ENTER_Y + (QUEUE_Y - ENTER_Y) * ease(s, -1, 0.55, EASE.quint);
  y += (CHECK_Y - QUEUE_Y) * ease(s, 0, 0.4, EASE.quart);
  alpha = ease(s, -1, 0.35, EASE.quint);
  if (row.entry) {
    y += (SLOT0 - CHECK_Y) * ease(s, PASS, 0.45, EASE.quart);
    // Every later acceptance pushes the stack up one slot (0.45 s quart).
    let p = 0;
    for (const a of ACCEPTS) if (a > s0 + PASS + 1e-6) p += ease(t, a, 0.45, EASE.quart);
    y -= PITCH * p;
    alpha *= p > 2 ? Math.max(0, 1 - (p - 2)) : 1;
  } else {
    // Stops at the gate: rises 6 units in 0.1 s, then a spring recoil settles 4 units back.
    if (s >= PASS) {
      const hit = ease(s, PASS, 0.1, EASE.quart);
      y = CHECK_Y - 6 * hit;
      if (s >= PASS + 0.1) y = CHECK_Y - 6 + 4 * springAt(s - PASS - 0.1, 0.45, 5);
    }
    x = -48 * ease(s, 1.3, 0.35, EASE.inExpo);
    alpha *= 1 - ease(s, 1.3, 0.35, EASE.inExpo);
  }
  return { x, y, alpha, s };
}

function setup(root: HTMLDivElement) {
  const rows = qa<SVGGElement>(root, "[data-row]").map((g) => ({
    g,
    inst: { j: Number(g.dataset.j), L: Number(g.dataset.l) },
    tick: q<SVGPathElement>(g, "[data-tick]"),
    halo: q<SVGCircleElement>(g, "[data-halo]"),
    tag: q<SVGTextElement>(g, "[data-tag]"),
  }));
  const gateL = q<SVGLineElement>(root, "[data-gate-l]");
  const gateR = q<SVGLineElement>(root, "[data-gate-r]");
  const flash = q<SVGLineElement>(root, "[data-gate-flash]");
  const scan = q<SVGLineElement>(root, "[data-scan]");

  return (t: number) => {
    let gap = 0;
    let scanX = -1;
    let flashOp = 0;
    for (const r of rows) {
      const st = rowState(t, r.inst);
      const row = ROWS[r.inst.j]!;
      attr(r.g, "transform", `translate(${(ROW_X + st.x).toFixed(2)} ${st.y.toFixed(2)})`);
      attr(r.g, "opacity", op(st.alpha));
      const sl = st.s;
      // Gate check: a 24-unit scan light runs the row's width in 0.3 s (quart); the ledger dot answers.
      if (sl >= 0.4 && sl < 0.7) scanX = ROW_X - ROW_W / 2 + (ROW_W - 24) * ease(sl, 0.4, 0.3, EASE.quart);
      const hp = sl >= 0.45 && sl < 0.95 ? (sl - 0.45) / 0.5 : 1;
      attr(r.halo, "r", 2.2 * (1 + 2 * ease(sl, 0.45, 0.5, EASE.expo)));
      attr(r.halo, "stroke-opacity", op(0.7 * (1 - hp) * (1 - hp)));
      if (row.entry) {
        // Gate opens 0.62 to 0.80 (expo) and closes 1.05 to 1.30 (quart).
        gap = Math.max(gap, (ROW_W / 2 + 4) * ease(sl, 0.62, 0.18, EASE.expo) * (1 - ease(sl, 1.05, 0.25, EASE.quart)));
        attr(r.tick, "d", subPath(TICK, 0, TICK.len * ease(sl, 0.95, 0.2, EASE.expo)));
      } else {
        if (sl >= 0.8 && sl < 1.3) flashOp = Math.max(flashOp, Math.exp(-(sl - 0.8) / 0.15));
        attr(r.tag, "opacity", op(ease(sl, 0.82, 0.15, EASE.quint)));
      }
    }
    attr(gateL, "x2", ROW_X - gap);
    attr(gateR, "x1", ROW_X + gap);
    attr(flash, "stroke-opacity", op(flashOp));
    attr(scan, "x1", scanX < 0 ? 0 : scanX);
    attr(scan, "x2", scanX < 0 ? 0 : scanX + 24);
    attr(scan, "stroke-opacity", scanX < 0 ? 0 : 1);
  };
}

export default function LedgerCover(props: CoverProps) {
  return (
    <CoverFrame
      {...props}
      keyT={KEY_T}
      setup={setup}
      label="Cover E: citation rows rise to a gate. The gate checks each row against a ledger; rows with a ledger entry pass with a tick, and a row without one stops at the gate."
      overlay={
        <>
          <span className={s.caption}>Citation gate</span>
          <span className={s.atLeft} style={pct(GATE_X0, GATE_Y - 8)}>
            Ledger check
          </span>
        </>
      }
    >
      {/* Gate: two halves that part for a row with a ledger entry */}
      <line x1={GATE_X0} x2={GATE_X0} y1={GATE_Y - 4} y2={GATE_Y + 4} className="stroke-ink" strokeOpacity={0.6} strokeWidth={1} />
      <line x1={GATE_X1} x2={GATE_X1} y1={GATE_Y - 4} y2={GATE_Y + 4} className="stroke-ink" strokeOpacity={0.6} strokeWidth={1} />
      {INSTANCES.map(({ j, L }) => {
        const row = ROWS[j]!;
        const half = ROW_W / 2;
        return (
          <g key={`${L}:${j}`} data-row data-j={j} data-l={L} opacity={0} transform={`translate(${ROW_X} ${ENTER_Y})`}>
            <rect x={-half} y={-6} width={ROW_W} height={12} rx={2} className="fill-surface stroke-line" strokeWidth={1} />
            <circle data-halo cx={-half + 9} cy={0} r={2.2} fill="none" className="stroke-glow" strokeWidth={1} strokeOpacity={0} />
            {row.entry ? (
              <circle cx={-half + 9} cy={0} r={2.2} className="fill-glow" />
            ) : (
              <circle cx={-half + 9} cy={0} r={2.2} fill="none" className="stroke-muted" strokeWidth={1} />
            )}
            <rect x={-half + 17} y={-1.1} width={row.w} height={2.2} rx={1.1} className="fill-ink" fillOpacity={0.72} />
            <text x={-2} y={2} className="fill-muted font-mono" fontSize={5.6} letterSpacing={0.3}>
              {row.src}
            </text>
            {row.entry ? (
              <path data-tick className="stroke-accent" fill="none" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <text data-tag x={half - 6} y={2} textAnchor="end" className="fill-ink font-mono" fontSize={5.6} letterSpacing={0.3} opacity={0}>
                NO LEDGER ENTRY
              </text>
            )}
          </g>
        );
      })}
      <line data-gate-l x1={GATE_X0} x2={ROW_X} y1={GATE_Y} y2={GATE_Y} className="stroke-ink" strokeOpacity={0.6} strokeWidth={1} />
      <line data-gate-r x1={ROW_X} x2={GATE_X1} y1={GATE_Y} y2={GATE_Y} className="stroke-ink" strokeOpacity={0.6} strokeWidth={1} />
      <line data-gate-flash x1={GATE_X0} x2={GATE_X1} y1={GATE_Y} y2={GATE_Y} className="stroke-ink" strokeWidth={1.4} strokeOpacity={0} />
      <line data-scan x1={0} x2={0} y1={GATE_Y} y2={GATE_Y} className="stroke-glow" strokeWidth={1.6} strokeOpacity={0} strokeLinecap="round" />
    </CoverFrame>
  );
}
