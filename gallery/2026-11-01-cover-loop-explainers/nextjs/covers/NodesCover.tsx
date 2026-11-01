"use client";

import { CoverFrame, type CoverProps } from "./CoverFrame";
import { attr, EASE, ease, mod, op, pct, pointAt, poly, qa, roundCorners, subPath, type Pt } from "./kit";
import s from "./covers.module.css";

/*
 * Cover F: data flow, in neutral grays only. A webhook packet arrives from the left edge, the queue normalizes it
 * (a ragged outline packet leaves as a solid square), the stream forks to a store for operations and a warehouse for
 * reporting, and the store replicates on to the warehouse. Every node pulses when a packet lands. A wave takes 1.95 s
 * and a new one leaves every 1 s, so two are always in flight; six identical waves per 6 s keep the loop seamless by
 * construction. Edges are orthogonal with 3-unit corners; packets and trails follow the same rounded corners.
 */

const NODE_W = 68;
const NODE_H = 22;
/** Sample node labels: pass your own system's names in. */
const NODES = [
  { key: "w", label: "Webhook", x: 58, y: 100 },
  { key: "p", label: "Queue", x: 150, y: 100 },
  { key: "s", label: "Store", x: 252, y: 56 },
  { key: "b", label: "Warehouse", x: 252, y: 144 },
] as const;

/** Edge polylines (corners rounded in the drawn path and in PATHS). */
const EDGES: { key: string; pts: Pt[]; d: string }[] = [
  { key: "in", pts: [[0, 100], [24, 100]], d: "M0 100 H24" },
  { key: "wp", pts: [[92, 100], [116, 100]], d: "M92 100 H116" },
  { key: "ps", pts: [[184, 100], [201, 100], [201, 56], [218, 56]], d: "M184 100 H198 Q201 100 201 97 V59 Q201 56 204 56 H218" },
  { key: "pb", pts: [[184, 100], [201, 100], [201, 144], [218, 144]], d: "M184 100 H198 Q201 100 201 103 V141 Q201 144 204 144 H218" },
  { key: "sb", pts: [[252, 67], [252, 133]], d: "M252 67 V133" },
];
/** Packets travel and trails draw on these; trails are geometry (kit.ts explains why not a dash). */
const PATHS = EDGES.map((e) => poly(roundCorners(e.pts, 3)));

/** One wave, local seconds 0..2: [edge, start, duration] per packet leg, all on quart. */
const LEGS = [
  { edge: 0, a: 0.0, d: 0.35, raw: true },
  { edge: 1, a: 0.5, d: 0.35, raw: true },
  { edge: 2, a: 0.95, d: 0.55, raw: false },
  { edge: 3, a: 0.95, d: 0.55, raw: false },
  { edge: 4, a: 1.6, d: 0.35, raw: false },
] as const;
/** Node pulses, wave-local seconds: webhook, queue, store, warehouse (twice). */
const PULSES = [
  { node: 0, at: 0.35 },
  { node: 1, at: 0.85 },
  { node: 2, at: 1.5 },
  { node: 3, at: 1.5 },
  { node: 3, at: 1.95 },
] as const;
const WAVE = 2;
/** Waves in flight at once, offset by WAVE / IN_FLIGHT seconds. */
const IN_FLIGHT = 2;
const TRAIL = 40;
const KEY_T = 1.15;

function setup(root: HTMLDivElement) {
  const packets = qa<SVGRectElement>(root, "[data-packet]");
  const trails = qa<SVGPathElement>(root, "[data-trail]");
  const halos = qa<SVGRectElement>(root, "[data-node-halo]");
  const frames = qa<SVGRectElement>(root, "[data-node]");

  return (t: number) => {
    // Strongest pulse per node across the waves in flight.
    const glow = [0, 0, 0, 0];
    const best: { o: number; sc: number }[] = NODES.map(() => ({ o: 0, sc: 1 }));
    for (let k = 0; k < IN_FLIGHT; k++) {
      const w = mod(t + (k * WAVE) / IN_FLIGHT, WAVE);
      LEGS.forEach((leg, li) => {
        const i = k * LEGS.length + li;
        const u = ease(w, leg.a, leg.d, EASE.quart);
        const on = w >= leg.a && w < leg.a + leg.d + 0.04;
        const pl = PATHS[leg.edge]!;
        const head = u * pl.len;
        const [x, y] = pointAt(pl, head);
        const pk = packets[i];
        attr(pk, "x", x - (leg.raw ? 4 : 2.75));
        attr(pk, "y", y - 2.75);
        attr(pk, "opacity", on ? 1 : 0);
        // Trail: the last 40 units of the edge behind the packet.
        const tr = trails[i];
        attr(tr, "d", w < leg.a ? "" : subPath(pl, head - TRAIL, head));
        const trailOp = w < leg.a ? 0 : on ? 0.85 : 0.85 * (1 - ease(w, leg.a + leg.d, 0.25, EASE.quint));
        attr(tr, "stroke-opacity", op(trailOp));
      });
      // Pulse: outline grows 1 to 1.3 over 0.5 s (expo) and fades; the node frame brightens with it.
      for (const p of PULSES) {
        const age = w - p.at;
        if (age < 0 || age > 0.5) continue;
        const u = age / 0.5;
        glow[p.node] = Math.max(glow[p.node]!, 1 - u);
        const o = 0.7 * (1 - u) * (1 - u);
        if (o > best[p.node]!.o) best[p.node] = { o, sc: 1 + 0.3 * ease(age, 0, 0.5, EASE.expo) };
      }
    }
    halos.forEach((h, i) => {
      const n = NODES[i]!;
      const b = best[i]!;
      attr(h, "transform", `translate(${n.x} ${n.y}) scale(${b.sc.toFixed(3)}) translate(${-n.x} ${-n.y})`);
      attr(h, "stroke-opacity", op(b.o));
    });
    frames.forEach((f, i) => attr(f, "stroke-opacity", op(0.5 + 0.45 * glow[i]!)));
  };
}

export default function NodesCover(props: CoverProps) {
  return (
    <CoverFrame
      {...props}
      keyT={KEY_T}
      setup={setup}
      label="Cover F: four linked system nodes in gray. A webhook packet enters, a queue normalizes it, the stream forks to a store for operations and a warehouse for reporting, and the store replicates on to the warehouse."
      overlay={
        <>
          <span className={s.caption}>Data flow</span>
          {NODES.map((n) => (
            <span key={n.key} className={s.at} style={{ ...pct(n.x, n.y), color: "var(--viz-gray-2)" }}>
              {n.label}
            </span>
          ))}
        </>
      }
    >
      {EDGES.map((e) => (
        <path key={e.key} d={e.d} fill="none" className="stroke-viz-gray-1" strokeOpacity={0.3} strokeWidth={1} />
      ))}
      {Array.from({ length: IN_FLIGHT }).flatMap((_, k) => LEGS.map((_leg, i) => (
        <path key={`${k}:${i}`} data-trail fill="none" className="stroke-viz-gray-2" strokeWidth={1.5} strokeOpacity={0} />
      )))}
      {NODES.map((n) => (
        <g key={n.key}>
          <rect data-node-halo x={n.x - NODE_W / 2} y={n.y - NODE_H / 2} width={NODE_W} height={NODE_H} rx={4} fill="none" className="stroke-viz-gray-2" strokeWidth={1} strokeOpacity={0} />
          <rect data-node x={n.x - NODE_W / 2} y={n.y - NODE_H / 2} width={NODE_W} height={NODE_H} rx={4} className="fill-bg stroke-viz-gray-1" strokeWidth={1} strokeOpacity={0.5} />
        </g>
      ))}
      {Array.from({ length: IN_FLIGHT }).flatMap((_, k) => LEGS.map((leg, i) =>
        leg.raw ? (
          <rect key={`${k}:${i}`} data-packet width={8} height={5.5} rx={0.8} fill="none" className="stroke-viz-gray-2" strokeWidth={1} opacity={0} />
        ) : (
          <rect key={`${k}:${i}`} data-packet width={5.5} height={5.5} rx={0.8} className="fill-viz-gray-2" opacity={0} />
        ),
      ))}
    </CoverFrame>
  );
}
