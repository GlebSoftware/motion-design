/**
 * The contract between Facets (the Home hero) and the Exhibits section it releases into (MOTION_SCRIPT.md,
 * HOME FACETS, RELEASE). Tiny and dependency free: ExhibitsSection imports it from its own async chunk.
 *
 * The plan says which parts of the exhibits index the particles land on: card A (and B where it stands in
 * the same row at the landing), the Exhibits rule, and on desktop the six index tabs. While Facets holds
 * them, those parts wait unseen (the card text stays native) and skip their own entrance; at the handoff
 * Facets reports seconds since the handoff (fill) and the section fills the faces and covers under the
 * landed particles. release() lets go at once (still tier, WebGL failure, context lost): everything shows.
 */
/** The index letters a card can carry (the site read this type from its content file). */
export type ExhibitLetter = "A" | "B" | "C" | "D" | "E" | "F";

/** A desktop with WebGL2, a phone under 768 px (both animated), or still frames. */
export type FacetsTier = "A" | "C" | "S";

export interface FacetsPlan {
  phone: boolean;
  /** Cards that receive particles, in order (their faces and covers fill at the handoff). */
  letters: ExhibitLetter[];
  rule: boolean;
  tabs: boolean;
}

/**
 * The tier this visit runs, read on the client (BRIEF 5.1 as amended by Gleb, 2026-10-27: phones get the
 * animation). Every device with WebGL2 animates: A on desktop, C under 768 px. Still frames (S) only for
 * reduced motion or no WebGL2 here, and from the engine for a context that fails or is lost. There is no
 * hardware guess: iPhone Safari caps navigator.hardwareConcurrency and many Android phones report 4 GB of
 * deviceMemory, so those reads sent real phones to stills. A slow device steps its resolution and particle
 * count down at runtime instead (engine.ts, STEP-DOWN) and keeps the animation.
 */
export function facetsTier(): FacetsTier {
  if (typeof window === "undefined") return "S";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "S";
  if (typeof WebGL2RenderingContext === "undefined") return "S";
  return window.matchMedia("(max-width: 767px)").matches ? "C" : "A";
}

type Listener = () => void;
const listeners = new Set<Listener>();
const planListeners = new Set<Listener>();
const primeListeners = new Set<Listener>();
let cache: { root: Element; plan: FacetsPlan | null } | null = null;
const state = { fill: -1, released: false };
let planGen = 0;
let primed = false;

function notify() {
  for (const fn of listeners) fn();
}

/**
 * The plan for this page view, or null when nothing is held (no Facets on the page, or the still tier).
 * Computed once per Facets root, by whichever side asks first, so both agree.
 */
export function facetsPlan(): FacetsPlan | null {
  if (typeof document === "undefined") return null;
  const root = document.querySelector("[data-facets-root]");
  if (!root) return null;
  if (cache && cache.root === root) return cache.plan;
  state.fill = -1;
  state.released = false;
  const tier = facetsTier();
  let plan: FacetsPlan | null = null;
  if (tier !== "S") {
    const phone = tier === "C";
    const letters: ExhibitLetter[] = ["A"];
    if (!phone) {
      // B joins only where it shares A's row at the landing (1280 px and up): its top is in view at r = 1
      const ex = document.getElementById("exhibits");
      const b = ex?.querySelector('[data-exhibit="B"]');
      if (ex && b && b.getBoundingClientRect().top - ex.getBoundingClientRect().top < 0.5 * window.innerHeight) letters.push("B");
    }
    plan = { phone, letters, rule: true, tabs: !phone };
  }
  cache = { root, plan };
  return plan;
}

/**
 * Forget the plan (FacetsClient, when the stage unmounts or the tier changes across 768 px): the next
 * facetsPlan() computes it again for the new tier, and the exhibits section re-plans (onFacetsPlan). It also
 * lets go of the cached root, which a client navigation away from Home would otherwise keep alive. A tier
 * change keeps faces that have filled (keepFilled): the next engine latches them, so turning the phone over
 * the exhibits never blanks them while it boots.
 */
export function resetFacetsPlan(keepFilled = false) {
  const filled = keepFilled && (state.released || state.fill >= FILLED_S);
  cache = null;
  state.fill = filled ? 1 : -1;
  state.released = false;
  planGen++;
  for (const fn of planListeners) fn();
}

/** A counter that moves whenever the plan is reset (for useSyncExternalStore). */
export const facetsPlanGen = () => planGen;

export function onFacetsPlan(fn: Listener) {
  planListeners.add(fn);
  return () => {
    planListeners.delete(fn);
  };
}

/** Seconds on the handoff clock by which every held face has filled (B ends 0.38 s in). */
export const FILLED_S = 0.38;

/** Seconds since the handoff began (-1 before it), and whether the hold was let go at once. */
export const facetsFill = () => state;

/** Facets: the handoff clock (live mode latches it once the faces have filled; lab mode scrubs it). */
export function setFacetsFill(t: number) {
  if (state.released || t === state.fill) return;
  state.fill = t;
  notify();
}

/** Let go of everything held, at once. */
export function releaseFacets() {
  if (state.released) return;
  state.released = true;
  notify();
}

/** Tells the listeners to read the state again (the exhibits section marked or unmarked its held cards). */
export function nudgeFacets() {
  notify();
}

export function onFacetsFill(fn: Listener) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/**
 * The covers ExhibitsSection marks data-facets-prime (the held cards', and on a phone the two after A) mount
 * while the mark is locked (the engine calls primeCovers at the first calm frame 1.6 s after its first
 * frame), so their SVG is never inserted during a morph or the pour: about 450 elements committed,
 * restyled and laid out in one frame read as a freeze in SYSTEMS on a mid-range phone.
 */
export const coversPrimed = () => primed;

export function primeCovers() {
  if (primed) return;
  primed = true;
  for (const fn of primeListeners) fn();
}

export function onCoversPrime(fn: Listener) {
  primeListeners.add(fn);
  return () => {
    primeListeners.delete(fn);
  };
}
