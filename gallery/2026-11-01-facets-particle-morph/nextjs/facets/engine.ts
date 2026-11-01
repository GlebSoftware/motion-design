/**
 * Facets engine (MOTION_SCRIPT.md, HOME FACETS): raw WebGL2, one program, one draw call, ported from the
 * approved prototype (qa/facets-proto/index.html) with its numbers. Loaded by dynamic import after LCP;
 * Home's initial bundle carries none of it, and no three.js, R3F, GSAP or Lenis.
 *
 * One frame is a pure function of (intro time, scroll, ambient time): drawFrame. Live mode feeds it native
 * scroll through a critically damped follower (zeta 1, 3.5 Hz) and renders on demand: while the intro plays,
 * the follower is unsettled, a handoff fade runs, the ambient window is open (12 s after the last input,
 * at 30 fps), or the mark spins at the lock (IDLE SPIN, at the display rate for as long as the page sits
 * there); off screen or in a hidden tab, nothing. A device that renders slowly steps its resolution and
 * then its particle count down at calm moments (STEP-DOWN below) and keeps the animation. Lab mode
 * (development only, ?render=1) exposes the render contract (window.MOTION, renderAt, __ready) for
 * frame-exact stills with the motion lab.
 * No per-frame allocation in the GL path: matrices and uniform values live in preallocated arrays.
 */
import { FACETS_DATA } from "./data";
import { FRAG, VERT } from "./shaders";
import { facetsFill, facetsPlan, FILLED_S, primeCovers, releaseFacets, setFacetsFill, type FacetsPlan } from "./handoff";
import { measureLockBox } from "./lockbox";
import type { Box, MathTags, OrderBounds, ReleaseBounds, ReleaseRects } from "./pack.mjs";
import { setLoadProgress } from "./progress";

// ================================================================ TOKENS (BRIEF 3, 5, 6, 7; prototype numbers)
const N = 32768;
const LAB = { intro: 1.6, scroll: 10, release: 3 };
/**
 * SCROLL SPLIT, per tier (Gleb, 2026-10-27: a longer scroll, and the last node, MATH, held longest). m1 to m3
 * are the particle windows (a morph's flight); cam the camera's moves [M1 from, M1 to, M2 from, M2 to, M3
 * from, M3 to], each ending 0.02 u after its particles (M1 starts with the break), with sine holds between
 * them; brk the facet break (camera only, from u 0). Phones add the lens windows (PHONE LENS) and the copy's
 * exit (COPY EXIT).
 * Desktop, P = clamp(1290 px, 1.55 vh, 1340 px) (1,339 px at 1536 x 864): particle holds LAW 0.145 u, SYSTEMS
 * 0.13, MATH 0.37, so 311 px trackpad swipes land at u 0.232 (mid-LAW), 0.464 (mid-SYSTEMS), 0.697 and 0.929
 * (both in MATH), and card A's label comes into view at about five swipes. The floor holds that on screens
 * under 832 px tall (1024 x 768, 1366 x 657: swipes at u 0.241, 0.482, 0.723 and 0.964).
 * Phones, P = clamp(1500 px, 2 vh, 1700 px): holds LAW 0.205 u, SYSTEMS 0.18, MATH 0.31 (1.5 times LAW's), so a
 * casual flick (about 750 px with momentum) shows each hold for at least about 0.25 s and two to three of them
 * run from the lock to the release. The cap keeps a tall phone's flicks in the holds (430 x 932 and 412 x 915:
 * P 1,700, flicks resting at u 0.441 in SYSTEMS and 0.882 in MATH).
 */
const SPLIT = {
  desktop: {
    brk: 0.05,
    m1: [0.04, 0.145],
    m2: [0.29, 0.395],
    m3: [0.525, 0.63],
    cam: [0.02, 0.165, 0.29, 0.415, 0.525, 0.65],
    lens: { law: [0, 0.165], map: [0.29, 0.415], math: [0.525, 0.65] },
    copyExit: 0.115,
  },
  phone: {
    brk: 0.04,
    m1: [0.035, 0.125],
    m2: [0.33, 0.42],
    m3: [0.6, 0.69],
    cam: [0.015, 0.145, 0.33, 0.44, 0.6, 0.71],
    lens: { law: [0, 0.165], map: [0.33, 0.44], math: [0.6, 0.71] },
    copyExit: 0.115,
  },
} as const;
/** The release's particle window (r): it pours from r 0.04 and has landed by 0.75. */
const REL_WIN = [0.04, 0.75] as const;
const HAND_AT = 0.78;
/**
 * Phones: the pouring MATH form rides up with the stage at this fraction of the scroll past the pin (a
 * parallax between the canvas and the stage). The surface pours from its high left side first, so without
 * it the part still to pour sat at the bottom of the navy from r 0.4 and the top of the screen stood empty.
 */
const REL_LIFT = 0.5;
/** With the loader, its curtain opens onto the locked mark: the intro starts here (BRIEF 16). */
const LOADER_INTRO_AT = 1.45;
const PHONE_TAGS = new Set(["spot50", "strike", "boundary"]);
/** Desktop and tablets: the MATH tags keep this far inside the screen's left and right edges. */
const TAG_GUTTER = 16;
/**
 * Desktop and tablets: where a side tag pulled left of its tick would sit on another tag, the tops it tries in
 * turn, px from its tick: the line above the tick, the tick's own line, then the two lines above those.
 */
const TAG_LIFT = [-24, -8, -40, -56] as const;
/** Two MATH tags keep at least this far apart (desktop and tablets): 4 px that survive the transforms' rounding. */
const TAG_PAD = 5;
/**
 * PHONE LENS (Gleb, 2026-10-27: on a phone it has to look like an animation, not a strip of icons). The mark
 * locks in the CSS lock box under the copy (u 0); the copy then leaves with the break (SPLIT copyExit: gone by
 * u 0.115, the scroll's own speed at first, then faster), and from u 0 to 0.165 the lens eases off the lock
 * box onto LAW's own fit: the largest zoom that keeps the form inside the width less 40 px and the band from
 * the bar plus 24 px to the caption slot less 16 px, centered in that band. SYSTEMS and MATH ease onto theirs
 * with the camera's moves (SPLIT lens). The lens eases on its own soft curve (E.lens, peak slope 1.33): on a
 * short phone LAW's fit is about twice the lock zoom, and the camera's quart once packed that into 160 px of
 * scroll, so a 600 px/s drag grew the colonnade 20 percent in one frame; over 0.165 u (279 px at 390 x 844,
 * 248 px at 375 x 667) on this curve no frame grows it more than about 6 percent. Each fit comes from the
 * form's own points projected at its hold (FormName extents below), so at 375 x 667 every form fills about
 * 89 percent of the width, as at 430 x 932. Desktop keeps one zoom for every form (the lock box's; 1 where
 * the screen is wide enough).
 */
const PHONE_FIT = { side: 20, barBottom: 56, top: 24, bottom: 16 } as const;
/** Int16 to world units (pack.mjs). */
const QS = 8 / 32767;
const POSES = {
  phone: { start: 28, lock: 24, law: [29, 29], sys: [29, 29], math: [32, 32], shift: [0, -0.36], tx: [0, 0] },
  desktop: { start: 18.5, lock: 16, law: [15.5, 15.0], sys: [13.9, 13.5], math: [16.2, 15.8], shift: [0.36, 0.0], tx: [-0.12, -0.25] },
} as const;
type Pose = (typeof POSES)[keyof typeof POSES];
const DPR_CAP = 1.5;
/**
 * STEP-DOWN (every animated tier, Gleb 2026-10-27: a slow device keeps the animation, never stills). After
 * the first WARM rendered frames, every window of WINDOW active frames (the intro, a scroll, a fade) reads
 * its 75th percentile frame interval; above SLOW_MS (more than a quarter of the frames missed a 60 Hz vsync)
 * the next rung of the ladder waits for a calm frame (the locked mark or a hold, never mid-morph or in the
 * release) and applies there: a resolution rung resizes the canvas inside the frame it draws, a particle rung
 * fades the dropped tail out over THIN_S while the kept points grow to the same ink. A cadence capped outside
 * the page (Chrome's Energy Saver on a laptop on battery, Low Power Mode on an iPhone, which Chrome on iPhone
 * inherits: requestAnimationFrame at 30 fps) reads slow too, and no rung can lift it:
 *  - Where the GPU's own clock is readable (EXT_disjoint_timer_query_webgl2, desktop Chrome), a slow window
 *    first times GPU_PROBE frames on the GPU. Under GPU_CAPPED_MS a frame (slow intervals, an idle GPU) means
 *    the cadence is capped, or the main thread is the bound: no rung could help, so the ladder stops there.
 *  - Elsewhere (WebKit, so every iPhone, and the phone tier) the first rung that buys less than 8 percent
 *    goes back to where it came from (a count it lowered fades back in) and the ladder stops. A rung is judged
 *    in the hold it applied at: the frames there run at the full rate until the next window has been read
 *    (ambient frames alone would run at 30 fps).
 * Only frames on the stage are measured: the release (main-thread bound on a phone) is never judged. Rungs
 * are [DPR cap, particles]; a rung that changes nothing on this device (a DPR 1 screen) is skipped.
 */
const LADDER = {
  phone: [[1.5, 8192], [1.0, 8192], [0.75, 8192], [0.75, 4096]],
  desktop: [[1.5, 32768], [1.0, 32768], [1.0, 16384], [1.0, 8192]],
} as const;
const SLOW_MS = 25;
const WARM = 30;
const WINDOW = 60;
/** STEP-DOWN: rungs that bought nothing before the ladder goes back and stops. */
const DUDS = 1;
/** STEP-DOWN, GPU clock: frames timed before a step, and the GPU time under which no rung could help. */
const GPU_PROBE = 6;
const GPU_CAPPED_MS = 12;
const THIN_S = 0.5;
const FOV = 30;
const NEAR = 0.5;
const FAR = 60;
const DEG = Math.PI / 180;
/**
 * IDLE SPIN (Gleb, 2026-10-27: a page left open on the mark keeps it alive). At the lock, once the intro has
 * landed, the mark turns as the 3D object it is (a cube seen down its body diagonal): one turn in `period`
 * seconds about a vertical axis leaning `lean` toward the viewer, a turntable seen from a little above. The
 * turn lingers where the GA reads: its rate runs W0 (1 - dwell cos a), with W0 = 2 pi / (period sqrt(1 -
 * dwell^2)) so a turn still takes `period` seconds; at dwell 0.5 that is 8.7 deg/s facing the camera, 17.3
 * edge-on and 26 through the mirrored back, so the legible front holds about 6.5 s of each 24 s turn and the
 * edge-on and mirrored stretches pass quickest. Its
 * frontal pose is the identity, so the loader's flat mark lands on it as before, and the leaning axis keeps
 * every angle inside the lock box: over all 32,768 points and every angle the hexagon is never taller than
 * at the front and at most 0.8 percent of R wider (the vertical axis alone ran its apex 11 percent of R
 * higher, into the phone's buttons). Speed eases in over `ease` seconds from intro time `at` (and on every
 * return to the lock) and out over `stop` seconds the moment the scroll leaves the lock; the angle never
 * resets. The morph to LAW leaves from the turned positions (the shader's uSpin), so each particle carries
 * the turn out as it flies and LAW lands in its own pose; scrolling back rebuilds the mark at that angle.
 * A STEP-DOWN rung at the lock waits until the turning mark faces the camera (`facing`: within 5.7 degrees).
 */
const SPIN = { period: 24, dwell: 0.5, lean: 14 * DEG, at: 2.2, ease: 1.2, stop: 0.3, facing: 0.995 } as const;
/** IDLE SPIN: the base rate (rad/s) that keeps one full turn at `period` seconds under the dwell. */
const SPIN_W0 = (2 * Math.PI) / (SPIN.period * Math.sqrt(1 - SPIN.dwell * SPIN.dwell));
/** Spin frames run at the display rate, every other vsync above 100 Hz (a frame at most every 10 ms). */
const SPIN_MIN_MS = 10;
/**
 * HOLD SWEEP (Gleb, 2026-10-27: the MATH hold must never look frozen). While the page and the scene both rest in
 * the MATH hold, one calm time slice crosses the value surface from TODAY to EXPIRY and fades: a `period` s
 * cycle, the slice travelling for `travel` of it (4.8 s) on EASE.sine (rising over the first 18 percent of its
 * run, fading over the last 40), then dark for the rest (3.2 s), so the hold rests between passes. The shader
 * lights the surface's particles by their own time coordinate (world z): a core of half width `sigma` units and
 * a faint wake toward TODAY, below the announcement step's own ink, which the slice leaves as it is. Each rest from a
 * standstill starts a fresh cycle at TODAY; it eases in over `ease` s and out over `stop` s the moment the scroll
 * moves, the hold leaves the screen or the tab hides (the loop stops), or reduced motion comes on. Like the idle
 * spin, its frames run at the display rate and the step-down never counts a frame that only sweeps.
 */
const SWEEP = { period: 8, travel: 0.6, ease: 0.6, stop: 0.3, sigma: 0.07 } as const;
const HEX =(h: string) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255] as const;
// role: [theater low, theater high, snow, size px] (BRIEF 5.2). MATH rev 2 (2026-10-27): role 8 is the value
// ramp, deep surface blue #1B4F7E through #5AA3D6 (MATH_MID) to ice #CFE3FF at the high-value corner, times the
// baked light; its mesh (sub 1) takes its value's ink, held to 0.65 on the slope and plateau (shaders.ts); role
// 10, the announcement slice, takes #7DB8E1 at 2.8 px so it stays the brightest, thickest line on the surface;
// role 11's contours (sub 1) take their level's ink.
const ROLES: [string, string, string, number][] = [
  ["#E8EEF4", "#E8EEF4", "#1B4F7E", 1.7], ["#1B4B70", "#1B4B70", "#1B4F7E", 1.1], ["#1F3A5A", "#E8EEF4", "#1B4F7E", 1.6], ["#E8EEF4", "#E8EEF4", "#1B4F7E", 1.4],
  ["#9FB3C8", "#9FB3C8", "#1B4F7E", 1.4], ["#344659", "#344659", "#1B4F7E", 1.2], ["#2E86C1", "#5AA3D6", "#1B4F7E", 2.0], ["#976A3A", "#F59E42", "#B45309", 2.0],
  ["#1B4F7E", "#CFE3FF", "#1B4F7E", 1.6], ["#E8EEF4", "#E8EEF4", "#1B4F7E", 2.4], ["#7DB8E1", "#7DB8E1", "#1B4F7E", 2.8], ["#4E5F73", "#4E5F73", "#46607A", 1.1],
  ["#9FB3C8", "#9FB3C8", "#46607A", 1.4], ["#E8EEF4", "#E8EEF4", "#1B4F7E", 1.4], ["#9FB3C8", "#9FB3C8", "#46607A", 1.6], ["#E8EEF4", "#E8EEF4", "#16283B", 1.4],
];
/** MATH rev 2: the value ramp's middle stop (role 8). */
const MATH_MID = "#5AA3D6";
const palette = (k: 0 | 1 | 2) => {
  const a = new Float32Array(48);
  ROLES.forEach((r, i) => a.set(HEX(r[k]), i * 3));
  return a;
};

// ================================================================ PURE HELPERS
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
/** cubic-bezier as a 256-entry LUT, built once (BRIEF 6.2), as the prototype. */
function bez(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const lut = new Float32Array(257);
  for (let i = 0; i <= 256; i++) {
    const x = i / 256;
    let lo = 0, hi = 1, t = x;
    for (let k = 0; k < 30; k++) {
      const v = ((ax * t + bx) * t + cx) * t;
      if (v < x) lo = t;
      else hi = t;
      t = (lo + hi) / 2;
    }
    lut[i] = ((ay * t + by) * t + cy) * t;
  }
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const f = x * 256, i = f | 0;
    return lut[i]! + (lut[i + 1]! - lut[i]!) * (f - i);
  };
}
const E = { quart: bez(0.76, 0, 0.24, 1), enter: bez(0.2, 0.8, 0.2, 1), sine: bez(0.37, 0, 0.63, 1), expo: bez(0.16, 1, 0.3, 1), inExpo: bez(0.7, 0, 0.84, 0), exit: bez(0.4, 0, 1, 1), lens: bez(0.25, 0, 0.75, 1) };

/** One element's inline style, written only when a value changes. */
class Styled {
  private cache: Record<string, string> = {};
  constructor(readonly el: HTMLElement | SVGElement) {}
  set(k: string, v: string) {
    if (this.cache[k] === v) return;
    this.cache[k] = v;
    this.el.style.setProperty(k, v);
  }
  clear() {
    for (const k of Object.keys(this.cache)) this.el.style.removeProperty(k);
    this.cache = {};
  }
}

export interface FacetsEngineOptions {
  root: HTMLElement;
  canvas: HTMLCanvasElement;
  tier: "A" | "C";
  /**
   * The Facets worker, started by FacetsClient as the page hydrates (it builds MARK while the main thread is
   * busy), with the messages it posted before the engine arrived. The engine owns it from here.
   */
  worker: Worker;
  inbox: MessageEvent[];
  lab: boolean;
  loaderVisit: boolean;
  /** WebGL is gone (failed or lost): lay out the still tier in place; false again once restored. */
  onStill: (still: boolean) => void;
}

type FormName = "mark" | "law" | "map" | "math";
interface WorkerForm {
  type: "form";
  name: FormName;
  q: Int16Array;
  seed?: Uint8Array;
  aux?: Uint8Array;
  R?: number;
  order?: OrderBounds;
  tags?: MathTags;
}
type WorkerMsg = WorkerForm | { type: "release"; id: number; n: number; rel: Float32Array; bounds: ReleaseBounds } | { type: "error"; message: string };

declare global {
  interface Window {
    MOTION?: Record<string, unknown>;
    renderAt?: (t: number) => void;
    __ready?: boolean;
    __facets?: Record<string, unknown>;
    __facetsPlate?: (u: number) => string;
    __heroSeek?: (t: number) => void;
  }
}

/**
 * Starts the engine; returns its dispose. dispose(true) keeps the WebGL context alive for the next engine on
 * the same canvas (a tier change across 768 px): it deletes this engine's GL objects instead of losing the
 * context, since getContext would hand a lost context back to the next engine.
 */
export function startFacets(o: FacetsEngineOptions): (keepContext?: boolean) => void {
  performance.mark("facets:engine");
  const { root, canvas } = o;
  const PHONE = o.tier === "C";
  const POSE: Pose = PHONE ? POSES.phone : POSES.desktop;
  // the tier's scroll split (SPLIT): windows, camera moves, caption thresholds, phone lens and its holds
  const S = PHONE ? SPLIT.phone : SPLIT.desktop;
  const WIN = { m1: S.m1, m2: S.m2, m3: S.m3, rel: REL_WIN };
  const CAM = S.cam;
  const LENS_WIN = S.lens;
  // a caption comes in once its morph passes m 0.60
  const CAP_AT = [S.m1, S.m2, S.m3].map(([a, b]) => a + 0.6 * (b - a));
  // each camera hold's start, middle and end (the phone lens fits a form over all three)
  const HOLD_U = {
    law: [CAM[1], (CAM[1] + CAM[2]) / 2, CAM[2]],
    map: [CAM[3], (CAM[3] + CAM[4]) / 2, CAM[4]],
    math: [CAM[5], (CAM[5] + 1) / 2, 1],
  } as const;
  const MAX_DRAWN = PHONE ? 8192 : N;
  const LAD = PHONE ? LADDER.phone : LADDER.desktop;
  let drawn = MAX_DRAWN;
  let dprCap = DPR_CAP;
  /** A particle rung's fade: the count before the rung (drawn is the count after) and the fade's start. */
  let thinFrom = MAX_DRAWN;
  let thinAt = -1;
  // the still plates render at 2x (BRIEF 11): lab only, ?plate=1
  if (o.lab && new URLSearchParams(window.location.search).has("plate")) dprCap = 2;
  const plan: FacetsPlan | null = facetsPlan();
  const stageBg = root.querySelector<HTMLElement>("[data-facets-bg]");
  const posterEl = root.querySelector<SVGSVGElement>("[data-facets-poster]")!;
  const poster = new Styled(posterEl);
  const canvasS = new Styled(canvas);
  const caps = Array.from(root.querySelectorAll<HTMLElement>("[data-facets-cap]")).map((el) => ({
    el: new Styled(el),
    parts: Array.from(el.querySelectorAll<HTMLElement>("[data-facets-mask] > *")).map((p) => new Styled(p)),
  }));
  // the hero copy (phones move it out with the break: COPY EXIT in drawFrame) and its column (a reflow relayouts)
  const copyEl = root.querySelector<HTMLElement>("[data-hero-copy]");
  const copyS = copyEl ? new Styled(copyEl) : null;
  const copyCol = root.querySelector<HTMLElement>("[data-lead]")?.parentElement ?? null;
  const tags = Array.from(root.querySelectorAll<HTMLElement>("[data-facets-tag]"))
    .map((el) => ({ el, s: new Styled(el), key: el.dataset.facetsTag as keyof MathTags, side: false, bnd: false, w: 0, h: 0, x: 0, y: 0, cx: 0, tick: 0, pulled: false }))
    .filter((t) => {
      const keep = !PHONE || PHONE_TAGS.has(t.key);
      if (!keep) t.s.set("display", "none");
      t.side = t.key === "today" || t.key === "announce" || t.key === "expiry";
      t.bnd = t.key === "boundary";
      return keep;
    });
  let disposed = false;
  const cleanups: (() => void)[] = [];

  // ================================================================ LAYOUT (measured on load and resize only)
  const L = { vw: 1, vh: 1, P: 1, relH: 1, pr: 1, top: 0, bottom: 1, exTop: 1, copyB: 0, capTop: 1 };
  function layout() {
    const sy = window.scrollY;
    L.vw = canvas.clientWidth || window.innerWidth;
    L.vh = canvas.clientHeight || window.innerHeight;
    const r = root.getBoundingClientRect();
    L.top = r.top + sy;
    L.bottom = r.bottom + sy;
    // pinned travel P (desktop clamp(1290 px, 1.55 vh, 1340 px), phones clamp(1500 px, 2 vh, 1700 px)), read
    // back from the section's own CSS height
    L.P = Math.max(1, root.offsetHeight - (stageBg?.offsetHeight ?? L.vh));
    // RELEASE length: half a screen on desktop. A phone's is a whole screen, so the pour stays in flight
    // across the navy (the seam climbs a full screen while it pours) and the handoff at r 0.78 falls with card
    // A's cover in view (its section top at 0.22 vh); at 0.5 vh the navy above the pour stood empty from
    // r 0.4 and the faces filled below the fold.
    L.relH = (PHONE ? 1.0 : 0.5) * L.vh;
    L.pr = Math.min(window.devicePixelRatio || 1, dprCap);
    const ex = document.getElementById("exhibits");
    L.exTop = ex ? ex.getBoundingClientRect().top + sy : L.bottom;
    // the copy's CTA row and the caption slot (stage px): they bound the phone lock box (written to CSS here,
    // before the poster is read), the copy's exit and the MATH tags. Phones only: from 768 px up the lock
    // box is pure CSS and nothing reads these, so a desktop boot never pays for the offset reads.
    const lb = PHONE ? measureLockBox(root) : null;
    L.copyB = lb?.copyBottom ?? 0.49 * L.vh;
    L.capTop = lb?.capTop ?? 0.86 * L.vh;
    // the tags' exact boxes (offsetWidth rounds), so a clamped tag keeps its gutter to the pixel
    for (const t of tags) {
      const b = t.el.getBoundingClientRect();
      t.w = b.width;
      t.h = b.height;
    }
    // The lock box is CSS's (facets.module.css: --fx-r about --fx-cx, --fx-cy), on both tiers: phones, the
    // largest mark between the copy and the caption; desktop, 23.33 vh at 68 vw, zoomed down and moved onto
    // the free width where the screen is too narrow for the sculpture beside the copy column (a portrait
    // tablet). The projection zooms about the lens center and shifts onto the poster, so the particles land
    // on its pixels (and the loader's mark, which lands on the poster too).
    // The poster sits on the lock pose: hexagon R projects to R / (r tan 15 deg) of half the height.
    const rPx = (markR / (POSE.lock * Math.tan(Math.PI / 12))) * (L.vh / 2);
    lock.zoom = 1;
    lock.sx = POSE.shift[0];
    lock.sy = POSE.shift[1];
    const pb = posterEl.getBoundingClientRect(), bb = stageBg?.getBoundingClientRect();
    if (bb && pb.width > 0 && rPx > 0) {
      lock.zoom = (0.44 * pb.width) / rPx;
      lock.sx = (2 * (pb.left - bb.left + pb.width / 2)) / L.vw - 1;
      lock.sy = 1 - (2 * (pb.top - bb.top + pb.height / 2)) / L.vh;
      if (!PHONE) {
        // where the sculpture fits (every landscape screen), exactly the approved desktop frame
        if (Math.abs(lock.zoom - 1) < 2e-3) lock.zoom = 1;
        if (Math.abs(lock.sx - POSE.shift[0]) * L.vw < 1) lock.sx = POSE.shift[0];
        if (Math.abs(lock.sy - POSE.shift[1]) * L.vh < 1) lock.sy = POSE.shift[1];
      }
    }
    if (PHONE) for (const k of FITTED) fit[k] = ext[k] ? phoneFit(ext[k]!) : null;
    setLens(lock.zoom, lock.sx, lock.sy);
  }
  let markR = 2.0;

  // ================================================================ LENS (zoom about the lens center, lens shift)
  interface Lens {
    zoom: number;
    sx: number;
    sy: number;
  }
  /** The mark's frame: zoom and lens shift onto the CSS lock box (zoom 1 where the screen has the room). */
  const lock: Lens = { zoom: 1, sx: 0, sy: 0 };
  const FITTED = ["law", "map", "math"] as const;
  type Fitted = (typeof FITTED)[number];
  /** Phones: each later form's projected extents at its hold ([left, right, top, bottom], vh at zoom 1, about the lens center). */
  const ext: Record<Fitted, Float32Array | null> = { law: null, map: null, math: null };
  /** Phones: each later form's own fit (PHONE LENS), from its extents and the current viewport. */
  const fit: Record<Fitted, Lens | null> = { law: null, map: null, math: null };
  /** The lens in force this frame (zoom multiplies the projection's focal terms). */
  let zoom = 1;
  function setLens(z: number, sx: number, sy: number) {
    zoom = z;
    shift[0] = sx;
    shift[1] = sy;
    const f = 1 / Math.tan((FOV * DEG) / 2);
    proj[0] = (z * f) / (L.vw / L.vh);
    proj[5] = z * f;
  }
  /**
   * A form's extents at its hold, in units of the viewport height at zoom 1 relative to the lens center (x
   * right, y down): its drawn points projected through the camera at the hold's start, middle and end.
   * Projection is linear in zoom about the lens center, so one pass serves every viewport.
   */
  function extentsOf(name: Fitted, q: Int16Array) {
    const f = 1 / Math.tan((FOV * DEG) / 2);
    let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    const n = Math.min(MAX_DRAWN, q.length >> 2);
    for (const u of HOLD_U[name]) {
      cameraPose(10, u, 0, 0, 0);
      tgt[0] = pose.tx; tgt[1] = 0; tgt[2] = pose.tz;
      eye[0] = tgt[0] + pose.r * Math.sin(pose.az) * Math.cos(pose.el);
      eye[1] = pose.r * Math.sin(pose.el);
      eye[2] = tgt[2] + pose.r * Math.cos(pose.az) * Math.cos(pose.el);
      lookAt();
      for (let i = 0; i < n; i++) {
        const x = q[i * 4]! * QS, y = q[i * 4 + 1]! * QS, z = q[i * 4 + 2]! * QS;
        const vx = view[0]! * x + view[4]! * y + view[8]! * z + view[12]!;
        const vy = view[1]! * x + view[5]! * y + view[9]! * z + view[13]!;
        const d = Math.max(4, -(view[2]! * x + view[6]! * y + view[10]! * z + view[14]!));
        const a = (f * vx) / (2 * d), b = (-f * vy) / (2 * d);
        if (a < a0) a0 = a;
        if (a > a1) a1 = a;
        if (b < b0) b0 = b;
        if (b > b1) b1 = b;
      }
    }
    return new Float32Array([a0, a1, b0, b1]);
  }
  /** Phones: the largest zoom that keeps the form inside the side gutters and the band, centered in both. */
  function phoneFit(e: Float32Array): Lens {
    const { vw, vh } = L;
    const top = PHONE_FIT.barBottom + PHONE_FIT.top, bot = L.capTop - PHONE_FIT.bottom;
    const z = Math.max(0.05, Math.min((vw - 2 * PHONE_FIT.side) / ((e[1]! - e[0]!) * vh), (bot - top) / ((e[3]! - e[2]!) * vh)));
    return { zoom: z, sx: (-z * (e[0]! + e[1]!) * vh) / vw, sy: 1 + z * (e[2]! + e[3]!) - (top + bot) / vh };
  }
  /** The lens at scroll u: desktop (and the lab's still plates) hold the lock box's; phones run PHONE LENS. */
  function lensAt(u: number) {
    if (!PHONE || plateMode) {
      setLens(lock.zoom, lock.sx, lock.sy);
      return;
    }
    const b = fit.law ?? lock, c = fit.map ?? b, d = fit.math ?? c;
    const k1 = E.lens(seg(u, LENS_WIN.law[0], LENS_WIN.law[1]));
    const k2 = E.lens(seg(u, LENS_WIN.map[0], LENS_WIN.map[1]));
    const k3 = E.lens(seg(u, LENS_WIN.math[0], LENS_WIN.math[1]));
    const mix = (p: keyof Lens) => lock[p] + (b[p] - lock[p]) * k1 + (c[p] - b[p]) * k2 + (d[p] - c[p]) * k3;
    setLens(mix("zoom"), mix("sx"), mix("sy"));
  }
  /**
   * COPY EXIT (phones): how far the hero copy has moved up at stage scroll s. It starts at the scroll's own
   * speed (the text stays under the finger) and accelerates, so its buttons are 8 px above the screen's top
   * by SPLIT copyExit, before LAW takes the screen. A quadratic past the 1:1 start: s + (D - S)(s / S)^2.
   */
  function copyExit(s: number) {
    const D = L.copyB + 8, S = SPLIT.phone.copyExit * L.P;
    if (s <= 0) return 0;
    if (D <= S) return Math.min(s, D);
    if (s >= S) return D;
    const k = s / S;
    return s + (D - S) * k * k;
  }
  let copyY = 0;

  // ================================================================ GL
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: true,
    stencil: false,
    powerPreference: "default",
    preserveDrawingBuffer: o.lab,
  });
  if (!gl) {
    o.worker.terminate();
    o.onStill(true);
    releaseFacets();
    setLoadProgress(1);
    return () => {};
  }
  type Uni = Record<string, WebGLUniformLocation | null>;
  let prog: WebGLProgram | null = null;
  let shaders: WebGLShader[] = [];
  let U: Uni = {};
  const buf: Partial<Record<FormName | "seed" | "aux" | "rel", WebGLBuffer>> = {};
  const vaos: (WebGLVertexArrayObject | null)[] = [null, null, null, null, null];
  const cpu: Partial<Record<FormName | "seed" | "aux", Int16Array | Uint8Array>> = {};
  let relCpu: Float32Array | null = null;
  let relCount = 0;
  let lost = false;
  const PAL = { lo: palette(0), hi: palette(1), sn: palette(2) };

  function compile(type: number, src: string) {
    const sh = gl!.createShader(type)!;
    gl!.shaderSource(sh, src);
    gl!.compileShader(sh);
    return sh;
  }
  /**
   * Compiles and links the program. With KHR_parallel_shader_compile the link runs in the background and is
   * polled without a blocking status query, so the boot never holds the main thread for the shader compile.
   */
  function buildProgram(done: () => void) {
    const vs = compile(gl!.VERTEX_SHADER, VERT), fs = compile(gl!.FRAGMENT_SHADER, FRAG);
    const p = gl!.createProgram()!;
    gl!.attachShader(p, vs);
    gl!.attachShader(p, fs);
    ["aFrom", "aTo", "aSeed", "aAux", "aRel"].forEach((n, i) => gl!.bindAttribLocation(p, i, n));
    gl!.linkProgram(p);
    const ext = gl!.getExtension("KHR_parallel_shader_compile") as { COMPLETION_STATUS_KHR: number } | null;
    const poll = () => {
      if (disposed || lost) return;
      if (ext && !gl!.getProgramParameter(p, ext.COMPLETION_STATUS_KHR)) {
        window.setTimeout(poll, 8);
        return;
      }
      try {
        finishProgram(p, vs, fs);
      } catch (err) {
        fail(String(err));
        return;
      }
      done();
    };
    poll();
  }
  function finishProgram(p: WebGLProgram, vs: WebGLShader, fs: WebGLShader) {
    if (!gl!.getProgramParameter(p, gl!.LINK_STATUS) && !gl!.isContextLost()) {
      throw new Error(`facets program: ${gl!.getProgramInfoLog(p)} ${gl!.getShaderInfoLog(vs)} ${gl!.getShaderInfoLog(fs)}`);
    }
    prog = p;
    shaders = [vs, fs];
    U = {};
    for (const n of [
      "uProjM", "uViewM", "uCamPos", "uSeg", "uM", "uOrdAxis", "uOrd", "uRelOrd", "uIntroT", "uLockR", "uTime", "uAmb", "uSizeScale", "uPoseR",
      "uFade", "uSecTop", "uRelSize", "uCamRight", "uShift", "uView", "uLo", "uHi", "uSn", "uSz", "uMid8", "uSeamY", "uBg", "uSnowBg", "uThin", "uRelLift",
      "uSpin", "uSweep",
    ])
      U[n] = gl!.getUniformLocation(p, n);
    gl!.useProgram(p);
    gl!.uniform3fv(U.uLo!, PAL.lo);
    gl!.uniform3fv(U.uHi!, PAL.hi);
    gl!.uniform1fv(U.uSz!, new Float32Array(ROLES.map((r) => r[3])));
    gl!.uniform3fv(U.uMid8!, HEX(MATH_MID));
    gl!.uniform3f(U.uSweep!, 0, 0, SWEEP.sigma);
    gl!.uniform3fv(U.uBg!, HEX("#0B1B2E"));
    gl!.uniform1f(U.uLockR!, POSE.lock);
    gl!.uniform2f(U.uThin!, 1e9, 1);
    applyTheme();
    gl!.clearColor(0, 0, 0, 0);
    gl!.enable(gl!.DEPTH_TEST);
    gl!.depthFunc(gl!.LEQUAL);
    gl!.depthMask(true);
    gl!.enable(gl!.BLEND);
    gl!.blendEquation(gl!.FUNC_ADD);
    gl!.blendFuncSeparate(gl!.ONE, gl!.ONE_MINUS_SRC_ALPHA, gl!.ONE, gl!.ONE_MINUS_SRC_ALPHA);
  }
  /** Dark theme: the exhibits sit on navy too, so particles keep their theater inks past the seam. */
  function applyTheme() {
    if (!prog) return;
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    gl!.useProgram(prog);
    gl!.uniform3fv(U.uSn!, dark ? PAL.hi : PAL.sn);
    gl!.uniform3fv(U.uSnowBg!, HEX(dark ? "#0B1B2E" : "#F7F9FB"));
  }
  function upload(name: FormName | "seed" | "aux", data: Int16Array | Uint8Array) {
    const b = buf[name] ?? gl!.createBuffer()!;
    buf[name] = b;
    gl!.bindBuffer(gl!.ARRAY_BUFFER, b);
    gl!.bufferData(gl!.ARRAY_BUFFER, data.subarray(0, MAX_DRAWN * 4), gl!.STATIC_DRAW);
  }
  /**
   * The release targets live in one buffer of MAX_DRAWN x 3 floats from the start, bound in every VAO, so
   * all five share one vertex layout: ANGLE (D3D11) compiles a vertex shader per layout, and a layout first
   * met at the release stalled that frame by about 50 ms.
   */
  function ensureRel() {
    if (buf.rel) return buf.rel;
    const b = gl!.createBuffer()!;
    buf.rel = b;
    gl!.bindBuffer(gl!.ARRAY_BUFFER, b);
    gl!.bufferData(gl!.ARRAY_BUFFER, MAX_DRAWN * 12, gl!.DYNAMIC_DRAW);
    return b;
  }
  function uploadRel() {
    if (!relCpu) return;
    gl!.bindBuffer(gl!.ARRAY_BUFFER, ensureRel());
    gl!.bufferSubData(gl!.ARRAY_BUFFER, 0, relCpu.subarray(0, Math.min(relCpu.length, MAX_DRAWN * 3)));
    relCount = relCpu.length / 3;
    buildVaos();
  }
  function attrib(loc: number, b: WebGLBuffer, size: number, type: number, norm: boolean, stride: number) {
    gl!.bindBuffer(gl!.ARRAY_BUFFER, b);
    gl!.enableVertexAttribArray(loc);
    gl!.vertexAttribPointer(loc, size, type, norm, stride, 0);
  }
  /** Five VAOs built once each: INTRO (MARK), M1 (MARK, LAW), M2 (LAW, MAP), M3 (MAP, MATH), REL (MATH, RELEASE). */
  function buildVaos() {
    const pairs: [FormName, FormName, boolean][] = [
      ["mark", "mark", false],
      ["mark", "law", false],
      ["law", "map", false],
      ["map", "math", false],
      ["math", "math", true],
    ];
    pairs.forEach(([f, t, rel], i) => {
      const bf = buf[f], bt = buf[t];
      if (vaos[i] || !bf || !bt || !buf.seed || !buf.aux || (rel && relCount === 0)) return;
      const v = gl!.createVertexArray();
      gl!.bindVertexArray(v);
      attrib(0, bf, 4, gl!.SHORT, false, 8);
      attrib(1, bt, 4, gl!.SHORT, false, 8);
      attrib(2, buf.seed, 4, gl!.UNSIGNED_BYTE, true, 4);
      attrib(3, buf.aux, 4, gl!.UNSIGNED_BYTE, true, 4);
      attrib(4, ensureRel(), 3, gl!.FLOAT, false, 12);
      gl!.bindVertexArray(null);
      vaos[i] = v;
    });
  }
  /** Recreates every GL resource from the CPU copies after a lost context is restored. */
  function rebuildGL(done: () => void) {
    prog = null;
    for (const k of Object.keys(buf) as (keyof typeof buf)[]) delete buf[k];
    vaos.fill(null);
    relCount = 0;
    for (const name of ["seed", "aux", "mark", "law", "map", "math"] as const) {
      const d = cpu[name];
      if (d) upload(name, d);
    }
    if (relCpu) uploadRel();
    buildVaos();
    buildProgram(() => {
      resizeGL();
      done();
    });
  }

  // preallocated frame state
  const proj = new Float32Array(16), view = new Float32Array(16);
  const eye = new Float32Array(3), tgt = new Float32Array(3), right = new Float32Array(3), upv = new Float32Array(3);
  const pose = { az: 0, el: 0, r: 16, tz: 0, tx: 0 };
  const shift = new Float32Array(2);
  /** IDLE SPIN: the mark's turn this frame, column-major (written by spinMatrix). */
  const spinM = new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);
  /**
   * The turn by angle a about the leaning axis (0, cos lean, sin lean): Rx(lean) Ry(a) Rx(-lean), so a 0 is
   * the identity (the frontal mark).
   */
  function spinMatrix(a: number) {
    const c = Math.cos(a), s = Math.sin(a), p = Math.cos(SPIN.lean), q = Math.sin(SPIN.lean), k = p * q * (1 - c);
    spinM[0] = c; spinM[1] = q * s; spinM[2] = -p * s;
    spinM[3] = -q * s; spinM[4] = p * p + c * q * q; spinM[5] = k;
    spinM[6] = p * s; spinM[7] = k; spinM[8] = q * q + c * p * p;
    return spinM;
  }
  const ord = { m1: null as OrderBounds | null, m2: null as OrderBounds | null, m3: null as OrderBounds | null };
  let relB: ReleaseBounds = { yMin: 0, yR: 1, xMin: 0, xR: 1 };
  let mathTags: MathTags | null = null;
  const ready = { mark: false, law: false, map: false, math: false, rel: false };
  const pointer = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };
  let plateMode = false;

  function resizeGL() {
    const w = Math.max(1, Math.floor(L.vw * L.pr)), h = Math.max(1, Math.floor(L.vh * L.pr));
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    gl!.viewport(0, 0, w, h);
    const f = 1 / Math.tan((FOV * DEG) / 2), aspect = L.vw / L.vh;
    proj.fill(0);
    proj[0] = (zoom * f) / aspect;
    proj[5] = zoom * f;
    proj[10] = -(FAR + NEAR) / (FAR - NEAR);
    proj[11] = -1;
    proj[14] = (-2 * FAR * NEAR) / (FAR - NEAR);
    if (!prog) return;
    gl!.useProgram(prog);
    gl!.uniform2f(U.uView!, L.vw, L.vh);
    gl!.uniform2f(U.uThin!, 1e9, 1);
    applySizes(sizeK(drawn));
  }
  /**
   * Point size against the count (BRIEF 5.2): fewer points draw larger, so the forms keep their ink. Desktop
   * scales by sqrt(32,768 / n) up to 2; phones start at 1.4 for 8,192 and keep that ink below it.
   */
  function sizeK(n: number) {
    return PHONE ? 1.4 * Math.sqrt(MAX_DRAWN / n) : Math.min(2, Math.sqrt(N / n));
  }
  function applySizes(k: number) {
    // points scale with the square root of the sculpture's size, as they do with the viewport height
    gl!.uniform1f(U.uSizeScale!, L.pr * Math.sqrt((zoom * L.vh) / 864) * k);
    gl!.uniform1f(U.uRelSize!, L.pr * k);
  }

  function cameraPose(introT: number, u: number, r: number, ambT: number, amb: number) {
    let az = 0, el = 0, rr: number = POSE.lock, tz = 0, tx = 0;
    const ci = E.quart(seg(introT, 0.2, 1.45));
    az += -28 * (1 - ci); el += 14 * (1 - ci); rr += (POSE.start - POSE.lock) * (1 - ci);
    const brk = E.enter(seg(u, 0, S.brk));
    rr += -0.02 * POSE.lock * E.sine(seg(introT, 1.45, 2.6)) * (1 - brk);    // the 2 percent breath after the lock
    az += -6 * brk; el += 2 * brk;
    // each camera move ends 0.02 u after its particle window (SPLIT cam), with a sine hold before the next
    const m1 = E.quart(seg(u, CAM[0], CAM[1])); az += -18 * m1; el += 10 * m1; rr += (POSE.law[0] - POSE.lock) * m1;
    const h1 = E.sine(seg(u, CAM[1], CAM[2])); az += 4 * h1; rr += (POSE.law[1] - POSE.law[0]) * h1;
    const m2 = E.quart(seg(u, CAM[2], CAM[3])); az += 10 * m2; el += 26 * m2; rr += (POSE.sys[0] - POSE.law[1]) * m2; tz += 0.1 * m2; tx += POSE.tx[0] * m2;
    const h2 = E.sine(seg(u, CAM[3], CAM[4])); az += 4 * h2; rr += (POSE.sys[1] - POSE.sys[0]) * h2;
    const m3 = E.quart(seg(u, CAM[4], CAM[5])); az += 34 * m3; el += -12 * m3; rr += (POSE.math[0] - POSE.sys[1]) * m3; tz += -0.1 * m3; tx += (POSE.tx[1] - POSE.tx[0]) * m3;
    const h3 = E.sine(seg(u, CAM[5], 1)); az += 6 * h3; rr += (POSE.math[1] - POSE.math[0]) * h3;
    az += 6 * r;
    az += amb * 1.2 * Math.sin((2 * Math.PI * ambT) / 14); el += amb * 0.6 * Math.sin((2 * Math.PI * ambT) / 11);
    pose.az = az * DEG; pose.el = Math.min(38, el) * DEG; pose.r = rr; pose.tz = tz; pose.tx = tx;
  }
  /** Camera basis and view matrix (three.js Camera.lookAt with up +y), no allocation. */
  function lookAt() {
    const ex = eye[0]!, ey = eye[1]!, ez = eye[2]!;
    let fx = ex - tgt[0]!, fy = ey - tgt[1]!, fz = ez - tgt[2]!;
    const fl = Math.hypot(fx, fy, fz) || 1;
    fx /= fl; fy /= fl; fz /= fl;
    // right = up x fwd with up (0, 1, 0); camera up = fwd x right
    let rx = fz, rz = -fx;
    const rl = Math.hypot(rx, rz) || 1;
    rx /= rl; rz /= rl;
    const ux = fy * rz, uy = fz * rx - fx * rz, uz = -fy * rx;
    right[0] = rx; right[1] = 0; right[2] = rz;
    upv[0] = ux; upv[1] = uy; upv[2] = uz;
    view[0] = rx; view[4] = 0; view[8] = rz; view[12] = -(rx * ex + rz * ez);
    view[1] = ux; view[5] = uy; view[9] = uz; view[13] = -(ux * ex + uy * ey + uz * ez);
    view[2] = fx; view[6] = fy; view[10] = fz; view[14] = -(fx * ex + fy * ey + fz * ez);
    view[3] = 0; view[7] = 0; view[11] = 0; view[15] = 1;
  }
  const ndc = { x: 0, y: 0 };
  function project(p: readonly number[]) {
    const x = p[0]!, y = p[1]!, z = p[2]!;
    const vx = view[0]! * x + view[4]! * y + view[8]! * z + view[12]!;
    const vy = view[1]! * x + view[5]! * y + view[9]! * z + view[13]!;
    const vz = view[2]! * x + view[6]! * y + view[10]! * z + view[14]!;
    const cx = proj[0]! * vx, cy = proj[5]! * vy, cw = -vz;
    ndc.x = cx / cw;
    ndc.y = cy / cw;
  }

  // captions: time since a threshold read at the lab rate (10 s per u), so lab and live share them
  const CAPS = CAP_AT.map(() => ({ pin: 0, pout: 0 }));
  function captionState(u: number) {
    for (let i = 0; i < CAP_AT.length; i++) {
      const inS = (u - CAP_AT[i]!) * LAB.scroll, outS = i + 1 < CAP_AT.length ? (u - CAP_AT[i + 1]!) * LAB.scroll : -1;
      CAPS[i]!.pin = seg(inS, 0.24, 0.74);
      CAPS[i]!.pout = E.inExpo(seg(outS, 0, 0.24));
    }
  }

  type Tag = (typeof tags)[number];
  /** Whether two tags' boxes come within TAG_PAD of each other (boxes from drawFrame's placement this frame). */
  function tagsMeet(t: Tag, o: Tag) {
    return t.x - TAG_PAD < o.x + o.w && o.x - TAG_PAD < t.x + t.w && t.y - TAG_PAD < o.y + o.h && o.y - TAG_PAD < t.y + t.h;
  }
  /** Whether tag t comes within TAG_PAD of any other tag. */
  function tagHit(t: Tag) {
    for (const o of tags) if (o !== t && tagsMeet(t, o)) return true;
    return false;
  }

  // ================================================================ ONE FRAME: a pure function of (intro time, scroll, ambient time)
  let lastFade = 1;
  function drawFrame(introT: number, sceneScroll: number, domScroll: number, ambT: number, amb: number, fadeT: number, fillT: number, fadeIn: number, thin = -1, spin = 0, sweepZ = 0, sweepA = 0) {
    const P = L.P;
    const u = clamp(sceneScroll / P), r = clamp((sceneScroll - P) / L.relH);
    let segI = 0, m = 0;
    if (r > 0) { segI = 4; m = seg(r, WIN.rel[0], WIN.rel[1]); }
    else if (u >= WIN.m3[0]) { segI = 3; m = seg(u, WIN.m3[0], WIN.m3[1]); }
    else if (u >= WIN.m2[0]) { segI = 2; m = seg(u, WIN.m2[0], WIN.m2[1]); }
    else if (u >= WIN.m1[0]) { segI = 1; m = seg(u, WIN.m1[0], WIN.m1[1]); }
    const vao = vaos[segI];
    // ---- lens (phones: the mark's lock box, then each form's own fit) and camera
    lensAt(u);
    cameraPose(introT, u, r, ambT, amb);
    tgt[0] = pose.tx; tgt[1] = 0; tgt[2] = pose.tz;
    eye[0] = tgt[0] + pose.r * Math.sin(pose.az) * Math.cos(pose.el);
    eye[1] = pose.r * Math.sin(pose.el);
    eye[2] = tgt[2] + pose.r * Math.cos(pose.az) * Math.cos(pose.el);
    if (pointer.x !== 0 || pointer.y !== 0) {
      // pointer parallax (fine pointer, live only): the camera drifts up to (0.22, 0.12) units in its own plane
      lookAt();
      for (let i = 0; i < 3; i++) eye[i] = eye[i]! + right[i]! * pointer.x + upv[i]! * pointer.y;
    }
    lookAt();
    // ---- seam and the exhibits section, from the real scroll (the DOM's own position)
    const seamCss = L.bottom - domScroll;
    const fade = Math.min(1 - E.exit(seg(fadeT, 0.12, 0.48)), fadeIn);
    lastFade = fade;
    if (prog && !lost) gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT);
    if (vao && prog && !lost && fade > 0.001) {
      gl!.useProgram(prog);
      gl!.uniform1i(U.uSeg!, segI);
      gl!.uniform1f(U.uM!, m);
      const ob = segI === 1 ? ord.m1 : segI === 2 ? ord.m2 : ord.m3;
      if (ob) {
        gl!.uniform3f(U.uOrdAxis!, ob.axis[0], ob.axis[1], ob.axis[2]);
        gl!.uniform2f(U.uOrd!, ob.min, 1 / (ob.max - ob.min));
      }
      gl!.uniform4f(U.uRelOrd!, relB.yMin, relB.yR, relB.xMin, relB.xR);
      gl!.uniformMatrix4fv(U.uProjM!, false, proj);
      gl!.uniformMatrix4fv(U.uViewM!, false, view);
      gl!.uniform3f(U.uCamPos!, eye[0]!, eye[1]!, eye[2]!);
      gl!.uniform3f(U.uCamRight!, right[0]!, right[1]!, right[2]!);
      gl!.uniform1f(U.uPoseR!, pose.r);
      gl!.uniform1f(U.uIntroT!, introT);
      gl!.uniform1f(U.uTime!, ambT);
      gl!.uniform1f(U.uAmb!, amb);
      // IDLE SPIN: the mark's turn (the intro and M1 read it; the identity at the front, in the lab and plates)
      gl!.uniformMatrix3fv(U.uSpin!, false, spinMatrix(plateMode ? 0 : spin));
      // HOLD SWEEP: the time slice (off in the lab and the plates)
      gl!.uniform3f(U.uSweep!, sweepZ, plateMode ? 0 : sweepA, SWEEP.sigma);
      gl!.uniform2f(U.uShift!, plateMode ? 0 : shift[0]!, plateMode ? 0 : shift[1]!);
      gl!.uniform1f(U.uSeamY!, (L.vh - seamCss) * L.pr);
      gl!.uniform1f(U.uSecTop!, L.exTop - domScroll);
      gl!.uniform1f(U.uRelLift!, PHONE ? REL_LIFT * clamp(sceneScroll - P, 0, L.relH) : 0);
      gl!.uniform1f(U.uFade!, fade);
      // point sizes follow the lens zoom (a phone's lens moves with u)
      if (PHONE) applySizes(sizeK(drawn));
      // a particle rung's fade (STEP-DOWN, thin is its eased progress): the larger count draws, the points
      // between the two counts fade out (or back in) and the rest move to the new size; the release never
      // runs during a fade (readyLimit)
      const thinning = thin >= 0 && segI !== 4;
      if (thinning) {
        const lo = Math.min(drawn, thinFrom);
        gl!.uniform2f(U.uThin!, lo, drawn < thinFrom ? 1 - thin : thin);
        applySizes(sizeK(thinFrom) + (sizeK(drawn) - sizeK(thinFrom)) * thin);
      }
      gl!.bindVertexArray(vao);
      gl!.drawArrays(gl!.POINTS, 0, segI === 4 ? Math.min(drawn, relCount) : thinning ? Math.max(drawn, thinFrom) : drawn);
      if (thinning) {
        gl!.uniform2f(U.uThin!, 1e9, 1);
        applySizes(sizeK(drawn));
      }
      gl!.bindVertexArray(null);
    }
    if (plateMode) return;

    // ---- DOM (transforms and opacity only)
    // the poster is first paint only: it hands over to the particle construction circle as the 3D writing
    // starts (0.06 to 0.30 s), so a flat hairline never sits beside a stroke drawn off axis
    poster.set("opacity", String(1 - E.exit(seg(introT, 0.06, 0.3))));
    // COPY EXIT (phones): the copy leaves with the break. It follows the page's own scroll on the way out and
    // the scene's (the damped follower, which trails it) on the way back, so it never returns over a form
    // that has not yet shrunk back into the lock box.
    // It is clipped at the bar's bottom edge, so it slides under the bar and never shows through it (the bar's
    // ground fades in over 0.3 s once the page has scrolled 24 px: a quick flick would outrun it).
    if (PHONE && copyS) {
      copyY = copyExit(Math.max(domScroll - L.top, sceneScroll));
      const moved = copyY > 0.05;
      copyS.set("transform", moved ? `translate3d(0px, ${(-copyY).toFixed(1)}px, 0px)` : "none");
      copyS.set("clip-path", moved ? `inset(${(copyY + PHONE_FIT.barBottom).toFixed(1)}px 0px 0px 0px)` : "none");
    }
    captionState(u);
    const relOut = E.inExpo(seg(r * LAB.release, 0, 0.24));
    for (let i = 0; i < caps.length; i++) {
      const c = caps[i]!, st = CAPS[i]!;
      const pin = st.pin, pout = i === 2 ? Math.max(st.pout, relOut) : st.pout;
      const vis = pin > 0 && pout < 1;
      c.el.set("visibility", vis ? "visible" : "hidden");
      if (!vis) continue;
      for (let j = 0; j < c.parts.length; j++) {
        const pj = E.expo(clamp(pin * 1.15 - j * 0.12));
        c.parts[j]!.set("transform", `translateY(${(pout > 0 ? -pout * 105 : (1 - pj) * 105).toFixed(2)}%)`);
      }
    }
    // MATH figure tags: in with the MATH caption, out as the release starts
    const tagA = CAPS[2]!.pin * (1 - relOut);
    if (tagA <= 0.001 || !mathTags) {
      for (const t of tags) t.s.set("opacity", "0");
    } else if (PHONE) {
      // Phones: the offsets scale with the lens zoom (the tags stay on their anchors at every fit), and each tag
      // keeps inside the 20 px gutters, below the bar (and any copy still on screen) and above the caption.
      // SPOT 50 and STRIKE 100 sit side by side on the spot axis; where they would touch, STRIKE drops a line.
      const yMin = Math.max(PHONE_FIT.barBottom, L.copyB - copyY) + 12, yMax = L.capTop - 8 - 16;
      let spot: (typeof tags)[number] | null = null, strike: (typeof tags)[number] | null = null;
      for (const t of tags) {
        project(mathTags[t.key]);
        const x = ((ndc.x + shift[0]!) * 0.5 + 0.5) * L.vw, y = (0.5 - (ndc.y + shift[1]!) * 0.5) * L.vh;
        t.x = clamp(x - t.w / 2, PHONE_FIT.side, L.vw - PHONE_FIT.side - t.w);
        t.y = clamp(t.bnd ? y - 46 * zoom : y + 8 * zoom, yMin, yMax);
        if (t.key === "spot50") spot = t;
        if (t.key === "strike") strike = t;
      }
      if (spot && strike && spot.x < strike.x + strike.w + 8 && strike.x < spot.x + spot.w + 8 && Math.abs(spot.y - strike.y) < 16) {
        strike.y = spot.y + 16;
        if (strike.y > yMax) {
          strike.y = yMax;
          spot.y = Math.max(yMin, yMax - 16);
        }
      }
      for (const t of tags) {
        t.s.set("opacity", String(tagA));
        t.s.set("transform", `translate(${t.x.toFixed(1)}px, ${t.y.toFixed(1)}px)`);
      }
    } else {
      // Desktop and tablets: each tag keeps inside a 16 px gutter (a 1024 px laptop, a portrait iPad and a
      // landscape phone would cut TODAY and ANNOUNCEMENT at the right edge). A side tag pulled left of its
      // tick drops one line below it; a centered tag slides along its line. Where a tag fits (1440 px and up)
      // nothing moves.
      const g = TAG_GUTTER, R = L.vw - g;
      for (const t of tags) {
        project(mathTags[t.key]);
        const x = ((ndc.x + shift[0]!) * 0.5 + 0.5) * L.vw;
        const y = (0.5 - (ndc.y + shift[1]!) * 0.5) * L.vh;
        t.tick = y;
        if (t.side) {
          t.x = Math.max(g, Math.min(x + 8, R - t.w));
          t.pulled = t.x < x + 8;
          t.y = t.pulled ? y + 8 : y - 8;
        } else {
          t.cx = Math.max(g + t.w / 2, Math.min(x, R - t.w / 2));
          t.x = t.cx - t.w / 2;
          t.y = t.bnd ? y - 46 : y + 8;
        }
      }
      // A pulled tag whose line below its tick comes within 4 px of another tag (EXPIRY on the 150 spot tag on a
      // portrait iPad) takes the line above its tick, else its tick's own line, else the lines above that; where
      // none is clear it keeps the line below. Only a tag that meets another moves (here and below), so where
      // every tag fits (1440 px and up) nothing does.
      for (const t of tags) {
        if (!t.pulled || !tagHit(t)) continue;
        const below = t.y;
        let clear = false;
        for (const dy of TAG_LIFT) {
          t.y = t.tick + dy;
          if (!tagHit(t)) {
            clear = true;
            break;
          }
        }
        if (!clear) t.y = below;
      }
      // A centered tag still within TAG_PAD of another (the 150 spot tag at EXPIRY's corner on a short landscape
      // screen) slides along its line, away from it, by at most half its width and inside the gutter.
      for (const t of tags) {
        if (t.side) continue;
        for (const o of tags) {
          if (o === t || !tagsMeet(t, o)) continue;
          const toLeft = o.x - TAG_PAD - (t.x + t.w), toRight = o.x + o.w + TAG_PAD - t.x;
          const dx = -toLeft < toRight ? toLeft : toRight;
          const x0 = t.x;
          if (Math.abs(dx) <= t.w / 2) t.x = Math.max(g, Math.min(R - t.w, t.x + dx));
          if (t.x !== x0 && tagHit(t)) t.x = x0;
          if (t.x !== x0) t.cx = t.x + t.w / 2;
        }
      }
      for (const t of tags) {
        t.s.set("opacity", String(tagA));
        t.s.set("transform", t.side ? `translate(${t.x.toFixed(1)}px, ${t.y.toFixed(1)}px)` : `translate(calc(${t.cx.toFixed(1)}px - 50%), ${t.y.toFixed(1)}px)`);
      }
    }
    // exhibits A and B: faces and covers wait for the particles, then fill (the text is native throughout)
    setFacetsFill(fillT);
    canvasS.set("visibility", fade <= 0.001 || !vao ? "hidden" : "visible");
  }

  // ================================================================ RELEASE targets, measured from the DOM (BRIEF 5.6)
  let relId = 0;
  function measureRelease() {
    const ex = document.getElementById("exhibits");
    if (!ex || !plan) return;
    const secTop = ex.getBoundingClientRect().top;
    const box = (el: Element | null): Box | null => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left, y: r.top - secTop, w: r.width, h: r.height };
    };
    const cards: ReleaseRects["cards"] = [];
    for (const l of plan.letters) {
      const slot = ex.querySelector(`[data-exhibit="${l}"]`);
      const b = box(slot?.querySelector("[data-hot]") ?? slot ?? null);
      if (b) cards.push({ box: b, cover: box(slot?.querySelector("[data-ex-cover]") ?? null) });
    }
    const tabs = plan.tabs ? Array.from(ex.querySelectorAll("[data-ex-tab]")).map((t) => box(t)!) : [];
    const rule = plan.rule ? box(ex.querySelector("[data-ex-rule]")) : null;
    worker.postMessage({ type: "release", id: ++relId, n: drawn, rects: { cards, tabs, rule, clipY: L.relH } });
  }

  // ================================================================ WORKER: the forms, built off the main thread
  const worker = o.worker;
  cleanups.push(() => worker.terminate());
  const onWorker = (msg: WorkerMsg) => {
    if (disposed) return;
    if (msg.type === "error") {
      fail(msg.message);
      return;
    }
    if (msg.type === "release") {
      if (msg.id !== relId) return;
      relCpu = msg.rel;
      relB = msg.bounds;
      if (!lost) uploadRel();
      ready.rel = true;
      labReady();
      wake();
      return;
    }
    cpu[msg.name] = msg.q;
    performance.mark(`facets:${msg.name}`);
    if (msg.name === "mark") {
      cpu.seed = msg.seed!;
      cpu.aux = msg.aux!;
      if (msg.R && msg.R !== markR) {
        markR = msg.R;
        layout();
        resizeGL();
      }
      if (!lost) {
        upload("seed", msg.seed!);
        upload("aux", msg.aux!);
      }
      setLoadProgress(1);
    }
    if (msg.name === "law") ord.m1 = msg.order!;
    if (msg.name === "map") ord.m2 = msg.order!;
    if (msg.name === "math") {
      ord.m3 = msg.order!;
      mathTags = msg.tags!;
    }
    // phones: the form's own fit (PHONE LENS); u holds before its morph until it is ready (readyLimit)
    if (PHONE && msg.name !== "mark") {
      ext[msg.name] = extentsOf(msg.name, msg.q);
      fit[msg.name] = phoneFit(ext[msg.name]!);
    }
    if (!lost) {
      upload(msg.name, msg.q);
      buildVaos();
    }
    ready[msg.name] = true;
    if (msg.name === "math") measureRelease();
    labReady();
    wake();
  };

  function fail(reason: string) {
    if (disposed) return;
    if (process.env.NODE_ENV !== "production") console.warn(`facets: ${reason}`);
    stop();
    copyS?.clear();
    canvasS.set("visibility", "hidden");
    setLoadProgress(1);
    releaseFacets();
    o.onStill(true);
  }

  try {
    layout();
    resizeGL();
  } catch (err) {
    fail(String(err));
    worker.terminate();
    return () => {};
  }
  performance.mark("facets:context");
  worker.onmessage = (e: MessageEvent<WorkerMsg>) => onWorker(e.data);
  for (const e of o.inbox.splice(0)) onWorker(e.data as WorkerMsg);
  // the program compiles in its own task (in the background where the browser can)
  window.setTimeout(() => {
    if (disposed) return;
    buildProgram(() => {
      performance.mark("facets:program");
      resizeGL();
      labReady();
      wake();
    });
  }, 0);

  // ================================================================ context loss: still tier in place, rebuilt on restore
  const onLost = (e: Event) => {
    e.preventDefault();
    lost = true;
    stop();
    // the still tier has no pin: the copy stands where it was laid out
    copyS?.clear();
    releaseFacets();
    o.onStill(true);
  };
  const onRestored = () => {
    lost = false;
    o.onStill(false);
    requestAnimationFrame(() => {
      if (disposed) return;
      layout();
      rebuildGL(() => {
        measureRelease();
        wake();
      });
    });
  };
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);
  cleanups.push(() => {
    canvas.removeEventListener("webglcontextlost", onLost);
    canvas.removeEventListener("webglcontextrestored", onRestored);
  });

  // ================================================================ resize (debounced 120 ms), exhibits layout changes
  // A phone's URL bar resizes the window as it slides (innerHeight moves in iOS Safari and Chrome Android),
  // but the stage, its travel and the canvas are sized in vh, which both hold at the large viewport. The
  // key below does not change under a sliding bar, so the sequence never re-measures, restarts or jumps.
  const ex = document.getElementById("exhibits");
  let resizeT = 0;
  let sizeKey = "";
  let forceNext = false;
  let relayouts = 0;
  // phones: the copy column's height is in the key, since a reflow of the copy (web fonts) moves the lock box
  const resizeKey = () =>
    `${canvas.clientWidth}x${canvas.clientHeight}@${window.devicePixelRatio}:${root.offsetHeight}:${PHONE ? (copyCol?.offsetHeight ?? 0) : 0}:${ex ? `${ex.offsetWidth}x${ex.offsetHeight}` : "-"}`;
  const relayout = (force: boolean) => {
    forceNext ||= force;
    window.clearTimeout(resizeT);
    resizeT = window.setTimeout(() => {
      if (disposed) return;
      const key = resizeKey();
      if (!forceNext && key === sizeKey) return;
      forceNext = false;
      sizeKey = key;
      relayouts++;
      layout();
      resizeGL();
      if (ready.math) measureRelease();
      if (o.lab) labRedraw();
      else wake();
    }, 120);
  };
  const onResize = () => relayout(false);
  window.addEventListener("resize", onResize);
  const ro = new ResizeObserver(onResize);
  ro.observe(root);
  if (ex) ro.observe(ex);
  if (copyCol && PHONE) ro.observe(copyCol);
  cleanups.push(() => {
    window.removeEventListener("resize", onResize);
    ro.disconnect();
    window.clearTimeout(resizeT);
  });
  // web fonts reflow the exhibits' text without always changing their box: measure again regardless
  document.fonts?.ready.then(() => relayout(true));
  const themeMo = new MutationObserver(() => {
    applyTheme();
    wake();
  });
  themeMo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  cleanups.push(() => themeMo.disconnect());

  // ================================================================ LAB: renderAt(t) under the render contract (development only)
  let labT = 0;
  function labState(t: number) {
    if (t < LAB.intro) return { scroll: 0, t };
    if (t < LAB.intro + LAB.scroll) return { scroll: ((t - LAB.intro) / LAB.scroll) * L.P, t };
    return { scroll: L.P + clamp((t - LAB.intro - LAB.scroll) / LAB.release) * L.relH, t };
  }
  function labFrame(t: number) {
    labT = t;
    const s = labState(t);
    window.scrollTo(0, L.top + s.scroll);
    const dom = window.scrollY;
    const r = clamp((s.scroll - L.P) / L.relH);
    window.__heroSeek?.(t);
    const hand = r >= HAND_AT ? (r - HAND_AT) * LAB.release : -1;
    drawFrame(s.t, s.scroll, dom, s.t, E.sine(seg(s.t, 1.6, 3.1)), hand, hand, 1);
  }
  function labRedraw() {
    if (ready.mark) labFrame(labT);
  }
  function labReady() {
    if (!o.lab) return;
    if (prog && ready.mark && ready.law && ready.map && ready.math && ready.rel && !window.__ready) {
      window.renderAt = labFrame;
      const q = new URLSearchParams(window.location.search);
      labFrame(q.has("t") ? Number(q.get("t")) || 0 : 0);
      window.__ready = true;
    }
  }
  if (o.lab) {
    window.MOTION = { width: 1536, height: 864, fps: 60, duration: 14.6, loop: false, poster: 1.6, skipDocumentAnimations: true };
    window.__ready = false;
    // still plates for the still tier (BRIEF 11): one frame at u with lens shift (0, 0), over the theater ground
    window.__facetsPlate = (u: number) => {
      plateMode = true;
      const s = u * L.P;
      window.scrollTo(0, L.top + s);
      drawFrame(1.6 + u * LAB.scroll, s, window.scrollY, 1.6 + u * LAB.scroll, 1, -1, -1, 1);
      plateMode = false;
      const c = document.createElement("canvas");
      c.width = canvas.width;
      c.height = canvas.height;
      const g = c.getContext("2d")!;
      const grad = g.createRadialGradient(c.width * 0.5, c.height * 0.52, 0, c.width * 0.5, c.height * 0.52, 0.6 * Math.max(c.width, c.height));
      grad.addColorStop(0, "#10243e");
      grad.addColorStop(1, "#0b1b2e");
      g.fillStyle = grad;
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(canvas, 0, 0);
      return c.toDataURL("image/webp", 0.78);
    };
    canvasS.set("visibility", "visible");
    cleanups.push(() => {
      delete window.renderAt;
      delete window.__facetsPlate;
      delete window.MOTION;
    });
  }

  // ================================================================ LIVE: native scroll, render on demand (BRIEF 12)
  let running = false;
  let raf = 0;
  let t0 = -1;
  let scrollAbs = window.scrollY;
  let sceneY = 0;
  let vel = 0;
  let last = 0;
  let lastInput = 0;
  /** performance.now() when r crossed 0.78 (-1 below it); the faces latch filled once filled. */
  let handoffAt = -1;
  let filled = false;
  /** The canvas hid after the handoff fade; backAt starts the 0.24 s fade-in when the visitor scrolls back. */
  let parked = false;
  let backAt = -1;
  let inView = true;
  let firstFrame = false;
  let frameN = 0;
  const W = 2 * Math.PI * 3.5;
  const PW = 2 * Math.PI * 1.2;
  // STEP-DOWN state: the rung in force, one waiting for a calm frame, and the measuring window
  const win = new Float32Array(WINDOW), winSorted = new Float32Array(WINDOW);
  let nWin = 0;
  let warm = WARM;
  let rung = 0;
  let prevRung = 0;
  let pendingRung = -1;
  /** The 75th percentile that triggered the last rung (0: no rung waiting to be judged). */
  let judgedP75 = 0;
  /** Rungs in a row that bought nothing, and the rung that streak began from. */
  let duds = 0;
  let dudFrom = 0;
  let ladderDone = false;
  const ladderLog: { t: number; rung: number; pr: number; n: number; p75: number; why: string; gpu?: number }[] = [];
  // STEP-DOWN, GPU clock (desktop tier only; see STEP-DOWN): a slow window's step waits on GPU_PROBE timed frames
  type TimerExt = { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number };
  const timer = PHONE ? null : (gl.getExtension("EXT_disjoint_timer_query_webgl2") as TimerExt | null);
  let probe: { next: number; p75: number; queries: WebGLQuery[]; ms: number[]; issued: number; ticks: number } | null = null;
  /** COVER PRIME: the held cards' covers mount at the first calm frame this long after the first frame. */
  const PRIME_MS = 1600;
  let firstAt = -1;
  let primed = false;
  // frame stats for the perf harness (qa/facets/measure.mjs): rendered frames, their interval and main-thread cost
  const STATS = 2048;
  const statDt = new Float32Array(STATS), statCpu = new Float32Array(STATS), statY = new Float32Array(STATS);
  let statN = 0;
  const introOffset = o.loaderVisit ? LOADER_INTRO_AT : 0;
  // IDLE SPIN state: the angle (radians, never reset), the speed ramp (0 to 1, eased), the last drawn frame
  let spinA = 0;
  let spinV = 0;
  let drawnAt = -1;
  // reduced motion switched on mid-visit: no spin from then on (the still tier never runs the engine)
  // HOLD SWEEP state: the speed ramp (0 to 1), the cycle clock (s, from TODAY), the slice's eased position along
  // the time axis (0 TODAY to 1 EXPIRY) and the strength last drawn
  let sweepV = 0;
  let sweepT = 0;
  let sweepPos = 0;
  let sweepDrawn = 0;
  /** The slice's strength at cycle time t (0 while dark); writes its position to sweepPos. */
  function sweepAt(t: number) {
    const k = (t % SWEEP.period) / (SWEEP.period * SWEEP.travel);
    if (k >= 1) {
      sweepPos = 1;
      return 0;
    }
    sweepPos = E.sine(k);
    return E.sine(seg(k, 0, 0.18)) * (1 - E.sine(seg(k, 0.6, 1)));
  }
  const rmq = window.matchMedia("(prefers-reduced-motion: reduce)");
  let spinOk = !rmq.matches;
  const onRm = () => {
    spinOk = !rmq.matches;
    wake();
  };
  rmq.addEventListener("change", onRm);
  cleanups.push(() => rmq.removeEventListener("change", onRm));

  /** The scroll the scene may show: u holds at the last ready form (at most about 300 ms). */
  function readyLimit() {
    if (!ready.law) return WIN.m1[0] * L.P - 0.5;
    if (!ready.map) return WIN.m2[0] * L.P - 0.5;
    if (!ready.math) return WIN.m3[0] * L.P - 0.5;
    // the release waits for its targets, and for a particle rung's fade (at most THIN_S)
    if (!ready.rel || thinAt >= 0) return L.P;
    return Infinity;
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    running = false;
  }
  function wake() {
    if (o.lab || disposed || lost || !ready.mark || !prog) return;
    lastInput = performance.now();
    if (running || document.hidden || !inView) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
  function tick(now: number) {
    raf = 0;
    if (disposed) return;
    const target = scrollAbs - L.top;
    if (t0 < 0) {
      t0 = now - introOffset * 1000;
      sceneY = target;
    }
    const dtMs = now - last;
    const dt = Math.min(0.05, dtMs / 1000);
    last = now;
    // critically damped follower on the scene's sample of scrollY (the page's own scroll stays native)
    const goal = Math.min(target, readyLimit());
    const x = sceneY - goal, ex = Math.exp(-W * dt);
    const nx = (x + (vel + W * x) * dt) * ex;
    vel = (vel - W * (vel + W * x) * dt) * ex;
    sceneY = goal + nx;
    // pointer spring (critically damped, 1.2 Hz): the camera settles slower than the particles
    const pex = Math.exp(-PW * dt);
    const px = pointer.x - pointer.tx, py = pointer.y - pointer.ty;
    const npx = (px + (pointer.vx + PW * px) * dt) * pex, npy = (py + (pointer.vy + PW * py) * dt) * pex;
    pointer.vx = (pointer.vx - PW * (pointer.vx + PW * px) * dt) * pex;
    pointer.vy = (pointer.vy - PW * (pointer.vy + PW * py) * dt) * pex;
    pointer.x = pointer.tx + npx;
    pointer.y = pointer.ty + npy;

    const introT = (now - t0) / 1000;
    // handoff (BRIEF 6.6): at r 0.78 the faces fill (0.30 s), 0.12 s later the particles fade (0.36 s) and the
    // canvas parks; below r 0.70 they fade back in over 0.24 s and scrub in reverse; the faces stay filled
    const r = clamp((target - L.P) / L.relH);
    if (r >= HAND_AT && handoffAt < 0 && ready.rel) handoffAt = now;
    if (r < HAND_AT - 0.08 && handoffAt >= 0) {
      handoffAt = -1;
      if (parked) backAt = now;
      parked = false;
    }
    const hand = handoffAt < 0 ? -1 : (now - handoffAt) / 1000;
    if (hand >= FILLED_S) filled = true;
    const fadeIn = backAt < 0 ? 1 : E.enter(seg((now - backAt) / 1000, 0, 0.24));
    if (fadeIn >= 1) backAt = -1;
    const idle = (now - lastInput) / 1000;
    const amb = E.sine(seg(introT, 1.6, 3.1)) * (1 - E.sine(seg(idle, 12, 13.5)));
    const settled = Math.abs(nx) < 1e-4 * L.P && Math.abs(vel) < 0.01 && Math.abs(npx) < 1e-4 && Math.abs(npy) < 1e-4;
    // IDLE SPIN: with the page and the scene both at the lock the turn eases in; once the scroll leaves it,
    // out (the angle holds where it stops, and the next turn starts from there)
    const atLock = spinOk && target <= 0.5 && sceneY <= 0.5 && introT >= SPIN.at;
    spinV = atLock ? Math.min(1, spinV + dt / SPIN.ease) : Math.max(0, spinV - dt / SPIN.stop);
    // the rate lingers at the front (cos a near 1) and hurries through the edge-on and mirrored stretches
    if (spinV > 0) spinA = (spinA + E.sine(spinV) * SPIN_W0 * (1 - SPIN.dwell * Math.cos(spinA)) * dt) % (2 * Math.PI);
    // HOLD SWEEP: with the page and the scene both resting in the MATH hold (the scroll still; a pointer may
    // move) the slice eases in, a fresh cycle from TODAY each time it starts from rest; otherwise out
    const holdY = WIN.m3[1] * L.P;
    const inHold = spinOk && mathTags !== null && target >= holdY && target <= L.P && sceneY >= holdY && sceneY <= L.P && Math.abs(nx) < 1e-4 * L.P && Math.abs(vel) < 0.01;
    if (inHold && sweepV === 0) sweepT = 0;
    sweepV = inHold ? Math.min(1, sweepV + dt / SWEEP.ease) : Math.max(0, sweepV - dt / SWEEP.stop);
    if (sweepV > 0) sweepT += dt;
    const sweepA = sweepV > 0 && mathTags ? sweepAt(sweepT) * E.sine(sweepV) : 0;
    const sweepZ = mathTags ? mathTags.today[2] + (mathTags.expiry[2] - mathTags.today[2]) * sweepPos : 0;
    // STEP-DOWN: a waiting rung applies on a calm frame, inside the frame it draws (no blank, no pop)
    if (pendingRung >= 0 && calmAt(introT, sceneY)) applyRung(pendingRung, now);
    let thin = -1;
    if (thinAt >= 0) {
      const k = (now - thinAt) / 1000 / THIN_S;
      if (k >= 1) thinAt = -1;
      else thin = E.sine(k);
    }
    const fading = (hand >= 0 && hand < 0.6) || backAt >= 0 || thinAt >= 0;
    // STEP-DOWN: a rung waiting to be judged (or a GPU probe) keeps the frames at the full rate on the stage,
    // so the rung is judged in the hold it applied at
    const onStage = sceneY <= L.P;
    const judging = onStage && !ladderDone && pendingRung < 0 && (judgedP75 > 0 || probe !== null);
    const active = introT < 3.1 || !settled || fading || judging;
    // ambient-only frames run at 30 fps; spin and sweep frames at the display rate (SPIN_MIN_MS), a sweep's
    // only while its slice shows (and the one frame that clears it)
    const spinFrame = spinV > 0 && now - drawnAt >= SPIN_MIN_MS;
    const sweepFrame = (sweepA > 0 || sweepDrawn > 0) && now - drawnAt >= SPIN_MIN_MS;
    if (active || spinFrame || sweepFrame || (spinV === 0 && (frameN++ & 1) === 0)) {
      const c0 = performance.now();
      drawnAt = now;
      sweepDrawn = sweepA;
      const q = probe && timer && onStage && !lost && probe.issued < GPU_PROBE ? gl!.createQuery() : null;
      if (q) gl!.beginQuery(timer!.TIME_ELAPSED_EXT, q);
      drawFrame(introT, sceneY, scrollAbs, introT, amb, hand, filled ? 1 : hand, fadeIn, thin, spinA, sweepZ, sweepA);
      if (q) {
        gl!.endQuery(timer!.TIME_ELAPSED_EXT);
        probe!.queries.push(q);
        probe!.issued++;
      }
      statDt[statN % STATS] = dtMs;
      statCpu[statN % STATS] = performance.now() - c0;
      statY[statN % STATS] = sceneY;
      statN++;
      if (hand >= 0.6 && lastFade <= 0.001) parked = true;
      if (!firstFrame) {
        firstFrame = true;
        firstAt = now;
        root.dataset.facetsLive = "";
        performance.mark("facets:first-frame");
      }
    }
    if (probe) readProbe(now);
    // COVER PRIME (handoff.ts): the held cards' covers mount while the mark is locked or a form holds, never
    // mid-morph, in a task of their own
    if (!primed && firstAt >= 0 && now - firstAt >= PRIME_MS && settled && calmAt(introT, sceneY)) {
      primed = true;
      window.setTimeout(primeCovers, 0);
    }
    // STEP-DOWN: measure active frames on the stage only (ambient frames run at 30 fps by design, and a frame
    // that only spins the mark is never a reason to step; the release is main-thread bound on a phone, where
    // no rung helps), never during a fade or a GPU probe
    if (active && onStage && !ladderDone && pendingRung < 0 && probe === null && thinAt < 0 && dtMs > 0 && dtMs < 200) {
      if (warm > 0) warm--;
      else {
        win[nWin++] = dtMs;
        if (nWin === WINDOW) {
          nWin = 0;
          judge(now);
        }
      }
    }
    // the spin keeps the loop running for as long as the page sits at the lock, the sweep for as long as it rests
    // in the MATH hold (in view, tab visible)
    const busy = (active || idle < 13.5 || atLock || spinV > 0 || inHold || sweepV > 0 || sweepDrawn > 0) && !(parked && backAt < 0);
    // PARK BEFORE STOPPING: the canvas is fixed over the exhibits, so a stage that has left the screen past the
    // handoff (on a phone the stage's bottom edge leaves at r 1.0, the end of a normal swipe; on desktop a
    // fling) keeps ticking until the fade has run and the canvas has parked. Anything else that stops it out
    // of view there (a release not yet built, a hidden tab) latches the handoff's end state at once, so the
    // last frame never stays over the cards.
    const past = target >= L.P + HAND_AT * L.relH;
    const finishing = !inView && past && handoffAt >= 0 && !parked;
    if (busy && !document.hidden && (inView || finishing)) raf = requestAnimationFrame(tick);
    else {
      running = false;
      if (!inView && past && !parked) parkNow(target);
    }
  }
  /** The handoff's end state at once: faces filled, the canvas parked and hidden, the scene at the scroll. */
  function parkNow(target: number) {
    if (handoffAt < 0) handoffAt = performance.now() - 10000;
    filled = true;
    parked = true;
    backAt = -1;
    sceneY = Math.min(target, readyLimit());
    vel = 0;
    setFacetsFill(1);
    canvasS.set("visibility", "hidden");
  }
  /**
   * The locked mark after the intro (facing the camera: IDLE SPIN), or a hold: no morph, no release (STEP-DOWN
   * applies only here).
   */
  function calmAt(introT: number, y: number) {
    if (y > L.P) return false;
    const u = clamp(y / L.P);
    if (u < WIN.m1[0]) return introT >= LOADER_INTRO_AT && Math.cos(spinA) > SPIN.facing;
    return (u >= WIN.m1[1] && u < WIN.m2[0]) || (u >= WIN.m2[1] && u < WIN.m3[0]) || u >= WIN.m3[1];
  }
  /** The next rung that changes something on this device, or -1. */
  function nextRung(from: number) {
    const dpr = window.devicePixelRatio || 1;
    const [cap0, n0] = LAD[from]!;
    for (let i = from + 1; i < LAD.length; i++) {
      const [cap, n] = LAD[i]!;
      if (Math.min(dpr, cap) !== Math.min(dpr, cap0) || n !== n0) return i;
    }
    return -1;
  }
  function judge(now: number) {
    winSorted.set(win);
    winSorted.sort();
    const p75 = winSorted[Math.floor(WINDOW * 0.75)]!;
    const before = judgedP75;
    judgedP75 = 0;
    if (p75 <= SLOW_MS) {
      duds = 0;
      return;
    }
    if (before > 0) {
      // this window judges the last rung: a dud bought less than 8 percent
      if (p75 > 0.92 * before) {
        if (duds === 0) dudFrom = prevRung;
        duds++;
      } else duds = 0;
      if (duds >= DUDS) {
        // the cadence is capped outside the page: back to where the streak began, stop
        ladderDone = true;
        pendingRung = dudFrom;
        ladderLog.push({ t: now, rung: dudFrom, pr: 0, n: 0, p75, why: "capped" });
        return;
      }
    }
    const nx = nextRung(rung);
    if (nx < 0) {
      ladderDone = true;
      ladderLog.push({ t: now, rung, pr: L.pr, n: drawn, p75, why: "floor" });
      return;
    }
    if (timer && !lost) {
      // ask the GPU first (STEP-DOWN): the step waits on its clock
      probe = { next: nx, p75, queries: [], ms: [], issued: 0, ticks: 0 };
      return;
    }
    step(nx, p75, now);
  }
  function step(nx: number, p75: number, now: number, gpu?: number) {
    pendingRung = nx;
    judgedP75 = p75;
    ladderLog.push({ t: now, rung: nx, pr: 0, n: 0, p75, why: "slow", gpu });
  }
  /** Collects the probe's GPU times as they resolve, then steps, or stops the ladder if the GPU idles. */
  function readProbe(now: number) {
    const pr = probe!;
    pr.ticks++;
    if (lost) {
      probe = null;
      return;
    }
    const disjoint = gl!.getParameter(timer!.GPU_DISJOINT_EXT) as boolean;
    while (pr.queries.length) {
      const q = pr.queries[0]!;
      if (!gl!.getQueryParameter(q, gl!.QUERY_RESULT_AVAILABLE)) break;
      if (!disjoint) pr.ms.push((gl!.getQueryParameter(q, gl!.QUERY_RESULT) as number) / 1e6);
      gl!.deleteQuery(q);
      pr.queries.shift();
    }
    const done = pr.issued >= GPU_PROBE && pr.queries.length === 0;
    if (!done && pr.ticks < 180) return;
    for (const q of pr.queries) gl!.deleteQuery(q);
    probe = null;
    const ms = pr.ms.sort((a, b) => a - b);
    const gpu = ms.length ? ms[ms.length >> 1]! : -1;
    if (ms.length >= 3 && gpu < GPU_CAPPED_MS) {
      // slow frames on an idle GPU: a capped cadence (or the main thread): no rung can help
      ladderDone = true;
      ladderLog.push({ t: now, rung, pr: L.pr, n: drawn, p75: pr.p75, why: "capped", gpu });
      return;
    }
    step(pr.next, pr.p75, now, gpu < 0 ? undefined : gpu);
  }
  function applyRung(i: number, now: number) {
    pendingRung = -1;
    prevRung = rung;
    rung = i;
    const [cap, n] = LAD[i]!;
    if (cap !== dprCap) {
      dprCap = cap;
      layout();
      resizeGL();
    }
    if (n !== drawn) {
      // a fade from the count in force (or still fading: its larger end) to the new one
      thinFrom = thinAt >= 0 ? Math.max(drawn, thinFrom) : drawn;
      drawn = n;
      thinAt = now;
      // the release targets are paired per count: rebuild them for the new one (the release waits)
      ready.rel = false;
      measureRelease();
    }
    warm = 12;
    nWin = 0;
    // the log entry of this decision gets the applied DPR, count and time
    const last = ladderLog[ladderLog.length - 1];
    if (last && last.rung === i && last.n === 0) {
      last.pr = L.pr;
      last.n = drawn;
      last.t = now;
    }
    root.dataset.facetsStep = String(i);
  }

  if (!o.lab) {
    const onScroll = () => {
      scrollAbs = window.scrollY;
      wake();
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.tx = ((e.clientX / L.vw) * 2 - 1) * 0.22;
      pointer.ty = -((e.clientY / L.vh) * 2 - 1) * 0.12;
      wake();
    };
    const onVis = () => {
      if (!document.hidden) wake();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (fine) window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    const io = new IntersectionObserver((entries) => {
      const e = entries[entries.length - 1];
      if (!e) return;
      inView = e.isIntersecting;
      if (inView) wake();
    });
    io.observe(root);
    cleanups.push(() => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVis);
      io.disconnect();
    });
    // faces an earlier engine filled (the tier changed under the visitor) stay filled
    if (facetsFill().fill >= FILLED_S) filled = true;
    // a visit that lands past the release (a reload or a deep link): the faces are filled already
    if (scrollAbs - L.top > L.P + HAND_AT * L.relH) {
      handoffAt = performance.now() - 10000;
      filled = true;
      parked = true;
      setFacetsFill(1);
    }
    // perf harness (qa/facets/measure.mjs reads it): frame counts and the tier steps
    window.__facets = {
      get P() { return L.P; },
      get relH() { return L.relH; },
      get drawn() { return drawn; },
      get pr() { return L.pr; },
      get running() { return running; },
      get step() { return rung; },
      get tier() { return o.tier; },
      /** the lens in force (zoom, shift) and the phone copy's exit offset, px */
      get lens() { return { zoom, sx: shift[0], sy: shift[1], copyY }; },
      /** IDLE SPIN: the mark's angle (degrees) and its speed ramp (0 to 1) */
      get spin() { return { deg: spinA / DEG, v: spinV }; },
      /** HOLD SWEEP: its speed ramp, the strength last drawn, the slice's position (0 TODAY to 1 EXPIRY), cycle s */
      get sweep() { return { v: sweepV, a: sweepDrawn, travel: sweepPos, t: sweepT }; },
      /** debounced relayouts that went through (a sliding URL bar must not add any) */
      get layouts() { return relayouts; },
      /** STEP-DOWN decisions: time, rung, its DPR and count, the window's 75th percentile, why */
      get ladder() { return ladderLog.slice(); },
      get frames() { return statN; },
      /** the last n rendered frames: [interval ms, main-thread ms] */
      stats: (n: number) => {
        const k = Math.min(n, statN, STATS), dt: number[] = [], cpu: number[] = [], y: number[] = [];
        for (let i = statN - k; i < statN; i++) { dt.push(statDt[i % STATS]!); cpu.push(statCpu[i % STATS]!); y.push(statY[i % STATS]!); }
        return { dt, cpu, y };
      },
    };
  }

  return (keepContext = false) => {
    disposed = true;
    stop();
    for (const f of cleanups.splice(0)) f();
    caps.forEach((c) => {
      c.el.clear();
      c.parts.forEach((p) => p.clear());
    });
    tags.forEach((t) => t.s.clear());
    copyS?.clear();
    poster.clear();
    canvasS.clear();
    delete root.dataset.facetsLive;
    delete window.__facets;
    if (keepContext && !gl.isContextLost()) {
      // the next engine takes this context: leave it clean
      gl.bindVertexArray(null);
      for (const v of vaos) if (v) gl.deleteVertexArray(v);
      for (const b of Object.values(buf)) if (b) gl.deleteBuffer(b);
      if (probe) for (const q of probe.queries) gl.deleteQuery(q);
      if (prog) gl.deleteProgram(prog);
      for (const sh of shaders) gl.deleteShader(sh);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      return;
    }
    const ext = gl.getExtension("WEBGL_lose_context");
    ext?.loseContext();
  };
}
