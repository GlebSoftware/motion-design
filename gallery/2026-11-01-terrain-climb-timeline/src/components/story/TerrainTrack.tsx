"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { EASE, STAGGER, easeAt, motionSpring } from "@/lib/motion";
import { prefersReducedNow, useReducedMotion } from "@/hooks/useMedia";
import { useNear } from "@/hooks/useNear";
import { RINGS, VBH, VBW, groundGrid, isIndex, pointAt, ringOpacity, ringTint, terrainGeometry, type TerrainGeo } from "./terrain";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger, useGSAP);

const GRID = groundGrid();

/*
  A story as a climb (desktop). The nodes stand on one peak in perspective (terrain.ts): the first
  on the plain at the far left, the last on the summit. Labels sit in an N-column grid above; a
  survey stake joins each label to its node.
  Mechanisms:
  - Relief rises: when the track reaches 85 percent of the viewport the contours lift from a
    flat map into the peak (relief 0 to 1, 1.4 s quart), geometry recomputed per frame.
  - The climb draws with scroll (scrub) from the track's center at 70 percent of the viewport
    to 30 percent; a puck rides the tip; each node pops (0.6 to 1.0, SPRING.playful) with a
    flattened ring pulse as the tip passes it, and its stake draws up to its label (0.36 s expo).
  - Labels rise out of masks on entry, left to right, 90 ms apart, and never move after that.
  The labels are plain text, so the track takes no focus.
  Reduced motion: full relief, the climb drawn, every node lit. No JS: the same final frame.

  Back-saved from alikhver.com (2026-11-01): the site's content file became the `nodes` prop and
  its GSAP module became the direct imports above. On a Lenis site, call
  `lenis.on("scroll", ScrollTrigger.update)` once where Lenis starts.
*/

export interface TerrainNode {
  id: string;
  /** Node label, set in the display face. */
  label: string;
  /** Optional mono line above the label (a date or a phase). */
  date?: string | null;
}

/** Scrub window. */
const SCRUB_START = "center 70%";
const SCRUB_END = "center 30%";
const SCRUB_LAG = 0.5;
const RELIEF = { dur: 1.4, start: "top 85%" } as const;
/** Node dot radius in viewBox px, and the stake's gap above the dot. */
const DOT_R = 5.5;
const STAKE_GAP = 9;

interface TerrainTrackProps {
  /** The story, first node at the foot, last on the summit (six fit the default depths in terrain.ts). */
  nodes: readonly TerrainNode[];
  /** Unique id prefix for the SVG clip path (one per instance on a page). */
  uid: string;
  className?: string;
  /** Nodes the tip has passed, for a header counter (StoryCounter). */
  onReach?: (n: number) => void;
}

export default function TerrainTrack({ nodes, uid, className, onReach }: TerrainTrackProps) {
  const N = nodes.length;
  const root = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const reduced = useReducedMotion();
  const final = useMemo(() => terrainGeometry(N, 1), [N]);
  const geo = useRef<TerrainGeo>(final);
  const progress = useRef(0);
  const [reached, setReached] = useState(0);
  /** Labels hidden for their entrance; false on the server, so the HTML shows every label. */
  const [armed, setArmed] = useState(false);
  const [seen, setSeen] = useState(false);
  /** True while the scroll scrub drives the nodes (desktop, motion allowed). */
  const [scrubbing, setScrubbing] = useState(false);
  /**
   * The contour rings (about 64 KB of path data) render only as the track approaches the viewport,
   * so the server HTML stays light on phones, which never show this track. The SVG box keeps its
   * viewBox, so its size never changes; the rings mount in the relief's current pose.
   */
  const near = useNear(root);

  // Arm the entrance only when the track starts below the fold (no flash on a page that loads
  // with it in view) and motion is allowed.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedNow()) return;
    if (el.getBoundingClientRect().top > window.innerHeight * 0.85) {
      setArmed(true);
      applyRelief(0);
    }
    // applyRelief reads refs only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Write one relief frame into the SVG (rings, climb, nodes, stakes, puck) without React. */
  function applyRelief(hs: number) {
    const s = svg.current;
    if (!s) return;
    const g = hs >= 1 ? final : terrainGeometry(N, hs);
    geo.current = g;
    s.querySelectorAll<SVGPathElement>("[data-ring]").forEach((el, k) => el.setAttribute("d", g.rings[k] ?? ""));
    s.querySelectorAll<SVGPathElement>("[data-climb]").forEach((el) => el.setAttribute("d", g.pathD));
    s.querySelectorAll<SVGGElement>("[data-node]").forEach((el, i) => {
      const nd = g.nodes[i];
      if (nd) el.setAttribute("transform", `translate(${nd.x} ${nd.y})`);
    });
    s.querySelectorAll<SVGLineElement>("[data-stake]").forEach((el) => {
      const nd = g.nodes[Number(el.dataset.i)];
      if (nd) el.setAttribute("y1", String(Math.max(0, nd.y - STAKE_GAP)));
    });
    placePuck(progress.current);
  }

  function placePuck(p: number) {
    const puck = svg.current?.querySelector<SVGGElement>("[data-puck]");
    if (!puck) return;
    const [x, y] = pointAt(geo.current, p);
    puck.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    puck.setAttribute("opacity", p > 0.002 && p < 0.998 ? "1" : "0");
  }

  useGSAP(
    () => {
      const el = root.current;
      const s = svg.current;
      if (!el || !s) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const climb = s.querySelector<SVGPathElement>("[data-climb-draw]");
        if (!climb) return;
        let last = -1;
        setScrubbing(true);
        const apply = (p: number) => {
          progress.current = p;
          climb.style.strokeDashoffset = String(1 - p);
          placePuck(p);
          let n = 0;
          for (const st of geo.current.stops) if (p > 0 && p >= st - 0.004) n++;
          if (n !== last) {
            last = n;
            setReached(n);
            onReach?.(n);
          }
        };
        apply(0);
        const relief = { hs: 0 };
        const entry = ScrollTrigger.create({
          trigger: el,
          start: RELIEF.start,
          once: true,
          onEnter: () => {
            setSeen(true);
            gsap.to(relief, {
              hs: 1,
              duration: RELIEF.dur,
              ease: "none", // eased below, so the relief and its geometry share one curve
              onUpdate: () => applyRelief(easeAt(EASE.quart, relief.hs)),
            });
          },
        });
        const proxy = { p: 0 };
        const tween = gsap.to(proxy, {
          p: 1,
          ease: "none", // a progress bar: linear
          onUpdate: () => apply(proxy.p),
          scrollTrigger: { trigger: el, start: SCRUB_START, end: SCRUB_END, scrub: SCRUB_LAG },
        });
        return () => {
          entry.kill();
          tween.scrollTrigger?.kill();
          tween.kill();
          gsap.killTweensOf(relief);
          climb.style.strokeDashoffset = "";
          applyRelief(1);
          setScrubbing(false);
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [N] },
  );

  // Without the scrub (server HTML, no JS, reduced motion): everything lit.
  const lit = (i: number) => reduced || !scrubbing || i < reached;
  const shown = !armed || seen || reduced;
  const pop = reduced ? { duration: 0 } : motionSpring("playful");

  return (
    <div ref={root} className={className}>
      <ol className="relative grid" style={{ gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))` }} aria-label="Timeline">
        {nodes.map((it, i) => {
          const on = lit(i);
          const rise = reduced ? { duration: 0 } : { duration: 0.7, ease: EASE.expo, delay: i * STAGGER.line };
          const label = (
            <span className="block overflow-hidden pb-0.5">
              <motion.span
                className={`block transition-colors duration-150 ${on ? "text-ink" : "text-muted"}`}
                initial={false}
                animate={{ y: shown ? "0%" : "105%" }}
                transition={reduced ? rise : { ...rise, delay: i * STAGGER.line + 0.06 }}
              >
                {it.label}
              </motion.span>
            </span>
          );
          return (
            <li key={it.id} className="relative flex flex-col justify-end pr-5">
              <span className={`block h-6 whitespace-nowrap font-mono text-label tabular transition-colors duration-150 ${on ? "text-ink" : "text-muted"}`}>
                {it.date ? (
                  <span className="block overflow-hidden">
                    <motion.span className="block" initial={false} animate={{ y: shown ? "0%" : "105%" }} transition={rise}>
                      {it.date}
                    </motion.span>
                  </span>
                ) : null}
              </span>
              <span className="relative flex min-h-11 items-end pb-1 font-display text-[1.1875rem] font-bold leading-[1.5625rem] tracking-[-0.005em]">{label}</span>
            </li>
          );
        })}
      </ol>

      {/* The terrain. Decorative: order, labels and dates are in the list above. */}
      {/* The terrain bleeds to the viewport edges and fades out at its foot: the mask sits on a
          full-viewport wrapper (a mask clips to its own box), the SVG keeps the column's scale. */}
      <div className="mx-[calc(50%-50vw)] mt-2 px-[calc(50vw-50%)] [mask-image:linear-gradient(to_bottom,#000_86%,transparent)]">
        <svg ref={svg} aria-hidden="true" focusable="false" viewBox={`0 0 ${VBW} ${VBH}`} className="block h-auto w-full overflow-visible" fill="none">
          <defs>
            <clipPath id={`${uid}-clip`}>
              <rect x={-VBW} y={-4} width={VBW * 3} height={VBH + 4} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${uid}-clip)`}>
            <path d={GRID} stroke="var(--ink)" strokeOpacity={0.05} strokeWidth={1} />
            {near
              ? final.rings.map((d, k) => (
                  <path key={k} data-ring="" d={geo.current.rings[k] ?? d} style={{ fill: ringTint(k) }} stroke="var(--ink)" strokeOpacity={ringOpacity(k)} strokeWidth={isIndex(k) ? 1.25 : 1} />
                ))
              : null}
          </g>
          {/* Stakes: a hairline from each node to its label; accent from the node up once the tip passes. */}
          {final.nodes.map((nd, i) => (
            <g key={i}>
              <line data-stake="" data-i={i} x1={nd.x} x2={nd.x} y1={Math.max(0, nd.y - STAKE_GAP)} y2={0} stroke="var(--line)" strokeWidth={1} />
              <line
                data-stake=""
                data-i={i}
                x1={nd.x}
                x2={nd.x}
                y1={Math.max(0, nd.y - STAKE_GAP)}
                y2={0}
                stroke="var(--accent)"
                strokeWidth={1}
                pathLength={1}
                strokeDasharray="1 1"
                style={{
                  strokeDashoffset: lit(i) ? 0 : 1,
                  transition: reduced ? "none" : lit(i) ? `stroke-dashoffset 0.36s var(--ease-expo) 0.08s` : `stroke-dashoffset 0.18s var(--ease-in-expo)`,
                }}
              />
            </g>
          ))}
          {/* The trail (dashed, the whole climb) and the drawn climb on top of it. */}
          <path data-climb="" d={final.pathD} stroke="var(--ink)" strokeOpacity={0.28} strokeWidth={1} strokeDasharray="2 5" strokeLinecap="round" />
          <path
            data-climb=""
            data-climb-draw=""
            d={final.pathD}
            stroke="var(--accent)"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray="1 1"
            style={{ strokeDashoffset: 0 }}
          />
          {final.nodes.map((nd, i) => {
            const on = lit(i);
            const summit = i === N - 1;
            return (
              <g key={i} data-node="" transform={`translate(${nd.x} ${nd.y})`}>
                {/* A ring pulse flattened onto the ground: scale 1 to 2.2 (summit 3), opacity 0.6 to 0, 1.2 s. */}
                {on && !reduced ? (
                  <motion.ellipse
                    rx={DOT_R + 1}
                    ry={(DOT_R + 1) * 0.5}
                    stroke="var(--accent)"
                    strokeWidth={1}
                    initial={{ scale: 1, opacity: 0.6 }}
                    animate={{ scale: summit ? 3 : 2.2, opacity: 0 }}
                    transition={{ duration: 1.2, ease: EASE.expo }}
                  />
                ) : null}
                <motion.circle
                  r={DOT_R}
                  strokeWidth={1.25}
                  style={{ fill: on ? "var(--accent)" : "var(--bg)", stroke: on ? "var(--accent)" : "var(--muted)", transition: "fill 0.15s, stroke 0.15s" }}
                  initial={false}
                  animate={{ scale: on ? 1 : 0.6 }}
                  transition={pop}
                />
                {summit ? <circle r={2} style={{ fill: on ? "var(--bg)" : "var(--muted)" }} /> : null}
              </g>
            );
          })}
          <g data-puck="" opacity={0}>
            <circle r={11} style={{ fill: "var(--accent)" }} opacity={0.15} />
            <circle r={4.5} style={{ fill: "var(--accent)", stroke: "var(--bg)" }} strokeWidth={2} />
          </g>
        </svg>
      </div>
    </div>
  );
}

export const TERRAIN_RINGS = RINGS;
