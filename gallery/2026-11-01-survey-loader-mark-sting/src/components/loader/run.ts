/**
 * The loader's client half, loaded only on a loader visit (Loader.tsx imports it on demand).
 * CSS has drawn the survey since the first paint; this adds the exit, the curtain and skip.
 * Web Animations on transform and opacity run on the compositor, so the glide and the curtain
 * stay at full frame rate while hydration and the hero's own chunks keep the main thread busy.
 *
 * The exit resolves the survey into the mark (src/lib/mark.ts). When the page has a square
 * `[data-mark-slot]` element in view (the hero's own mark, drawn with the same strokes), the loader's
 * mark glides onto its exact pixels, holds still while the panes part, and fades onto it. Without a
 * slot it lands at the viewport center and rides down with the lower pane.
 *
 * The page talks to the loader through the DOM (no store, so a server layout can render <Loader />):
 *   progress  a page with real loading to wait for puts `data-loader-reports` on any element in the server
 *             HTML and writes `document.documentElement.dataset.loaderProgress = String(p)` (0 to 1) as it
 *             loads (fonts, data, its first frame). Without that element, fonts.ready is the progress.
 *             The followed value (a damped lag that never leads real progress) is on the overlay as --ldr-p.
 *   open      when the curtain starts, `html[data-loader-end]` reads "mark" or "curtain" and window gets a
 *             `loader:open` event (detail { end }): start the hero's intro there. A hero that mounts later
 *             checks `html[data-loader]` first ("off" or "done" means start at once).
 *   done      `html[data-loader]` turns "done" when the curtain lands (Loader.module.css hides the overlay).
 */
import { bezier, EASE, easeAt } from "@/lib/motion";
import { CIRCLE_RING, markTargets, RINGS, RISER, TILT, toPathFine, type Pt } from "./geometry";

export type LoaderEnd = "mark" | "curtain";

// Seconds on the overlay's own clock (0 = its first painted frame). The overlay holds the page 1.4 s at
// most, and the exit starts as soon as the page reports it is ready.
const CAP = 1.4; // the overlay is gone by 1.4 s whatever loading does
const SKIP = 0.3; // any key, click, touch or wheel: straight to a 0.3 s curtain
const MIN_EXIT = 0.64; // the last plate lands at 0.08 + 8 * 0.03 + 0.32 = 0.64 s
/** Exit shots, seconds from the exit start. */
const X = {
  collapse: 0.13, // plates drop to one plane while the camera turns square on to the mark (quart)
  morph: 0.09, // each contour converges on the hexagon (the base contour on the circle), summit first, 4 ms apart (quart)
  stagger: 0.004,
  glide: 0.25, // the model slides from the viewport center to the mark's slot, landing as the ink lands (quart)
  hz: 0.1, // the horizon fades as the camera leaves the ground plane (exit curve)
  ink: 0.12, // the strokes ink over the hexagon from their starts, the G with its bar first, the A 20 ms later (expo)
  inkStagger: 0.02,
  rings: 0.1, // the contours fade under the ink, so the G's opening clears (expo)
  hold: 0.24, // one held beat: a single pop, scale 1.0 to 1.04 to 1.0 (back)
  pop: 0.022,
  curtain: 0.28, // the panes part along the horizon (quart)
  curtainDur: 0.34,
  // Landed on a slot: the mark fades over the curtain's last 0.18 s onto the page's mark under it (exit curve).
  handoff: 0.16,
  handoffDur: 0.18,
};
const EXIT = X.curtain + X.curtainDur; // 0.62 s
const MAX_RATE = 1.6; // a late exit runs at most 1.6x to land on the cap
const MARGIN = 0.03; // the curtain lands this long before the CSS cap hides the overlay
/** Waiting on progress ends here, 3 frames before the latest exit that still fits the cap at 1.6x. */
const LATEST = CAP - MARGIN - EXIT / MAX_RATE - 0.05; // 0.93 s
const W = 16; // rad/s: a critically damped follower trails a ramp by 2 / W = 0.125 s
const SCROLL_KEYS = [" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"];
/** The mark's circumradius at the viewport center, as a share of the viewport height (Loader.module.css --mkd, --mkp x 0.44). */
const CENTER_R_VH = { desktop: 0.23325, phone: 0.1555 } as const;
const deg = (n: number) => `${n}deg`;

/** performance.now() in seconds at the overlay's first styled frame. Module scope survives Strict Mode re-runs. */
let origin: number | null = null;

type Frame = { cx: number; cy: number; R: number; box: number; slot: boolean };

export function run(root: HTMLElement, gone: () => void) {
  const html = document.documentElement;
  const now = () => performance.now() / 1000;
  if (origin === null) {
    // Hydrated before the first frame: start the CSS clock now (getAnimations flushes style).
    if (!root.hasAttribute("data-go")) root.setAttribute("data-go", "");
    const t = root.getAnimations()[0]?.currentTime;
    origin = now() - (typeof t === "number" ? t / 1000 : 0);
  }
  const clock = () => now() - (origin ?? 0);
  const handOff = (end: LoaderEnd) => {
    html.dataset.loaderEnd = end;
    window.dispatchEvent(new CustomEvent("loader:open", { detail: { end } }));
  };
  // Teardown runs on finish as well as on unmount: the component stays mounted (it renders null),
  // and a non-passive wheel listener left on window would cost every scroll for the session.
  const stops: (() => void)[] = [];
  const finish = () => {
    stops.splice(0).forEach((f) => f());
    html.dataset.loader = "done";
    gone();
  };
  const t0 = clock();
  const seekMode = process.env.NODE_ENV !== "production" && location.search.includes("ldrseek");
  // A late start (the gate's data-late): the CSS curtain opened at once and the overlay is gone at SKIP.
  const late = root.hasAttribute("data-late");
  if ((late || t0 >= CAP - SKIP) && !seekMode) {
    // Hydrated late, or started late: the CSS curtain is already opening. Let it finish.
    handOff("curtain");
    const id = window.setTimeout(finish, Math.max(0, (late ? SKIP : CAP) - t0) * 1000 + 50);
    return () => window.clearTimeout(id);
  }

  const all = <T extends Element>(k: string) => Array.from(root.querySelectorAll<T>(`[data-ldr="${k}"]`));
  const one = (k: string) => all<HTMLElement>(k)[0] as HTMLElement;
  const [tilt, orbit, glide, cam, stage, up, dn, bd, con] = ["tilt", "orbit", "glide", "cam", "stage", "up", "dn", "bd", "con"].map(one) as HTMLElement[];
  const layers = all<SVGSVGElement>("layer");
  const plates = all<SVGPathElement>("ring");
  const inks = all<SVGPathElement>("ink");
  const horizons = all<HTMLElement>("hz");
  const fit = () => root.style.setProperty("--ldr-px", String(100 / Math.min(root.clientWidth, root.clientHeight)));
  fit();

  const opt = (at: number, delay: number, dur: number, ease?: keyof typeof EASE): KeyframeAnimationOptions => ({
    delay: (at + delay) * 1000,
    duration: dur * 1000,
    easing: ease ? bezier(EASE[ease]) : "linear",
    fill: "forwards",
  });

  // Where the mark lands: the page's square [data-mark-slot] box (the hero's own mark) while it sits on its
  // place, else the viewport center at the CSS default size.
  const markFrame = (cw: number, ch: number): Frame => {
    const R = (cw < 768 ? CENTER_R_VH.phone : CENTER_R_VH.desktop) * ch;
    const center: Frame = { cx: cw / 2, cy: ch / 2, R, box: R / 0.44, slot: false };
    const r = document.querySelector("[data-mark-slot]")?.getBoundingClientRect();
    if (!r || r.width < 8 || Math.abs(r.width - r.height) > 1) return center;
    // A scrolled page (the slot off its place) keeps the center.
    if (r.top < -0.25 * r.height || r.bottom > ch + 0.25 * r.height) return center;
    return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, R: r.width * 0.44, box: r.width, slot: true };
  };
  // The morph targets, per ring, in u about the model's origin: built from the mark's frame at the exit.
  let targets: Pt[][] = [];
  // The payoff, starting `at` seconds from now: collapse, glide, ink, hold.
  const buildExit = (at: number, f: Frame) => {
    const cw = root.clientWidth;
    const ch = root.clientHeight;
    const u = (Math.min(cw, ch) / 100) * (Number(getComputedStyle(stage!).getPropertyValue("--us")) || 1);
    stage!.style.setProperty("--mk", `${f.box.toFixed(2)}px`);
    const { hex, circle } = markTargets(f.R / u);
    targets = plates.map((el) => (Number(el.dataset.i) === CIRCLE_RING ? circle : hex));
    const A: Animation[] = [
      tilt!.animate([{ transform: `rotateY(0deg) rotateX(${deg(TILT)})` }, { transform: "rotateY(0deg) rotateX(0deg)" }], opt(at, 0, X.collapse, "quart")),
      // From wherever the CSS orbit is (implicit first keyframe) to square on.
      orbit!.animate({ transform: "rotateZ(0deg)" }, opt(at, 0, X.collapse, "quart")),
      glide!.animate(
        [{ transform: "translate(0px, 0px)" }, { transform: `translate(${(f.cx - cw / 2).toFixed(2)}px, ${(f.cy - ch / 2).toFixed(2)}px)` }],
        opt(at, 0, X.glide, "quart"),
      ),
      cam!.animate(
        [{ transform: "scale(1)", easing: bezier(EASE.back) }, { transform: "scale(1.04)", easing: bezier(EASE.back) }, { transform: "scale(1)" }],
        opt(at, X.hold, 2 * X.pop),
      ),
      con!.animate([{ opacity: 0 }, { opacity: 1 }], opt(at, X.collapse, X.ink, "expo")),
    ];
    horizons.forEach((el) => A.push(el.animate([{ opacity: 1 }, { opacity: 0 }], opt(at, 0, X.hz, "exit"))));
    layers.forEach((el) => {
      const i = Number(el.dataset.i);
      const riser = el.hasAttribute("data-riser");
      const z = ((RINGS[i]?.z ?? 0) - (riser ? RISER : 0)) * u;
      A.push(el.animate([{ transform: `translateZ(${z}px)` }, { transform: "translateZ(0px)" }], opt(at, 0, X.collapse, "quart")));
      // Risers go as their plates come down; each plate's tint clears as its contour converges, and
      // the contour itself fades under the ink. Opacity on the layer box stays on the compositor.
      if (riser) A.push(el.animate([{ opacity: 1 }, { opacity: 0 }], opt(at, 0, X.collapse, "quart")));
      else {
        A.push(el.animate([{ opacity: 1 }, { opacity: 0 }], opt(at, X.collapse, X.rings, "expo")));
        const path = el.querySelector("path");
        if (path) A.push(path.animate([{ fillOpacity: 0 }], opt(at, 0, X.collapse, "quart")));
      }
    });
    inks.forEach((el, k) => A.push(el.animate([{ strokeDashoffset: 1.01 }, { strokeDashoffset: 0 }], opt(at, X.collapse + X.inkStagger * k, X.ink - X.inkStagger * k, "expo"))));
    return A;
  };
  // Curtain: the panes part along the horizon, upper up 100 percent, lower down 100 percent. Landed on a
  // slot, the model holds its place and fades onto the page's mark; otherwise it rides down with the lower pane.
  const buildCurtain = (delay: number, dur: number, landed: boolean) => {
    const o = opt(delay, 0, dur, "quart");
    const slide = (el: HTMLElement, to: string) => el.animate([{ transform: "translateY(0)" }, { transform: `translateY(${to})` }], o);
    const A = [slide(dn!, "100%"), slide(up!, "-100%"), bd!.animate([{ opacity: 1 }, { opacity: 0 }], opt(delay, 0, 0.001))];
    if (landed) {
      // Held from now, so the CSS deadline curtain (1.1 s, until data-open) never moves the model either.
      A.push(stage!.animate([{ transform: "translateY(0)" }, { transform: "translateY(0)" }], { duration: (delay + dur) * 1000, fill: "forwards" }));
      A.push(stage!.animate([{ opacity: 1 }, { opacity: 0 }], opt(delay, X.handoff, X.handoffDur, "exit")));
    } else A.push(slide(stage!, "100%"));
    return A;
  };
  // Each contour converges on the mark: a pure function of exit time, written to the path.
  const lastK = plates.map(() => -1);
  const morph = (e: number) => {
    plates.forEach((el, n) => {
      const i = Number(el.dataset.i);
      const k = easeAt(EASE.quart, (e - X.stagger * i) / X.morph);
      if (k === lastK[n]) return;
      lastK[n] = k;
      const a = RINGS[i]?.pts ?? [];
      const b = targets[n] ?? a;
      el.style.strokeDasharray = e > 0 ? "none" : "";
      el.setAttribute("d", toPathFine(a.map(([x, y], j): Pt => [x + ((b[j]?.[0] ?? x) - x) * k, y + ((b[j]?.[1] ?? y) - y) * k])));
    });
  };

  if (seekMode) {
    // QA only (removed from production builds): the sequence paused, exit at MIN_EXIT. A shooter calls
    // window.__ldrSeek(t) for frame-exact stills (the gallery demo's renderAt is the same function).
    const E = MIN_EXIT;
    const f = markFrame(root.clientWidth, root.clientHeight);
    buildExit(E, f);
    buildCurtain(E + X.curtain, X.curtainDur, f.slot);
    const anims = root.getAnimations({ subtree: true });
    anims.forEach((a) => a.pause());
    const w = window as unknown as { __ldrSeek?: (t: number) => void };
    w.__ldrSeek = (t) => {
      anims.forEach((a) => (a.currentTime = t * 1000));
      morph(t - E);
    };
    w.__ldrSeek(0);
    return () => {
      anims.forEach((a) => (a instanceof CSSAnimation ? a.play() : a.cancel()));
      delete w.__ldrSeek;
    };
  }

  // Live.
  let phase: "intro" | "exit" | "open" = "intro";
  let payoff: Animation[] = [];
  let curtain: Animation[] = [];
  /** True while the scheduled curtain is the landed one (a slot in place, the planned exit); skip clears it. */
  let landed = false;
  const startCurtain = (anims: Animation[]) => {
    curtain.forEach((a) => a.cancel());
    curtain = anims;
    curtain[0]?.finished.then(finish, () => {});
  };
  const opened = () => {
    if (phase === "open") return;
    phase = "open";
    root.dataset.open = "";
    handOff(landed ? "mark" : "curtain");
  };
  // Immediate curtain: skip input, or an exit that no longer fits before the cap. A payoff in flight
  // keeps playing and rides down with the lower pane.
  const open = (dur: number) => {
    if (phase === "open") return;
    landed = false;
    if (clock() >= CAP - SKIP) {
      // The CSS deadline curtain is already opening on the compositor; restarting it would jump.
      phase = "open";
      handOff("curtain");
      const id = window.setTimeout(finish, Math.max(0, CAP - clock()) * 1000 + 50);
      stops.push(() => window.clearTimeout(id));
      return;
    }
    startCurtain(buildCurtain(0, dur, false));
    opened();
  };
  // rate > 1 only when the exit starts after 0.75 s: the whole exit runs faster to land on the cap.
  // The curtain is scheduled now, so it opens on time even if the main thread stalls.
  const exit = (rate: number, ready: boolean) => {
    phase = "exit";
    const f = markFrame(root.clientWidth, root.clientHeight);
    // The mark holds the slot only once the page reported it is ready (its mark is drawn under it).
    landed = f.slot && ready && window.scrollY < 2;
    payoff = buildExit(0, f);
    startCurtain(buildCurtain(X.curtain, X.curtainDur, landed));
    [...payoff, ...curtain].forEach((a) => (a.playbackRate = rate));
  };

  // Real progress, followed by a critically damped spring and clamped so the follower never leads it.
  const reports = !!document.querySelector("[data-loader-reports]");
  let fonts = 0;
  if (!reports) document.fonts.ready.then(() => (fonts = 1));
  const progress = () => (reports ? Number(html.dataset.loaderProgress) || 0 : fonts);
  let x = 0;
  let v = 0;
  let last = now();
  let raf = 0;
  const tick = () => {
    raf = requestAnimationFrame(tick);
    const n = now();
    const dt = Math.min(n - last, 1 / 30);
    last = n;
    const p = Math.min(1, progress());
    // During the exit progress is complete; a 32 rad/s follower lands by the pop.
    const w = phase === "intro" ? W : 2 * W;
    v += (w * w * (p - x) - 2 * w * v) * dt;
    x += v * dt;
    if (x >= p) {
      x = p;
      v = Math.min(v, 0);
    }
    if (p >= 1 && x > 0.9995) x = 1;
    root.style.setProperty("--ldr-p", x.toFixed(4));
    // Exit time from the payoff's own start on the document timeline (a finished animation's
    // currentTime stops at its end, so it cannot serve as the clock).
    const lead = payoff[0];
    if (lead && lead.startTime !== null) {
      const e = ((Number(document.timeline.currentTime) - Number(lead.startTime)) * lead.playbackRate) / 1000;
      if (e < X.collapse + X.morph) morph(e);
      else if (lastK.some((k) => k !== 1)) morph(X.collapse + X.morph);
      if (e >= X.curtain) opened();
    }
    if (phase !== "intro") return;
    // The exit waits for real progress up to the latest exit that fits the cap.
    const t = clock();
    if ((t >= MIN_EXIT && p >= 1) || t >= LATEST) {
      const room = CAP - MARGIN - t;
      const rate = Math.max(1, EXIT / room);
      // A stalled frame can land past LATEST: up to 10 percent over the rate limit still plays the payoff.
      if (rate <= MAX_RATE * 1.1) exit(rate, p >= 1);
      else open(Math.max(0.2, Math.min(SKIP, room)));
    }
  };
  raf = requestAnimationFrame(tick);
  stops.push(() => cancelAnimationFrame(raf));

  const skip = (e: Event) => {
    if (phase === "open") return;
    if (e.type === "wheel" || (e instanceof KeyboardEvent && SCROLL_KEYS.includes(e.key))) e.preventDefault();
    if (e.type === "wheel") e.stopPropagation();
    open(SKIP);
  };
  const events = ["keydown", "pointerdown", "wheel"] as const;
  const listen = { capture: true, passive: false };
  events.forEach((ev) => window.addEventListener(ev, skip, listen));
  window.addEventListener("resize", fit);
  stops.push(() => {
    events.forEach((ev) => window.removeEventListener(ev, skip, listen));
    window.removeEventListener("resize", fit);
  });

  return () => {
    stops.splice(0).forEach((f) => f());
    if (phase === "open") finish();
    else [...payoff, ...curtain].forEach((a) => a.cancel());
  };
}
