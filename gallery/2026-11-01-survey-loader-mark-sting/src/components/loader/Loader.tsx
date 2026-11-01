"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { MARK_A, MARK_C, MARK_CHORD, MARK_G, MARK_R } from "@/lib/mark";
import { ORBIT, PERSPECTIVE, RINGS, RISER, TILT, TILT_FROM } from "./geometry";
import s from "./Loader.module.css";

/** The four readout strings: two lines that rise bottom left, a place and coordinates typed bottom right. */
export type LoaderCopy = { line1: string; line2: string; place: string; coords: string };

const KEY = "loader-seen";

/**
 * Runs right after the overlay, before first paint: run (first visit, ?loader=1) or off (seen, ?loader=0,
 * reduced motion, or a document that reached this script later than SLOW_MS after navigation).
 * No layout reads here: a forced style flush would start the CSS clock before the first paint.
 * data-go lands when the first paint is reported (Paint Timing), so t = 0 is a frame the visitor saw;
 * a frame can run long before anything is painted. Without Paint Timing: two animation frames.
 * The 1.4 s cap counts from the first paint: when the main thread delivers that report more than LATE_MS
 * after the paint, the visitor has already watched the navy overlay that long, so data-late skips the
 * survey and the 0.3 s curtain opens at once (Loader.module.css, run.ts). ?loader=1 always runs the full
 * sequence (QA).
 */
const SLOW_MS = 1200;
const LATE_MS = 250;
const GATE = `(function(){var d=document.documentElement,r=!1,q=null;try{q=new URLSearchParams(location.search).get("loader");r=!matchMedia("(prefers-reduced-motion: reduce)").matches&&q!=="0"&&(q==="1"||!sessionStorage.getItem("${KEY}"));if(r&&q!=="1"&&performance.now()>${SLOW_MS}){r=!1;sessionStorage.setItem("${KEY}","1")}}catch(e){}d.setAttribute("data-loader",r?"run":"off");var l=document.getElementById("ldr");if(!r||!l)return;l.style.setProperty("--ldr-px",String(100/Math.min(innerWidth,innerHeight)));var go=function(t){if(l.hasAttribute("data-go"))return;if(q!=="1"&&typeof t==="number"&&performance.now()-t>${LATE_MS})l.setAttribute("data-late","");l.setAttribute("data-go","")},P=window.PerformanceObserver;if(P&&P.supportedEntryTypes&&P.supportedEntryTypes.indexOf("paint")>-1)new P(function(o,b){b.disconnect();var e=o.getEntries()[0];go(e&&e.startTime)}).observe({type:"paint",buffered:!0});else requestAnimationFrame(function(){requestAnimationFrame(function(){go()})})})()`;

const ROOT_VARS = {
  "--persp": PERSPECTIVE,
  "--tilt0": `${TILT_FROM}deg`,
  "--tilt": `${TILT}deg`,
  "--orbit0": `${ORBIT.from}deg`,
  "--orbit1": `${ORBIT.to}deg`,
} as CSSProperties;
/** On a loader visit the exit module starts loading as soon as this module runs, ahead of hydration (one retry). */
const load = () => import("./run").catch(() => import("./run"));
const runModule = typeof document !== "undefined" && document.documentElement.dataset.loader === "run" ? load() : null;
/** Tells the page the loader is out of the way (run.ts sends the same event with "mark" or "curtain"). */
const announce = (end: "off" | "curtain") => window.dispatchEvent(new CustomEvent("loader:open", { detail: { end } }));

/** Base plate first, summit last, each riser under its plate: coplanar layers stack in DOM order while the model collapses. */
const STACK = [...RINGS].reverse();

/**
 * First-visit load screen, "Survey". The overlay is server HTML and CSS, so the whole survey paints
 * from the first frame; the gate script removes it before paint when it should not run. Main content
 * sits underneath from the start; the overlay is aria-hidden and holds no focusable element.
 * The exit (run.ts) loads only on a loader visit: the survey resolves into the mark.
 * Render it once, first in <body> of the root layout: <Loader copy={...} />. Copy comes in as props
 * from the site's content file.
 */
export default function Loader({ copy }: { copy: LoaderCopy }) {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    const root = document.getElementById("ldr");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!root || html.dataset.loader !== "run" || reduced) {
      if (html.dataset.loader === "run") html.dataset.loader = "off";
      announce("off");
      setGone(true);
      return;
    }
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {}
    let live = true;
    let stop: (() => void) | undefined;
    (runModule ?? load()).then(
      ({ run }) => {
        if (live) stop = run(root, () => setGone(true));
      },
      () => {
        // No exit module: the CSS deadline curtain opens the page; release the intro at the cap.
        if (!live) return;
        const id = window.setTimeout(() => {
          html.dataset.loader = "done";
          announce("curtain");
          setGone(true);
        }, 1400);
        stop = () => window.clearTimeout(id);
      },
    );
    return () => {
      live = false;
      stop?.();
    };
  }, []);

  if (gone) return null;
  let ch = 0;
  const coords = [copy.place, " · ", copy.coords];
  return (
    <>
      <div id="ldr" className={`theater ${s.root}`} style={ROOT_VARS} aria-hidden="true" suppressHydrationWarning>
        <div className={s.bd} data-ldr="bd" />
        <div className={`${s.pane} ${s.up}`} data-ldr="up">
          <div className={s.hz} data-ldr="hz" />
        </div>
        <div className={`${s.pane} ${s.dn}`} data-ldr="dn">
          <div className={s.hz} data-ldr="hz" />
          <p className={`${s.lbl} ${s.l}`}>
            <span className={s.ln}>
              <span className={s.in}>{copy.line1}</span>
            </span>
            <span className={s.ln}>
              <span className={s.in}>{copy.line2}</span>
            </span>
          </p>
          <p className={`${s.lbl} ${s.r}`}>
            {coords.map((part, k) => (
              <span key={k} className={s[`c${k}`]}>
                {[...part].map((c, j) => (
                  <span key={j} className={s.ch} style={{ "--i": ch++ } as CSSProperties}>
                    {c}
                  </span>
                ))}
              </span>
            ))}
          </p>
        </div>
        {/* The survey model and the mark it resolves into. It sits above both panes; landed on a slot it
            holds still while the panes part, otherwise it rides down with the lower pane. */}
        <div className={s.stage} data-ldr="stage">
          <div className={s.glide} data-ldr="glide">
            <div className={s.cam} data-ldr="cam">
              <div className={s.tilt} data-ldr="tilt">
                <div className={s.orbit} data-ldr="orbit">
                  {STACK.map((r) => {
                    const [bx, by, bw, bh] = r.box;
                    const box = { "--i": r.i, "--x": bx, "--y": by, "--w": bw, "--h": bh } as CSSProperties;
                    const tint = { "--L": r.len, "--f": r.fill, "--e": r.edge, "--sw": r.w } as CSSProperties;
                    const view = `${bx} ${by} ${bw} ${bh}`;
                    return [
                      <svg key={`r${r.i}`} className={s.layer} data-ldr="layer" data-i={r.i} data-riser="" viewBox={view} style={{ ...box, "--z": +(r.z - RISER).toFixed(2) } as CSSProperties} focusable="false">
                        <path className={s.riser} data-ldr="ring" data-i={r.i} d={r.d} suppressHydrationWarning style={tint} />
                      </svg>,
                      <svg key={`p${r.i}`} className={s.layer} data-ldr="layer" data-i={r.i} viewBox={view} style={{ ...box, "--z": r.z } as CSSProperties} focusable="false">
                        <path className={s.plate} data-ldr="ring" data-i={r.i} d={r.d} suppressHydrationWarning style={tint} />
                        <path className={s.head} d={r.d} style={tint} />
                      </svg>,
                    ];
                  })}
                </div>
              </div>
              {/* The mark (src/lib/mark.ts), flat and square on: hidden until the exit inks it over the hexagon. */}
              <svg className={s.mk} data-ldr="mk" viewBox="0 0 100 100" focusable="false">
                <g className={s.con} data-ldr="con">
                  <circle cx={MARK_C} cy={MARK_C} r={MARK_R} />
                  <path d={MARK_CHORD} />
                </g>
                <g className={s.ink}>
                  <path data-ldr="ink" d={MARK_G} pathLength={1} />
                  <path data-ldr="ink" d={MARK_A} pathLength={1} />
                </g>
              </svg>
            </div>
          </div>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: GATE }} />
      <noscript dangerouslySetInnerHTML={{ __html: "<style>#ldr{display:none}</style>" }} />
    </>
  );
}
