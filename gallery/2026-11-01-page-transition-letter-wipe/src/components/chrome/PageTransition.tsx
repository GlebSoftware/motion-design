"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { bezier, DUR, EASE, STAGGER, easeAt } from "@/lib/motion";
import { prefersReducedNow, useReducedMotion } from "@/hooks/useMedia";
import { lockScroll } from "./lock";
import { getLenis, scrollToTarget } from "./scroll";
import {
  exhibitCaption,
  hasNavigator,
  letterForPath,
  navigate,
  registerNavigator,
  routeLabel,
  setTransitionLetter,
  takeTransitionLetter,
  transitionHref,
  type NavigateOptions,
} from "./transition";
import { announceBarZone, bandZoneBehind, requestZoneCheck, zoneBehind } from "./zone";
import { contourRing } from "./contours";
import "./chrome.css";

/**
 * PAGE TRANSITION (MOTION_SCRIPT 7). One cut between routes:
 *
 *   0.00 to 0.40  a theater panel wipes in from the left (0.4 s site.quart), a 1 px glow scan edge on
 *                 its leading side. The outgoing page holds perfectly still under it: nothing fades
 *                 before the panel covers it, so no frame ever shows a blank page (round 1 P1).
 *   0.10 to 0.50  the exhibit letter (font-display bold, 64 vh, 1 px glow outline) enters from
 *                 translateX -12 vw, rotateY 24 deg, blur 8 px (site.expo), 100 ms behind the panel;
 *                 non-exhibit routes type their route label in mono, one character per frame.
 *   0.06 to 0.77  eight contour rings draw in around it, innermost first, 30 ms apart (site.quart).
 *   0.40          the cover is complete: the route is pushed (it was prefetched on hover or focus).
 *   hold          while the route is not ready, the hold stays alive: the rings flow outward from
 *                 the letter (one ring spacing per 0.45 s after a 0.4 s ramp; each ring redraws as
 *                 it emerges and fades as it reaches the edge, the terrain's reveal front in 2D), the
 *                 letter pushes 1.0 to 1.02 over 1.2 s (site.quart), and a hairline under the caption
 *                 tracks real readiness: resources the navigation fetches move it toward 0.9, the
 *                 route commit moves it to 1. It follows its target on a 0.08 s lag, never ahead.
 *   reveal        at the commit (plus two frames for paint): incoming content rises 12 px (0.5 s
 *                 site.enter) while the panel wipes out to the right (0.4 s quart, 50 ms behind).
 *                 The rings keep flowing on the panel as it leaves. Warm route: about 0.95 s total.
 *
 * The wipe is two counter-translated layers (an outer mask and an inner panel), so it reads as a
 * clip but runs on the compositor. When the incoming page marks its letter with
 * data-vt="exhibit-letter", the reveal runs through the View Transitions API so the panel letter
 * flies into the ExhibitHeader letter; otherwise it runs on the DOM, which keeps the hold alive.
 * Browser back and forward (and any uncovered route change) run the reveal from a full cover.
 * Reduced motion: the incoming page fades in over 100 ms at its commit. Nothing here can block
 * navigation: every failure path falls through to router.push, and a route that never commits gets
 * a full page load (8 s; 30 s in dev, where a first compile can take that long). WAAPI only.
 *
 * Library copy (motion-design gallery, 2026-11-01), back-saved from the shipped site. Changes: the global
 * store became setTransitionLetter / takeTransitionLetter in transition.ts; the site content became the
 * ROUTES table there; Lenis is optional through ./scroll; the lazy GSAP refresh became a "pt:done" event;
 * one letter tone for every route. Needs Tailwind 4 utilities, `font-display` (Geist: the site's display
 * face has no license file) and `font-mono` (JetBrains Mono). Mount it in app/layout.tsx around the
 * routes: <PageTransition>{children}</PageTransition>.
 */
const TL = {
  wipeIn: DUR.letterWipe,
  letterAt: 0.1, // secondary move, 100 ms behind the panel (motion script 0, RANK: 100 to 200 ms)
  letter: DUR.move,
  ringsAt: 0.06,
  ring: DUR.reveal,
  ringStagger: 0.03,
  coverAt: DUR.letterWipe, // the panel covers at 0.40 s: push here, never earlier
  rise: DUR.reveal,
  wipeOutAt: 0.05,
  wipeOut: DUR.letterWipe,
  push: { to: 1.02, dur: 1.2 }, // hold push (numbers.md: a 1 to 3 percent push keeps a hold alive)
  hardFallbackMs: process.env.NODE_ENV === "development" ? 30000 : 8000,
  crossfade: DUR.reducedCrossfade,
} as const;

/**
 * The ring field: eight seeded contour rings (the loader's survey grammar) between radius 16 and 72
 * (in vmin), equally spaced. Opacity falls from 0.34 at the inside to 0 at the edge, innermost
 * brightest, as in the loader. During the hold the field flows outward and wraps.
 */
const FIELD = { n: 8, rIn: 16, rOut: 72, peak: 0.34, unit: 10, step: 0.45, ramp: 0.4, emerge: 0.12, fadeIn: 0.06 } as const;
const RING_PATHS = Array.from({ length: FIELD.n }, (_, i) => contourRing(4021 + i * 97, FIELD.unit));
/** Progress: each finished resource covers 30 percent of the way to 0.9; the commit takes it to 1. */
const READY = { perResource: 0.3, cap: 0.9, pushed: 0.1, lag: 0.08 } as const;

type Phase = "idle" | "exiting" | "covered" | "revealing";
type VTDoc = Document & {
  startViewTransition?: (cb: () => void | Promise<void>) => { ready: Promise<void>; finished: Promise<void> };
};

/** QA only: ?ptseek=1 freezes the transition for frame-exact stills (qa scripts call window.__ptSeek). */
const seekMode = () => typeof window !== "undefined" && new URLSearchParams(window.location.search).has("ptseek");
const vtSupported = () => typeof document !== "undefined" && typeof (document as VTDoc).startViewTransition === "function";
const ms = (s: number) => s * 1000;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export default function PageTransition({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  const contentRef = useRef<HTMLDivElement>(null);
  const maskRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const edgeInRef = useRef<HTMLDivElement>(null);
  const edgeOutRef = useRef<HTMLDivElement>(null);
  const pushRef = useRef<HTMLDivElement>(null);
  const letterRef = useRef<HTMLSpanElement>(null);
  const routeRef = useRef<HTMLSpanElement>(null);
  const captionRef = useRef<HTMLSpanElement>(null);
  const pathRef = useRef<HTMLSpanElement>(null);
  const horizonRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const ringsRef = useRef<SVGSVGElement>(null);
  // The panel's ring field (about 12 KB of path data) is drawn only after hydration: the panel is
  // hidden until a route change, so the server HTML of every page skips it (Gleb, 2026-10-26).
  const [rings, setRings] = useState(false);
  useEffect(() => setRings(true), []);

  const st = useRef({
    phase: "idle" as Phase,
    href: "",
    replace: false,
    t0: 0,
    committed: false,
    commitAt: 0,
    timers: [] as number[],
    anims: [] as Animation[],
    release: null as null | (() => void),
    raf: 0,
    last: 0,
    shown: 0,
    target: 0,
    po: null as PerformanceObserver | null,
    unitPx: 0.1,
  });
  const lastPath = useRef(pathname);

  const clearTimers = () => {
    st.current.timers.forEach((t) => window.clearTimeout(t));
    st.current.timers = [];
  };
  const stopAnims = () => {
    st.current.anims.forEach((a) => {
      try {
        a.cancel();
      } catch {}
    });
    st.current.anims = [];
  };
  const later = (delay: number, fn: () => void) => st.current.timers.push(window.setTimeout(fn, delay));
  const run = (el: Element | null | undefined, keyframes: Keyframe[], opts: KeyframeAnimationOptions) => {
    if (!el) return null;
    const a = el.animate(keyframes, { fill: "both", ...opts });
    st.current.anims.push(a);
    return a;
  };

  /* ---------- the ring field and the readiness hairline, one frame loop while the panel is up ---------- */
  const paintField = (t: number) => {
    const paths = ringsRef.current?.children;
    if (!paths) return;
    const s = st.current;
    const h = Math.max(0, t - TL.coverAt);
    // Accelerate into the flow over the ramp, then one ring spacing per step.
    const phase = (h < FIELD.ramp ? (h * h) / (2 * FIELD.ramp) : h - FIELD.ramp / 2) / FIELD.step;
    for (let i = 0; i < paths.length; i++) {
      const p = paths[i] as SVGPathElement;
      const pos = i + phase;
      const lap = Math.floor(pos / FIELD.n);
      const u = (pos - lap * FIELD.n) / FIELD.n;
      const r = FIELD.rIn + u * (FIELD.rOut - FIELD.rIn);
      const k = r / FIELD.unit;
      const draw = lap === 0 ? easeAt(EASE.quart, clamp01((t - TL.ringsAt - i * TL.ringStagger) / TL.ring)) : clamp01(u / FIELD.emerge);
      const fade = lap === 0 ? 1 : clamp01(u / FIELD.fadeIn);
      p.setAttribute("transform", `scale(${k.toFixed(4)})`);
      p.setAttribute("stroke-width", (s.unitPx / k).toFixed(5));
      p.setAttribute("stroke-opacity", (FIELD.peak * (1 - u) * fade).toFixed(3));
      p.style.strokeDashoffset = (1 - draw).toFixed(4);
    }
  };

  const paintReady = (dt: number) => {
    const s = st.current;
    s.shown += (s.target - s.shown) * (1 - Math.exp(-dt / READY.lag));
    if (s.target - s.shown < 0.002) s.shown = s.target;
    if (fillRef.current) fillRef.current.style.transform = `scaleX(${s.shown.toFixed(4)})`;
  };

  const tick = (now: number) => {
    const s = st.current;
    s.raf = 0;
    if (s.phase === "idle") return;
    const dt = Math.min(0.1, Math.max(0, (now - (s.last || now)) / 1000));
    s.last = now;
    paintField((now - s.t0) / 1000);
    paintReady(dt);
    s.raf = requestAnimationFrame(tick);
  };
  const startLoop = () => {
    const s = st.current;
    if (!s.raf) {
      s.last = 0;
      s.raf = requestAnimationFrame(tick);
    }
  };

  /** Real readiness: resources the navigation fetches, then the commit. */
  const watchReadiness = () => {
    const s = st.current;
    s.target = 0;
    s.shown = 0;
    if (fillRef.current) fillRef.current.style.transform = "scaleX(0)";
    try {
      s.po?.disconnect();
      const t0 = performance.now();
      s.po = new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          if (e.startTime + e.duration < t0) continue;
          s.target = Math.max(s.target, s.target + (READY.cap - s.target) * READY.perResource);
        }
      });
      s.po.observe({ type: "resource", buffered: false });
    } catch {
      s.po = null;
    }
  };
  const markReady = (v: number) => {
    const s = st.current;
    s.target = Math.max(s.target, v);
    if (v >= 1) {
      s.po?.disconnect();
      s.po = null;
    }
  };

  /* ---------- panel state, set imperatively so it also works inside layout effects ---------- */
  const fillPanel = (path: string, letter: string | null) => {
    const L = letterRef.current, R = routeRef.current, C = captionRef.current, P = pathRef.current;
    if (!L || !R || !C || !P) return;
    if (letter) {
      L.textContent = letter;
      L.style.display = "";
      // One tone for every letter. A destination whose header letter is drawn in another color takes that
      // color here too, so the match cut lands on it (the site gave one exhibit a muted gray letter).
      L.style.color = "rgba(46, 134, 193, 0.07)";
      L.style.setProperty("-webkit-text-stroke", "1px #2e86c1");
      R.style.display = "none";
      C.textContent = exhibitCaption(letter);
      P.textContent = path;
    } else {
      L.style.display = "none";
      R.style.display = "";
      R.replaceChildren(
        ...Array.from(routeLabel(path)).map((ch) => {
          const span = document.createElement("span");
          span.textContent = ch;
          return span;
        }),
      );
      C.textContent = path;
      P.textContent = "";
    }
  };

  /** The fully covering frame: what every reveal starts from. */
  const setCovered = () => {
    const mask = maskRef.current, inner = innerRef.current, L = letterRef.current, R = routeRef.current;
    if (!mask || !inner) return;
    mask.style.visibility = "visible";
    mask.style.pointerEvents = "auto";
    mask.style.transform = "translateX(0%)";
    inner.style.transform = "translateX(0%)";
    if (L) {
      L.style.transform = "none";
      L.style.filter = "none";
      L.style.opacity = "1";
    }
    R?.querySelectorAll("span").forEach((s) => (s.style.opacity = "1"));
    if (horizonRef.current) horizonRef.current.style.transform = "scaleX(1)";
    if (trackRef.current) trackRef.current.style.transform = "scaleX(1)";
    if (edgeInRef.current) edgeInRef.current.style.opacity = "0";
  };

  const hidePanel = () => {
    const mask = maskRef.current, inner = innerRef.current, L = letterRef.current, R = routeRef.current;
    if (mask) {
      mask.style.visibility = "hidden";
      mask.style.pointerEvents = "none";
      mask.style.transform = "translateX(-100%)";
    }
    if (inner) inner.style.transform = "translateX(100%)";
    if (L) {
      L.style.opacity = "0";
      L.style.transform = "";
      L.style.filter = "";
    }
    R?.querySelectorAll("span").forEach((s) => (s.style.opacity = "0"));
    if (pushRef.current) pushRef.current.style.transform = "";
    if (horizonRef.current) horizonRef.current.style.transform = "scaleX(0)";
    if (trackRef.current) trackRef.current.style.transform = "scaleX(0)";
    if (fillRef.current) fillRef.current.style.transform = "scaleX(0)";
    if (edgeInRef.current) edgeInRef.current.style.opacity = "1";
    if (edgeOutRef.current) edgeOutRef.current.style.opacity = "0";
  };

  const resetScroll = () => {
    const hash = window.location.hash;
    if (hash && document.getElementById(decodeURIComponent(hash.slice(1)))) return;
    getLenis()?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  };

  const focusMain = () => {
    const target = document.querySelector<HTMLElement>("#main h1") ?? document.getElementById("main");
    if (!target) return;
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  };

  const refreshScroll = () => {
    // Scroll-driven code re-measures here: a project on GSAP listens for "pt:done" and calls
    // ScrollTrigger.refresh() (the site imported GSAP lazily for it, so the layout chunk never carried GSAP).
    window.dispatchEvent(new Event("pt:done"));
  };

  const finish = () => {
    const s = st.current;
    s.phase = "idle";
    if (s.raf) cancelAnimationFrame(s.raf);
    s.raf = 0;
    s.po?.disconnect();
    s.po = null;
    clearTimers();
    hidePanel();
    stopAnims();
    const content = contentRef.current;
    if (content) {
      content.style.opacity = "";
      content.style.transform = "";
    }
    document.documentElement.classList.remove("pt-active", "pt-vt", "pt-vt-old", "pt-vt-new", "pt-vt-morph");
    document.documentElement.style.removeProperty("--pt-under");
    document.body.style.backgroundColor = "";
    s.release?.();
    s.release = null;
    const hash = window.location.hash;
    const hashTarget = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    if (hashTarget) scrollToTarget(hashTarget);
    refreshScroll();
    requestZoneCheck();
    if (!hashTarget) focusMain();
  };

  const push = (href: string, replace = false) => {
    try {
      if (replace) router.replace(href, { scroll: false });
      else router.push(href, { scroll: false });
    } catch {
      window.location.assign(href);
    }
  };

  /* ---------- reveal ---------- */
  const skipList = () => [document.querySelector("[data-topbar]"), maskRef.current];

  /** The color under the incoming page's top edge: what shows through while it rises 12 px. */
  const underColor = () =>
    zoneBehind(window.innerWidth / 2, 96, skipList()) === "theater" ? "#0b1b2e" : getComputedStyle(document.body).backgroundColor;

  /** Give the TopBar the incoming page's zone (the section under its line) before the curtain uncovers it. */
  const presetBarZone = () => announceBarZone(bandZoneBehind(window.innerWidth < 768 ? 28 : 36, skipList()));

  const domReveal = () => {
    const content = contentRef.current, mask = maskRef.current, inner = innerRef.current;
    if (!content || !mask || !inner) return finish();
    document.body.style.backgroundColor = underColor();
    if (edgeOutRef.current) edgeOutRef.current.style.opacity = "1";
    const wipe = { duration: ms(TL.wipeOut), delay: ms(TL.wipeOutAt), easing: bezier(EASE.quart) };
    // The incoming page is opaque from its first frame: it rises out from under the curtain, it never fades in.
    const a = run(content, [{ transform: "translateY(12px)" }, { transform: "translateY(0px)" }], { duration: ms(TL.rise), easing: bezier(EASE.enter) });
    const m = run(mask, [{ transform: "translateX(0%)" }, { transform: "translateX(100%)" }], wipe);
    const i = run(inner, [{ transform: "translateX(0%)" }, { transform: "translateX(-100%)" }], wipe);
    let done = false;
    const end = () => {
      if (done) return;
      done = true;
      finish();
    };
    Promise.all([a?.finished, m?.finished, i?.finished]).then(end, end);
    later(ms(TL.rise + TL.wipeOutAt + 0.4), end);
  };

  const vtReveal = () => {
    const html = document.documentElement;
    const doc = document as VTDoc;
    const vw = window.innerWidth;
    html.style.setProperty("--pt-under", underColor());
    html.classList.add("pt-vt", "pt-vt-old", "pt-vt-morph");
    const t = doc.startViewTransition!(() => {
      hidePanel();
      html.classList.remove("pt-vt-old");
      html.classList.add("pt-vt-new");
    });
    t.ready
      .then(() => {
        const pseudo = (pseudoElement: string, keyframes: Keyframe[], opts: KeyframeAnimationOptions) =>
          html.animate(keyframes, { ...opts, pseudoElement, fill: "both" });
        pseudo("::view-transition-new(root)", [{ transform: "translateY(12px)" }, { transform: "translateY(0px)" }], {
          duration: ms(TL.rise),
          easing: bezier(EASE.enter),
        });
        // Compositor wipe: the clipping group slides right while its image counter-slides left,
        // so the curtain's content holds still and only its trailing side travels.
        const wipe = { duration: ms(TL.wipeOut), delay: ms(TL.wipeOutAt), easing: bezier(EASE.quart) };
        pseudo("::view-transition-group(pt-panel)", [{ transform: "translateX(0px)" }, { transform: `translateX(${vw}px)` }], wipe);
        pseudo("::view-transition-old(pt-panel)", [{ transform: "translateX(0px)" }, { transform: `translateX(${-vw}px)` }], wipe);
        pseudo("::view-transition-old(pt-edge)", [{ transform: "translateX(0px)" }, { transform: `translateX(${vw}px)` }], wipe);
      })
      .catch(() => {});
    t.finished.then(finish, finish);
  };

  const reveal = () => {
    const s = st.current;
    if (s.phase !== "covered") return;
    s.phase = "revealing";
    setCovered();
    presetBarZone();
    const letterMode = letterRef.current?.style.display !== "none";
    const morph = letterMode && !!document.querySelector('[data-vt="exhibit-letter"]');
    if (morph && vtSupported()) {
      try {
        if (edgeOutRef.current) edgeOutRef.current.style.opacity = "1";
        vtReveal();
        return;
      } catch {
        document.documentElement.classList.remove("pt-vt", "pt-vt-old", "pt-vt-new", "pt-vt-morph");
      }
    }
    domReveal();
  };

  const maybeReveal = () => {
    const s = st.current;
    if (s.phase !== "covered" || !s.committed) return;
    // A commit this recent may not have painted under the panel yet: give it two frames.
    const fresh = performance.now() - s.commitAt < 40;
    if (fresh) requestAnimationFrame(() => requestAnimationFrame(reveal));
    else reveal();
  };

  /* ---------- exit ---------- */
  const exit = (href: string, letter: string | null, replace: boolean) => {
    const s = st.current;
    const mask = maskRef.current, inner = innerRef.current, L = letterRef.current, R = routeRef.current;
    if (!mask || !inner || !L || !R) {
      push(href, replace);
      return;
    }
    const path = new URL(href, window.location.href).pathname;
    s.phase = "exiting";
    s.href = href;
    s.replace = replace;
    s.t0 = performance.now();
    s.committed = false;

    // Round 2 director (live latency): the compositor wipe is the first thing committed; the panel
    // text, the scroll lock and the readiness observer follow it in the same task.
    mask.style.visibility = "visible";
    mask.style.pointerEvents = "auto";
    if (edgeInRef.current) edgeInRef.current.style.opacity = "1";
    const wipe = { duration: ms(TL.wipeIn), easing: bezier(EASE.quart) };
    // Transform, opacity, and filter only: the compositor runs them.
    run(mask, [{ transform: "translateX(-100%)" }, { transform: "translateX(0%)" }], wipe);
    run(inner, [{ transform: "translateX(100%)" }, { transform: "translateX(0%)" }], wipe);
    fillPanel(path, letter);
    s.release = lockScroll();
    document.documentElement.classList.add("pt-active");
    watchReadiness();
    const second = { duration: ms(TL.letter), delay: ms(TL.letterAt), easing: bezier(EASE.expo) };
    run(horizonRef.current, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], second);
    run(trackRef.current, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { ...second, duration: ms(DUR.reveal) });
    if (letter) {
      run(
        L,
        [
          { transform: "translateX(-12vw) rotateY(24deg)", filter: "blur(8px)", opacity: 0 },
          { transform: "translateX(0vw) rotateY(0deg)", filter: "blur(0px)", opacity: 1 },
        ],
        second,
      );
    } else {
      // One character per frame (the eyebrow grammar).
      R.querySelectorAll("span").forEach((span, i) => {
        run(span, [{ opacity: 0 }, { opacity: 1 }], { duration: 1, delay: ms(TL.letterAt + 0.04 + i * STAGGER.frame) });
      });
    }
    if (seekMode()) {
      // QA (?ptseek=1): frame-exact stills through window.__ptSeek. Nothing is pushed.
      run(pushRef.current, [{ transform: "scale(1)" }, { transform: `scale(${TL.push.to})` }], {
        duration: ms(TL.push.dur),
        delay: ms(TL.coverAt),
        easing: bezier(EASE.quart),
      });
      s.anims.forEach((a) => a.pause());
      s.po?.disconnect();
      seekTo(0);
      return;
    }
    startLoop();

    // The cover is complete: push the current target (a retarget during the wipe replaced s.href).
    later(ms(TL.coverAt), () => {
      if (s.phase !== "exiting") return;
      s.phase = "covered";
      if (edgeInRef.current) edgeInRef.current.style.opacity = "0";
      // The hold's push: 1.0 to 1.02 over 1.2 s, under the letter's own entrance transform.
      run(pushRef.current, [{ transform: "scale(1)" }, { transform: `scale(${TL.push.to})` }], {
        duration: ms(TL.push.dur),
        easing: bezier(EASE.quart),
      });
      markReady(READY.pushed);
      push(s.href, s.replace);
      maybeReveal();
    });
    later(TL.hardFallbackMs, () => {
      if (!s.committed && (s.phase === "exiting" || s.phase === "covered")) window.location.assign(s.href);
    });
  };

  /* ---------- QA seek (?ptseek=1), the loader's __ldrSeek pattern ----------
     __ptSeek(t): the exit and the hold at t seconds after the click (readiness modeled as a slow
     trickle, since nothing loads). __ptRevealSeek(t, hold): the reveal t seconds in, after a hold. */
  const seekTo = (t: number) => {
    const s = st.current;
    s.anims.forEach((a) => {
      a.pause();
      a.currentTime = ms(t);
    });
    paintField(t);
    s.shown = t < TL.coverAt ? 0 : Math.min(READY.cap, READY.pushed + (t - TL.coverAt) * 0.35);
    if (fillRef.current) fillRef.current.style.transform = `scaleX(${s.shown.toFixed(4)})`;
    if (edgeInRef.current) edgeInRef.current.style.opacity = t < TL.coverAt ? "1" : "0";
  };
  const revealSeek = useRef<Animation[] | null>(null);
  const seekReveal = (t: number, hold: number) => {
    const s = st.current;
    const content = contentRef.current, mask = maskRef.current, inner = innerRef.current;
    if (!content || !mask || !inner) return;
    if (!revealSeek.current) {
      const wipe = { duration: ms(TL.wipeOut), delay: ms(TL.wipeOutAt), easing: bezier(EASE.quart), fill: "both" as const };
      revealSeek.current = [
        content.animate([{ transform: "translateY(12px)" }, { transform: "translateY(0px)" }], { duration: ms(TL.rise), easing: bezier(EASE.enter), fill: "both" }),
        mask.animate([{ transform: "translateX(0%)" }, { transform: "translateX(100%)" }], wipe),
        inner.animate([{ transform: "translateX(0%)" }, { transform: "translateX(-100%)" }], wipe),
      ];
      s.anims.push(...revealSeek.current);
      if (edgeOutRef.current) edgeOutRef.current.style.opacity = "1";
      document.body.style.backgroundColor = underColor();
    }
    seekTo(TL.coverAt + hold + t);
    revealSeek.current.forEach((a) => {
      a.pause();
      a.currentTime = ms(t);
    });
    s.shown = 1;
    if (fillRef.current) fillRef.current.style.transform = "scaleX(1)";
  };
  useEffect(() => {
    if (!seekMode()) return;
    const w = window as Window & { __ptSeek?: (t: number) => void; __ptRevealSeek?: (t: number, hold?: number) => void };
    w.__ptSeek = (t) => seekTo(t);
    w.__ptRevealSeek = (t, hold = 0.6) => seekReveal(t, hold);
    return () => {
      delete w.__ptSeek;
      delete w.__ptRevealSeek;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- reduced motion: a 100 ms crossfade ----------
     The route is pushed at once and the incoming page fades in over 100 ms at its commit (see
     the layout effect). No View Transition here: reduced motion must never wait on motion. */
  const crossfadeIn = () => {
    const content = contentRef.current;
    if (!content) return;
    content.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms(TL.crossfade), easing: "linear" });
    requestZoneCheck();
    focusMain();
  };

  /* ---------- the navigator ---------- */
  const start = useCallback(
    (href: string, opts?: NavigateOptions) => {
      const s = st.current;
      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) {
        window.location.assign(href);
        return;
      }
      const target = url.pathname + url.search + url.hash;
      const replace = !!opts?.replace;
      if (url.pathname === window.location.pathname) {
        // Same page: update the URL and glide to the hash target.
        push(target, replace);
        if (url.hash) {
          const el = document.getElementById(decodeURIComponent(url.hash.slice(1)));
          if (el) scrollToTarget(el);
        }
        return;
      }
      const pending = takeTransitionLetter();
      const letter = (opts?.letter || pending || letterForPath(url.pathname))?.toUpperCase() ?? null;
      // The prefetch waits one frame, after the wipe has started (round 2: it delayed the first panel pixel).
      const prefetch = () =>
        requestAnimationFrame(() => {
          try {
            router.prefetch(target);
          } catch {}
        });
      if (s.phase !== "idle") {
        // Already mid-transition: retarget. The newest destination wins; before the cover it waits
        // for the cover (nothing may commit uncovered), after it goes at once.
        s.href = target;
        s.replace = replace;
        prefetch();
        if (s.phase !== "exiting") push(target, replace);
        return;
      }
      if (reducedRef.current || prefersReducedNow()) {
        push(target, replace);
        return;
      }
      try {
        exit(target, letter, replace);
        prefetch();
      } catch {
        clearTimers();
        stopAnims();
        hidePanel();
        document.documentElement.classList.remove("pt-active");
        s.release?.();
        s.release = null;
        s.phase = "idle";
        push(target, replace);
      }
    },
    // The helpers read refs only; `router` is the one value that can change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [router],
  );

  useEffect(() => {
    registerNavigator(start);
    return () => registerNavigator(null);
  }, [start]);

  /* Every plain click on an internal route link runs the transition, whoever rendered the link.
     Capture phase on document runs before React's root listener, so preventDefault here makes
     next/link skip its own navigation while the link's own onClick (TransitionLink setting the
     letter, a card closing a menu) still runs. A handler that calls preventDefault itself
     keeps the click: the patched method records it and the transition stands down.
     Pointer over and keyboard focus on a route link prefetch it, so the hold rarely happens. */
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement)) return;
      const href = transitionHref(a);
      if (!href) return;
      e.preventDefault();
      let othersPrevented = false;
      try {
        Object.defineProperty(e, "preventDefault", {
          configurable: true,
          value: () => {
            othersPrevented = true;
          },
        });
      } catch {}
      const letter = a.getAttribute("data-pt-letter");
      const replace = a.hasAttribute("data-pt-replace");
      window.setTimeout(() => {
        if (!othersPrevented) start(href, { letter, replace });
      }, 0);
    };
    const warmed = new Set<string>();
    const onIntent = (e: Event) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement)) return;
      const href = transitionHref(a);
      if (!href || warmed.has(href)) return;
      warmed.add(href);
      try {
        router.prefetch(href);
      } catch {}
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("pointerover", onIntent, { capture: true, passive: true });
    document.addEventListener("focusin", onIntent, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("pointerover", onIntent, true);
      document.removeEventListener("focusin", onIntent, true);
    };
  }, [start, router]);

  /* The commit: runs before paint on every pathname change, including browser back and forward. */
  useLayoutEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    const s = st.current;
    resetScroll();
    if (s.phase === "exiting" || s.phase === "covered") {
      s.committed = true;
      s.commitAt = performance.now();
      markReady(1);
      maybeReveal();
      return;
    }
    if (s.phase === "revealing") return;
    // Uncovered route change (browser back or forward, or router.push from code).
    if (reducedRef.current || prefersReducedNow()) {
      crossfadeIn();
      return;
    }
    fillPanel(pathname, letterForPath(pathname));
    s.t0 = performance.now() - ms(TL.coverAt + TL.ring);
    setCovered();
    s.release = lockScroll();
    document.documentElement.classList.add("pt-active");
    s.phase = "covered";
    s.committed = true;
    s.commitAt = performance.now();
    s.target = 1;
    s.shown = 1;
    paintField(TL.coverAt + TL.ring);
    startLoop();
    requestAnimationFrame(reveal);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  /* Ring strokes stay 1 px: the SVG spans 100 vmin for a 100-unit viewBox. (non-scaling-stroke
     would break the pathLength dashes that draw the rings.) */
  useEffect(() => {
    const set = () => {
      st.current.unitPx = 100 / Math.max(1, Math.min(window.innerWidth, window.innerHeight));
    };
    set();
    window.addEventListener("resize", set);
    return () => window.removeEventListener("resize", set);
  }, []);

  useEffect(
    () => () => {
      const s = st.current;
      clearTimers();
      stopAnims();
      if (s.raf) cancelAnimationFrame(s.raf);
      s.po?.disconnect();
      s.release?.();
    },
    [],
  );

  return (
    <>
      <div ref={contentRef} data-pt-content="">
        {children}
      </div>

      {/* The theater panel: an outer mask and a counter-translated inner layer. Decorative: Next's
          route announcer reads the new page title. */}
      <div
        ref={maskRef}
        data-pt-panel=""
        aria-hidden="true"
        className="fixed inset-0 z-[90] overflow-hidden"
        style={{ visibility: "hidden", pointerEvents: "none", transform: "translateX(-100%)" }}
      >
        <div ref={innerRef} className="theater absolute inset-0" style={{ background: "#0b1b2e", transform: "translateX(100%)" }}>
          <svg
            ref={ringsRef}
            className="absolute left-1/2 top-1/2 h-[100vmin] w-[100vmin] -translate-x-1/2 -translate-y-1/2 overflow-visible"
            viewBox="-50 -50 100 100"
            fill="none"
          >
            {(rings ? RING_PATHS : []).map((d, i) => (
              <path key={i} d={d} pathLength={1} stroke="#2e86c1" strokeOpacity={0} strokeWidth={0.1} strokeDasharray="1 1" style={{ strokeDashoffset: 1 }} />
            ))}
          </svg>
          <div
            ref={horizonRef}
            className="absolute left-[18vw] right-[18vw] top-1/2 h-px origin-center"
            style={{ background: "#1f3a5a", transform: "scaleX(0)" }}
          />
          <div ref={pushRef} className="absolute inset-0 flex items-center justify-center" style={{ perspective: "1200px" }}>
            <span
              ref={letterRef}
              data-pt-letter=""
              className="block select-none font-display font-bold leading-none"
              style={{
                // 64 vh (motion script 7), capped at 96 vw so a portrait phone shows the whole letter.
                fontSize: "min(64vh, 96vw)",
                color: "rgba(46, 134, 193, 0.07)",
                WebkitTextStroke: "1px #2e86c1",
                opacity: 0,
                transformOrigin: "50% 55%",
              }}
            />
            <span
              ref={routeRef}
              className="flex select-none font-mono uppercase [&>span]:opacity-0"
              style={{ display: "none", fontSize: "clamp(3rem, 10vw, 9rem)", letterSpacing: "0.06em", lineHeight: 1, color: "#e8eef4" }}
            />
          </div>
          <div className="absolute inset-x-5 bottom-8 md:inset-x-20 md:bottom-12">
            {/* Readiness: a 1 px track in the theater line color, filled in glow as the route gets ready. */}
            <div className="relative mb-3 h-px">
              <div ref={trackRef} className="absolute inset-0 origin-left" style={{ background: "#1f3a5a", transform: "scaleX(0)" }} />
              <div ref={fillRef} className="absolute inset-0 origin-left" style={{ background: "#2e86c1", transform: "scaleX(0)" }} />
            </div>
            <div className="flex items-end justify-between gap-6 font-mono text-[12px] uppercase leading-[18px] tracking-[0.12em] text-[#9fb3c8]">
              <span ref={captionRef} />
              <span ref={pathRef} className="normal-case tracking-normal" />
            </div>
          </div>
        </div>
        {/* Scan edges: the leading side on the way in, the trailing side on the way out. */}
        <div ref={edgeInRef} className="absolute right-0 top-0 h-full w-px" style={{ background: "#2e86c1" }} />
        <div ref={edgeOutRef} data-pt-edge="" className="absolute left-0 top-0 h-full w-px" style={{ background: "#2e86c1", opacity: 0 }} />
      </div>
    </>
  );
}

/**
 * A next/link Link that names the exhibit letter for the next wipe. Plain clicks are taken over
 * by PageTransition's capture listener (which reads data-pt-letter); this handler also sets the
 * pending letter (setTransitionLetter) and covers the case where that listener is not mounted.
 */
export function TransitionLink({ letter, onClick, ...props }: ComponentProps<typeof Link> & { letter?: string }) {
  return (
    <Link
      {...props}
      data-pt-letter={letter}
      onClick={(e) => {
        onClick?.(e);
        if (letter) setTransitionLetter(letter);
        if (e.defaultPrevented || !hasNavigator()) return;
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const href = transitionHref(e.currentTarget);
        if (!href) return;
        e.preventDefault();
        navigate(href, { letter });
      }}
    />
  );
}
