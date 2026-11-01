"use client";

import { Fragment, useEffect, useRef, useSyncExternalStore, type CSSProperties, type MouseEvent } from "react";
import { springLinear, springSettle } from "./springCss";
import s from "./heroCopy.module.css";

/**
 * Hero copy title card: the eyebrow types behind a caret, the title's characters stand up out of their word masks,
 * the lead prints top to bottom, the two buttons pop. Back-saved from alikhver.com (HeroCopy.tsx, shipped
 * 2026-10-26); the site's loader gate, store, content imports and Facets layout are gone, copy arrives as props.
 *
 * The intro is CSS (heroCopy.module.css, "Intro"): keyframes that start on the first painted frame, so the copy
 * never waits for hydration, fonts or the hero visual, and the H1 (server HTML) is the LCP element. This component
 * only:
 *   - reports the intro's start (onIntroStart, seconds on the performance.now clock) so other chrome can enter on
 *     the same clock;
 *   - runs the caret that rides the eyebrow's type-on, then leaves (no blink loop);
 *   - freezes every keyframe at `?stageT=` seconds for QA stills, and in development under `?render=1` exposes
 *     window.__heroSeek(t) for frame-exact films.
 *
 * Usage (server page, the component is a client island):
 *   <HeroCopy eyebrow="Motion design · Interface engineering" title="Sample Studio"
 *     lead="Every line arrives on its own clock, from the first painted frame."
 *     primary={{ label: "See the work", href: "#work" }} secondary={{ label: "Download the brief", href: "/brief.pdf", download: true }} />
 */

export type HeroCta = { label: string; href: string; download?: string | boolean };
export type HeroCopyProps = {
  eyebrow: string;
  title: string;
  lead: string;
  primary: HeroCta;
  secondary?: HeroCta;
  /** "theater": navy zone inks (the site's hero). "light": the site's light tokens. "inherit": the host's tokens. */
  tone?: "theater" | "light" | "inherit";
  /** Called once with the intro's start in seconds (performance.now clock). */
  onIntroStart?: (seconds: number) => void;
  /** Primary click, e.g. a 1 s glide to the work; modified clicks keep the browser's default. */
  onPrimary?: (href: string) => void;
  className?: string;
};

declare global {
  interface Window {
    __heroSeek?: (t: number) => void;
  }
}

/** Eyebrow type-on: starts at 0.1 s, two characters per frame at 60 fps (heroCopy.module.css hcType). */
const TYPE = { at: 0.1, perChar: 1 / 120, holdAfter: 0.4 } as const;
/** The buttons' scale rides SPRING.premium as a CSS linear() easing. */
const ROOT_VARS = {
  "--hc-spring": springLinear("premium"),
  "--hc-spring-dur": `${springSettle("premium").toFixed(3)}s`,
} as CSSProperties;

/** QA freeze for the lab loop: `?stageT=1.2` pins the CSS intro at 1.2 s. */
const FREEZE_T = (() => {
  if (typeof window === "undefined") return null;
  const v = new URLSearchParams(window.location.search).get("stageT");
  return v === null || Number.isNaN(Number(v)) ? null : Number(v);
})();
/** Lab mode (development only, `?render=1`): the renderer seeks the copy with every frame. */
const LAB =
  typeof window !== "undefined" &&
  process.env.NODE_ENV !== "production" &&
  new URLSearchParams(window.location.search).has("render");

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
function useReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const m = window.matchMedia(REDUCED_QUERY);
      m.addEventListener("change", onChange);
      return () => m.removeEventListener("change", onChange);
    },
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
}

/**
 * Start of the CSS intro on the performance.now clock (ms), or null while the keyframes are still pending. A running
 * keyframe knows its start; once they have all ended (a late hydration), first contentful paint stands in for it.
 */
function cssIntroStart(root: HTMLElement): number | null {
  const a = root.querySelector("[data-h1-char]")?.getAnimations()[0];
  if (a) return a.startTime === null ? null : Number(a.startTime);
  const fcp = performance.getEntriesByType("paint").find((e) => e.name === "first-contentful-paint");
  return fcp ? fcp.startTime : 0;
}

export default function HeroCopy({ eyebrow, title, lead, primary, secondary, tone = "theater", onIntroStart, onPrimary, className = "" }: HeroCopyProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const introCb = useRef(onIntroStart);
  useEffect(() => {
    introCb.current = onIntroStart;
  });

  // ---- Intro clock: report it, run the caret, honor the QA freeze ----------------------------------------------------
  useEffect(() => {
    const root = rootRef.current;
    // The hydration pass reads the server snapshot (false), so ask the media query directly as well.
    if (!root || reduced || window.matchMedia(REDUCED_QUERY).matches) return;
    if (LAB) {
      window.__heroSeek = (t: number) => {
        seekAll(root, t);
        placeCarets(root, t);
      };
    }
    let raf = 0;
    let stopCaret: (() => void) | null = null;
    const take = () => {
      const st = cssIntroStart(root);
      if (st === null) {
        raf = requestAnimationFrame(take);
        return;
      }
      introCb.current?.(st / 1000);
      if (FREEZE_T !== null) {
        seekAll(root, FREEZE_T);
        placeCarets(root, FREEZE_T);
      } else if (!LAB) {
        stopCaret = runCarets(root, st);
      }
    };
    take();
    return () => {
      cancelAnimationFrame(raf);
      stopCaret?.();
      if (LAB) delete window.__heroSeek;
    };
  }, [reduced]);

  const toneClass = tone === "theater" ? s.theater : tone === "light" ? s.light : "";
  return (
    <div ref={rootRef} data-hero-copy="" style={ROOT_VARS} className={`${s.root} ${toneClass} ${className}`}>
      <div className={s.wrap}>
        <div className={s.grid}>
          <div className={s.col}>
            <CopyBody eyebrow={eyebrow} title={title} lead={lead} primary={primary} secondary={secondary} onPrimary={onPrimary} />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * QA freeze: restart every intro keyframe under `scope` (one that already ended has left getAnimations), then hold
 * them all at t seconds.
 */
function seekAll(scope: HTMLElement, t: number) {
  const els = Array.from(scope.querySelectorAll<HTMLElement>("[data-pre]"));
  for (const el of els) el.style.animation = "none";
  void scope.offsetWidth;
  for (const el of els) el.style.animation = "";
  for (const a of scope.getAnimations({ subtree: true })) {
    a.pause();
    a.currentTime = t * 1000;
  }
}

type CaretScope = { caret: HTMLElement; stops: { x: number; y: number; h: number; i: number }[] };

/**
 * Caret stops: the right edge of each rendered typed character, in the eyebrow's own px (divided by any ancestor
 * scale, so a scaled preview or a film push still lands the caret on the character).
 */
function caretStops(scope: HTMLElement): CaretScope | null {
  const eyebrowEl = scope.querySelector<HTMLElement>("[data-eyebrow]");
  const caret = scope.querySelector<HTMLElement>("[data-caret]");
  if (!eyebrowEl || !caret) return null;
  const base = eyebrowEl.getBoundingClientRect();
  const k = base.width / eyebrowEl.offsetWidth || 1;
  const stops: CaretScope["stops"] = [];
  for (const el of scope.querySelectorAll<HTMLElement>("[data-type-char]")) {
    const r = el.getClientRects()[0];
    if (r) stops.push({ x: (r.right - base.left) / k, y: (r.top - base.top) / k, h: r.height / k, i: Number(el.style.getPropertyValue("--i")) || 0 });
  }
  return { caret, stops };
}

/** The caret at intro time t (seconds): on the last printed character, gone 0.4 s after the line ends. Returns false once done. */
function placeCaret(c: CaretScope, t: number) {
  const last = c.stops[c.stops.length - 1];
  if (!last) return false;
  const end = TYPE.at + (last.i + 1) * TYPE.perChar;
  if (t < TYPE.at || t > end + TYPE.holdAfter) {
    c.caret.style.opacity = "0";
    return t <= end + TYPE.holdAfter;
  }
  const shown = Math.floor((t - TYPE.at) / TYPE.perChar) + 1;
  let stop = c.stops[0]!;
  for (const st of c.stops) if (st.i < shown) stop = st;
  c.caret.style.opacity = "1";
  c.caret.style.height = `${stop.h.toFixed(1)}px`;
  c.caret.style.transform = `translate3d(${(stop.x + 2).toFixed(1)}px, ${stop.y.toFixed(1)}px, 0)`;
  return true;
}

function placeCarets(root: HTMLElement, t: number) {
  const c = caretStops(root);
  if (c) placeCaret(c, t);
}

/** Runs the caret on the CSS clock until the line is typed and held; returns a stop function. */
function runCarets(root: HTMLElement, startMs: number) {
  const c = caretStops(root);
  if (!c) return () => {};
  let raf = 0;
  const tick = () => {
    if (placeCaret(c, (performance.now() - startMs) / 1000)) raf = requestAnimationFrame(tick);
  };
  tick();
  return () => cancelAnimationFrame(raf);
}

/** CSS index for a staggered keyframe (heroCopy.module.css reads var(--i)). */
const at = (i: number) => ({ "--i": i }) as CSSProperties;

function CopyBody({ eyebrow, title, lead, primary, secondary, onPrimary }: Pick<HeroCopyProps, "eyebrow" | "title" | "lead" | "primary" | "secondary" | "onPrimary">) {
  // Title character indices run across every word, so the 25 ms stagger is continuous.
  let n = 0;
  const words = title.split(" ").map((w) => [...w].map((c) => ({ c, i: n++ })));

  const onPrimaryClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!onPrimary || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onPrimary(primary.href);
  };

  return (
    <>
      <p data-eyebrow="" className={s.eyebrow}>
        <span className={s.srOnly}>{eyebrow}</span>
        <span aria-hidden="true">
          {[...eyebrow].map((c, i) => (
            <span key={i} className={s.tc} data-type-char="" data-pre="type" style={at(i)}>
              {c}
            </span>
          ))}
        </span>
        <span className={s.caret} data-caret="" aria-hidden="true" />
      </p>

      <h1 aria-label={title} className={s.h1}>
        {words.map((word, wi) => (
          <Fragment key={wi}>
            {wi > 0 ? " " : null}
            <span className={s.word} aria-hidden="true">
              {word.map(({ c, i }) => (
                <span key={i} className={s.h1Char} data-h1-char="" data-pre="rise" style={at(i)}>
                  {c}
                </span>
              ))}
            </span>
          </Fragment>
        ))}
      </h1>

      <p data-lead="" data-pre="fade" className={s.lead}>
        {lead}
      </p>

      <div className={s.ctas}>
        <a href={primary.href} download={primary.download} onClick={onPrimaryClick} data-btn="" data-pre="pop" style={at(0)} className={`${s.btn} ${s.btnPrimary}`}>
          <span className={s.roll} data-label={primary.label}>
            <span>{primary.label}</span>
          </span>
          <span className={s.icon} aria-hidden="true">
            <ArrowDown className={s.arrow} />
            <ArrowDown className={s.twinAbove} />
          </span>
        </a>
        {secondary ? (
          <a href={secondary.href} download={secondary.download} data-btn="" data-pre="pop" style={at(1)} className={`${s.btn} ${s.btnSecondary}`}>
            <span className={s.roll} data-label={secondary.label}>
              <span>{secondary.label}</span>
            </span>
            <span className={s.icon} aria-hidden="true">
              <DownloadGlyph dropClass={s.drop} />
            </span>
          </a>
        ) : null}
      </div>
    </>
  );
}

function ArrowDown({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 2.5v10.5M3.5 8.5 8 13l4.5-4.5" />
    </svg>
  );
}

function DownloadGlyph({ dropClass }: { dropClass?: string }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <g className={dropClass}>
        <path d="M8 1.75v8.5M4.25 6.75 8 10.5l3.75-3.75" />
      </g>
      <path d="M2.5 11.5v2h11v-2" />
    </svg>
  );
}
