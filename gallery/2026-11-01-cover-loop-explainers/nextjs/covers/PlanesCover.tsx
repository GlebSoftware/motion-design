"use client";

import { CoverFrame, type CoverProps } from "./CoverFrame";
import { attr, EASE, ease, F, lerp, op, pct, q, qa, springAt, style } from "./kit";
import s from "./covers.module.css";

/*
 * Cover D: medallion architecture.
 * Four isometric planes, Bronze, Silver, Gold, Ops, stacked 36 units apart (rhombus
 * half-width 88, half-height 30). A sample record drops onto each plane in turn
 * (0.5 s quart per drop, 0.5 s dwell) and changes form on the way: raw ragged fields
 * on Bronze, aligned typed fields on Silver, a keyed and modeled pair on Gold, a dashboard
 * tile whose bars rise on Ops. Each landing ripples across its plane and lights its label.
 * Occlusion: the record has one copy per slot between planes and only the copy for its
 * current slot shows, so a plane above it covers it the way a solid layer would.
 */

const CX = 138;
const PLANE_Y = [57, 93, 129, 165] as const;
const NAMES = ["Bronze", "Silver", "Gold", "Ops"] as const;
const WX = 88;
const WY = 30;
/** Plane-local square 0..100 to screen: u axis runs to the right vertex, v axis to the left vertex. */
const iso = (cy: number) => `matrix(${WX / 100} ${WY / 100} ${-WX / 100} ${WY / 100} ${CX} ${cy - WY})`;

/** Level: -0.6 hovering above Bronze (clear of the caption), 0 on Bronze, 3 on Ops. Drops start at these times. */
const DROPS = [0.35, 1.35, 2.35, 3.35] as const;
const DROP_D = 0.5;
const LANDED = DROPS.map((d) => d + DROP_D);
const EXIT = 5.2;
const KEY_T = 4.8;

function level(t: number) {
  let L = -0.6 + 0.6 * ease(t, DROPS[0], DROP_D, EASE.quart);
  for (let k = 1; k < 4; k++) L += ease(t, DROPS[k]!, DROP_D, EASE.quart);
  return L + 0.3 * ease(t, EXIT, 0.5, EASE.inExpo);
}

/** Field lines on the record, plane-local. Four forms: raw, clean, keyed, tile. */
const FORMS = [
  { x: [47, 52, 45, 53], w: [18, 11, 25, 8], o: [1, 1, 1, 0.75] },
  { x: [47, 47, 47, 47], w: [24, 24, 24, 24], o: [1, 1, 1, 1] },
  { x: [52, 52, 52, 52], w: [24, 15, 0, 0], o: [1, 1, 0, 0] },
  { x: [52, 52, 52, 52], w: [24, 15, 0, 0], o: [0.3, 0.3, 0, 0] },
] as const;
const LINE_V = [50, 57, 64, 71] as const;
const BAR_U = [50, 57, 64, 71] as const;
const BAR_H = [10, 17, 12, 21] as const;
const BAR_BASE = 79;

function setup(root: HTMLDivElement) {
  // Index slots by the plane they sit on (DOM order runs Ops first, for painter's order).
  const slots = qa<SVGGElement>(root, "[data-slot]").sort((a, b) => Number(a.dataset.k) - Number(b.dataset.k));
  const slotLines = slots.map((g) => qa<SVGLineElement>(g, "[data-field]"));
  const slotKeys = slots.map((g) => q<SVGRectElement>(g, "[data-key]"));
  const slotBars = slots.map((g) => qa<SVGLineElement>(g, "[data-bar]"));
  const byK = <T extends Element>(sel: string) => qa<T>(root, sel).reverse();
  const planes = byK<SVGRectElement>("[data-plane]");
  const ripples = byK<SVGRectElement>("[data-ripple]");
  const labels = qa<HTMLSpanElement>(root, "[data-plane-label]");
  const leaders = byK<SVGLineElement>("[data-leader]");

  return (t: number) => {
    const L = level(t);
    const slot = Math.max(0, Math.min(3, Math.ceil(L - 1e-4)));
    const y = L <= 0 ? PLANE_Y[0] + L * 36 : lerp(PLANE_Y[Math.floor(L)] ?? PLANE_Y[3], PLANE_Y[Math.min(3, Math.floor(L) + 1)] ?? PLANE_Y[3], L - Math.floor(L));
    const alpha = ease(t, 0.05, 0.3, EASE.quint) * (1 - ease(t, EXIT, 0.5, EASE.inExpo));

    // Form: morph f in 0..3, each step during its drop.
    const f = ease(t, DROPS[1], DROP_D, EASE.quart) + ease(t, DROPS[2], DROP_D, EASE.quart) + ease(t, DROPS[3], DROP_D, EASE.quart);
    const fi = Math.min(2, Math.floor(f));
    const fu = f - fi;
    const A = FORMS[fi]!;
    const B = FORMS[Math.min(3, fi + 1)]!;

    slots.forEach((g, k) => {
      attr(g, "transform", iso(y));
      attr(g, "opacity", k === slot ? op(alpha) : 0);
      if (k !== slot) return;
      slotLines[k]!.forEach((ln, j) => {
        const x = lerp(A.x[j]!, B.x[j]!, fu);
        const w = lerp(A.w[j]!, B.w[j]!, fu);
        attr(ln, "x1", x);
        attr(ln, "x2", x + Math.max(0.01, w));
        attr(ln, "stroke-opacity", op(lerp(A.o[j]!, B.o[j]!, fu)));
        attr(ln, "stroke-dasharray", j === 3 && f < 0.5 ? "2 2" : "none");
      });
      attr(slotKeys[k], "opacity", op(ease(t, DROPS[2] + 0.25, 0.3, EASE.quint)));
      // Ops: four bars rise, 60 ms apart, on a spring (zeta 0.55, 2.2 Hz: the site token SPRING.playful).
      slotBars[k]!.forEach((b, j) => {
        const st = LANDED[3]! + j * 0.06;
        const h = t < st ? 0 : BAR_H[j]! * springAt(t - st, 0.55, 2.2);
        attr(b, "y2", BAR_BASE - Math.max(0, h));
        attr(b, "stroke-opacity", t < st ? 0 : 1);
      });
    });

    // Landings: ripple scales 1 to 2.6 over 0.7 s (expo); plane edge flares and decays (1 s time constant).
    // Everything the record lit fades with the record (0.5 s quint from EXIT): no hard cuts at the seam.
    const fadeAll = 1 - ease(t, EXIT, 0.5, EASE.quint);
    planes.forEach((pl, k) => {
      const land = LANDED[k]!;
      const age = t - land;
      const flare = age >= 0 ? Math.exp(-age / 1) * fadeAll : 0;
      const visited = age >= 0 ? fadeAll : 0;
      attr(pl, "stroke-opacity", op(0.32 + 0.6 * flare));
      const rp = age >= 0 ? Math.min(1, age / 0.7) : 1;
      const sc = 1 + 1.6 * ease(t, land, 0.7, EASE.expo);
      attr(ripples[k], "transform", `translate(62 62) scale(${sc.toFixed(3)}) translate(-62 -62)`);
      attr(ripples[k], "stroke-opacity", op(0.8 * (1 - rp) * (1 - rp)));
      style(labels[k], "opacity", op(0.5 + 0.5 * Math.max(visited * 0.7, flare)));
      attr(leaders[k], "stroke-opacity", op(0.3 + 0.6 * Math.max(visited * 0.5, flare)));
    });
  };
}

function Record() {
  return (
    <>
      {/* Thickness: the same face 2.6 units lower, in line color */}
      <rect x={42} y={42} width={40} height={40} rx={2} className="fill-line" transform="translate(-3.2 3.2)" opacity={0.9} />
      <rect x={42} y={42} width={40} height={40} rx={2} className="fill-surface stroke-ink" strokeWidth={1} strokeOpacity={0.9} />
      {LINE_V.map((v, j) => (
        <line key={j} data-field x1={FORMS[0].x[j]} x2={FORMS[0].x[j]! + FORMS[0].w[j]!} y1={v} y2={v} className="stroke-ink" strokeWidth={1} />
      ))}
      <rect data-key x={46} y={48} width={4} height={4} className="fill-glow" opacity={0} />
      {BAR_U.map((u, j) => (
        <line key={j} data-bar x1={u} x2={u} y1={BAR_BASE} y2={BAR_BASE} className="stroke-glow" strokeWidth={1} strokeOpacity={0} />
      ))}
    </>
  );
}

export default function PlanesCover(props: CoverProps) {
  return (
    <CoverFrame
      {...props}
      keyT={KEY_T}
      setup={setup}
      label="Cover D: four stacked layers labeled Bronze, Silver, Gold and Ops. A sample record drops through them in order: raw fields on Bronze, cleaned fields on Silver, a keyed model on Gold, and a dashboard tile on Ops."
      overlay={
        <>
          <span className={s.caption}>Medallion architecture</span>
          {NAMES.map((n, k) => (
            <span key={n} data-plane-label className={`${s.atLeft} ${s.ink}`} style={{ ...pct(CX + WX + 16, PLANE_Y[k]!), opacity: 0.5 }}>
              {n}
            </span>
          ))}
        </>
      }
    >
      {/* Spine through the stack */}
      <line x1={CX} x2={CX} y1={22} y2={196} className="stroke-line" strokeWidth={1} strokeDasharray="2 3" />
      {[3, 2, 1, 0].map((k) => (
        <g key={k}>
          <g transform={iso(PLANE_Y[k]!)}>
            <rect data-plane width={100} height={100} className="fill-surface stroke-glow" fillOpacity={0.84} strokeWidth={1} strokeOpacity={0.32} />
            {[25, 50, 75].map((g) => (
              <g key={g} className="stroke-glow" strokeOpacity={0.1} strokeWidth={1}>
                <line x1={g} x2={g} y1={0} y2={100} />
                <line y1={g} y2={g} x1={0} x2={100} />
              </g>
            ))}
            <rect data-ripple x={42} y={42} width={40} height={40} rx={2} fill="none" className="stroke-glow" strokeWidth={1} strokeOpacity={0} />
          </g>
          <line data-leader x1={CX + WX + 2} x2={CX + WX + 12} y1={PLANE_Y[k]} y2={PLANE_Y[k]} className="stroke-glow" strokeWidth={1} strokeOpacity={0.3} />
          <g data-slot data-k={k} opacity={0} transform={iso(PLANE_Y[0] - 0.6 * 36)}>
            <Record />
          </g>
        </g>
      ))}
    </CoverFrame>
  );
}
