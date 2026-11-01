"use client";

import { seeded } from "./motion";
import { CoverFrame, type CoverProps } from "./CoverFrame";
import { attr, EASE, ease, F, lerp, op, qa, q } from "./kit";
import s from "./covers.module.css";

/*
 * Cover C: record fan.
 * Seven folders stand in a file stack, each tab carrying its number. They fan open in sequence (back folder first,
 * 100 ms apart, 0.75 s quint) into a symmetric fan of +/- 36 degrees around a pivot under the frame: the back pair
 * takes the outer slots and the front folder the center, so the fan blooms outside in. Tabs sit at their folder's
 * fan slot (left folders tab left), so every tab shows in both poses. A record sheet rises out of the fan (0.6 s expo)
 * and its grid fills one cell per frame. When the record is in, one predicted cell (the chip at the row's left) flips
 * to match it. The sheet sinks back and the folders close front first.
 */

/** Tabs carry numbers only: names on tabs would be data. */
const TABS = ["01", "02", "03", "04", "05", "06", "07"] as const;
const N = TABS.length;
const PIVOT: [number, number] = [160, 262];
const FAN_DEG = 12;
const BASE_FAN = 198;
const baseClosed = (i: number) => 178 - (N - 1 - i) * 4.5;
/** Fan slot, left to right, for each folder in back-to-front order. */
const SLOT = [0, 6, 1, 5, 2, 4, 3] as const;
const tabX = (i: number) => -60 + SLOT[i]! * 16;

const OPEN_AT = (i: number) => 0.25 + i * 0.1;
const OPEN_D = 0.75;
const CLOSE_AT = (i: number) => 4.3 + (N - 1 - i) * 0.1;
const CLOSE_D = 0.45;

const SHEET_X = 118;
const SHEET_HIDDEN = 124;
const SHEET_UP = 40;
const ROWS = 5;
const COLS = 8;
const CELL_W = 6;
const CELL_H = 4.6;
const CELL_AT = 2.05;
const FLIP_ROW = 2;
const FLIP_AT = 3.2;
const KEY_T = 3.5;

/** Seeded sample record: 1 is a filled cell, 0 an outlined one. */
const CELLS = (() => {
  const r = seeded(0xc0ffee7);
  return Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => (r() < 0.62 ? 1 : 0)));
})();

function folderTransform(i: number, t: number) {
  const f = ease(t, OPEN_AT(i), OPEN_D, EASE.quint) * (1 - ease(t, CLOSE_AT(i), CLOSE_D, EASE.quart));
  const a = (SLOT[i]! - 3) * FAN_DEG * f;
  const y = lerp(baseClosed(i), BASE_FAN, f);
  return `rotate(${a.toFixed(2)} ${PIVOT[0]} ${PIVOT[1]}) translate(160 ${y.toFixed(2)})`;
}

function setup(root: HTMLDivElement) {
  const folders = qa<SVGGElement>(root, "[data-folder]");
  const sheet = q<SVGGElement>(root, "[data-sheet]");
  const cells = qa<SVGRectElement>(root, "[data-cell]");
  const flipA = q<SVGGElement>(root, "[data-flip]");
  const guessHollow = q<SVGRectElement>(root, "[data-guess-hollow]");
  const guessFilled = q<SVGRectElement>(root, "[data-guess-filled]");

  return (t: number) => {
    folders.forEach((g, i) => attr(g, "transform", folderTransform(i, t)));

    const up = ease(t, 1.55, 0.6, EASE.expo) * (1 - ease(t, 3.95, 0.4, EASE.quart));
    attr(sheet, "transform", `translate(${SHEET_X} ${lerp(SHEET_HIDDEN, SHEET_UP, up).toFixed(2)})`);
    // Home position is tucked behind the fanned folders only; with the stack closed it would show under the pile.
    attr(sheet, "opacity", up > 0.001 ? 1 : 0);

    // One cell per frame, each popping 0 to 1 over 3 frames (expo); cleared once the sheet is home.
    const live = t < 4.4;
    cells.forEach((el, n) => {
      const u = live ? ease(t, CELL_AT + n * F, 3 * F, EASE.expo) : 0;
      attr(el, "opacity", op(u));
      const cx = Number(el.dataset.cx);
      const cy = Number(el.dataset.cy);
      attr(el, "transform", `translate(${cx} ${cy}) scale(${u.toFixed(3)}) translate(${-cx} ${-cy})`);
    });

    // The prediction flips: scaleX 1 to 0 in 0.12 s (inExpo), swap, 0 to 1 in 0.12 s (expo).
    const closing = ease(t, FLIP_AT, 0.12, EASE.inExpo);
    const opening = ease(t, FLIP_AT + 0.12, 0.12, EASE.expo);
    const flipped = live && t >= FLIP_AT + 0.12;
    const sx = !live ? 1 : t < FLIP_AT + 0.12 ? 1 - closing : opening;
    attr(flipA, "transform", `translate(9.5 0) scale(${Math.max(0.001, sx).toFixed(3)} 1) translate(-9.5 0)`);
    attr(guessHollow, "opacity", flipped ? 0 : 1);
    attr(guessFilled, "opacity", flipped ? 1 : 0);
  };
}

const rowY = (r: number) => 15 + r * 7.2;
const colX = (c: number) => 17 + c * (CELL_W + 1.8);

export default function FoldersCover(props: CoverProps) {
  return (
    <CoverFrame
      {...props}
      keyT={KEY_T}
      setup={setup}
      label="Cover C: seven numbered folders fan open in sequence. A record sheet rises from the fan and fills cell by cell, and one predicted cell flips to match the record."
      overlay={
        <>
          <span className={s.caption}>Record fan</span>
          <span className={s.corner}>7 folders</span>
        </>
      }
    >
      {/* The record sheet sits behind the folders, so it reads as pulled up out of the fan. */}
      <g data-sheet opacity={0} transform={`translate(${SHEET_X} ${SHEET_HIDDEN})`}>
        <rect width={84} height={74} rx={2} className="fill-ink" fillOpacity={0.94} />
        <text x={6} y={9.5} className="fill-bg font-mono" fontSize={5.4} letterSpacing={0.5}>
          RECORD
        </text>
        {Array.from({ length: ROWS }, (_, r) => (
          <g key={r}>
            {r === FLIP_ROW ? (
              <g data-flip>
                <rect data-guess-hollow x={6} y={rowY(r)} width={7} height={CELL_H} rx={0.8} fill="none" className="stroke-bg" strokeWidth={1} strokeOpacity={0.55} />
                <rect data-guess-filled x={6} y={rowY(r)} width={7} height={CELL_H} rx={0.8} className="fill-glow" opacity={0} />
              </g>
            ) : (
              <rect x={6} y={rowY(r)} width={7} height={CELL_H} rx={0.8} className={CELLS[r]![0] ? "fill-bg" : "stroke-bg"} fill={CELLS[r]![0] ? undefined : "none"} fillOpacity={0.55} strokeWidth={1} strokeOpacity={0.55} />
            )}
            {CELLS[r]!.map((v, c) => {
              const x = colX(c);
              const y = rowY(r);
              return (
                <rect
                  key={c}
                  data-cell
                  data-cx={x + CELL_W / 2}
                  data-cy={y + CELL_H / 2}
                  x={x}
                  y={y}
                  width={CELL_W}
                  height={CELL_H}
                  rx={0.8}
                  className={v ? "fill-bg" : "stroke-bg"}
                  fill={v ? undefined : "none"}
                  strokeWidth={1}
                  strokeOpacity={0.6}
                  opacity={0}
                />
              );
            })}
          </g>
        ))}
        <line x1={6} x2={58} y1={55} y2={55} className="stroke-bg" strokeOpacity={0.35} strokeWidth={1} />
        <line x1={6} x2={44} y1={60} y2={60} className="stroke-bg" strokeOpacity={0.35} strokeWidth={1} />
      </g>

      {TABS.map((st, i) => {
        const tx = tabX(i);
        return (
          <g key={i} data-folder transform={`translate(160 ${baseClosed(i)})`}>
            <path
              d={`M-66 0 V-84 H${tx} L${tx + 4} -92 H${tx + 26} L${tx + 30} -84 H66 V0 Z`}
              className="fill-surface stroke-glow"
              strokeWidth={1}
              strokeOpacity={0.5}
              strokeLinejoin="round"
            />
            <text x={tx + 15} y={-86} textAnchor="middle" className="fill-ink font-mono" fillOpacity={0.8} fontSize={5.6} letterSpacing={0.4}>
              {st}
            </text>
            <line x1={-60} x2={60} y1={-80} y2={-80} className="stroke-ink" strokeOpacity={0.22} strokeWidth={1} />
            <rect x={-66} y={-74} width={132} height={74} className="fill-surface stroke-glow" strokeWidth={1} strokeOpacity={0.4} />
            <line x1={-54} x2={-24} y1={-62} y2={-62} className="stroke-muted" strokeOpacity={0.35} strokeWidth={1} />
          </g>
        );
      })}
    </CoverFrame>
  );
}
