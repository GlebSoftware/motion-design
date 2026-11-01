/**
 * Zone detection for the fixed chrome (TopBar, page transition, Cursor).
 *
 * The TopBar asks which SECTION sits under it, never which element: a dark exhibit cover inside the
 * snow Exhibits section is part of a light section, so the bar stays light over it (round 1 P1).
 * From the element under a point, the walk climbs to the nearest zone box:
 *   - an element with `data-bar-zone="light" | "theater"` (the stage sets it per scroll frame),
 *   - a page band: section, header, footer, nav,
 *   - a direct child of main or of the page-transition content (a band with no semantic tag).
 * At each zone box, in order: an explicit data-bar-zone decides; the `.theater` class decides; an
 * opaque background (alpha at least 0.5) decides by luminance. A box that decides nothing (a
 * transparent section) hands the question to the next zone box up. Cards, covers, and other
 * elements inside a band never decide. With no decision the document theme answers.
 *
 * `zoneOf` (the cursor's question) keeps the element-level answer: the ring sits on whatever is
 * under the pointer, cover included.
 */
export type Zone = "light" | "theater";

const LUMA_THEATER = 0.5;
const OPAQUE = 0.5;
const BAND = "section, header, footer, nav";

function parseColor(s: string): [number, number, number, number] | null {
  // Chrome serializes computed colors as rgb()/rgba(), or color(srgb r g b / a) for color-mix().
  let m = s.match(/^rgba?\(([^)]+)\)$/);
  if (m && m[1]) {
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    if (p.length < 3) return null;
    return [(p[0] ?? 0) / 255, (p[1] ?? 0) / 255, (p[2] ?? 0) / 255, p[3] ?? 1];
  }
  m = s.match(/^color\(srgb\s+([^)]+)\)$/);
  if (m && m[1]) {
    const [rgb, a] = m[1].split("/");
    const p = (rgb ?? "").trim().split(/\s+/).map(Number);
    return [p[0] ?? 0, p[1] ?? 0, p[2] ?? 0, a !== undefined ? Number(a) : 1];
  }
  return null;
}

const docZone = (): Zone =>
  typeof document !== "undefined" && document.documentElement.getAttribute("data-theme") === "dark" ? "theater" : "light";

/** The zone one element paints, or null when it paints none (transparent, no class, no attribute). */
function decides(n: Element): Zone | null {
  const z = n.getAttribute("data-bar-zone");
  if (z === "light" || z === "theater") return z;
  if (n.classList.contains("theater")) return "theater";
  const c = parseColor(getComputedStyle(n).backgroundColor);
  if (c && c[3] >= OPAQUE) return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] < LUMA_THEATER ? "theater" : "light";
  return null;
}

/** Is this element a page band the TopBar can sit over? */
function isZoneBox(n: Element): boolean {
  if (n.hasAttribute("data-bar-zone")) return true;
  if (n.matches(BAND)) return true;
  const p = n.parentElement;
  return !!p && (p.id === "main" || p.hasAttribute("data-pt-content"));
}

/** The zone of the section an element belongs to (the TopBar's question). */
export function sectionZoneOf(el: Element | null): Zone {
  for (let n: Element | null = el; n && n !== document.documentElement && n !== document.body; n = n.parentElement) {
    if (!isZoneBox(n)) continue;
    const z = decides(n);
    if (z) return z;
  }
  return docZone();
}

/** The zone an element itself sits in, cover and card included (the cursor's question). */
export function zoneOf(el: Element | null): Zone {
  for (let n: Element | null = el; n && n !== document.documentElement; n = n.parentElement) {
    const z = decides(n);
    if (z) return z;
  }
  return docZone();
}

/** First page element under a viewport point, skipping the chrome itself and tooling overlays. */
function pageElementAt(x: number, y: number, skip: (Element | null)[]): Element | null {
  for (const el of document.elementsFromPoint(x, y)) {
    if (skip.some((s) => s?.contains(el))) continue;
    // Tooling overlays (custom elements such as the Next dev portal) carry no zone.
    if (el.tagName.includes("-")) continue;
    if (el === document.documentElement || el === document.body) return null;
    return el;
  }
  return null;
}

/** True while a page transition or a theme reveal owns the bar's zone (hit testing sees only the root). */
export const zoneLocked = () => {
  const c = document.documentElement.classList;
  return c.contains("pt-active") || c.contains("pt-vt") || c.contains("theme-vt");
};

/**
 * The section zone along a horizontal line (the bar's center line): the majority of the samples.
 * Null while a transition owns the zone, so the caller keeps the zone it had.
 */
export function bandZoneAt(y: number, skip: (Element | null)[], samples: readonly number[] = [0.2, 0.5, 0.8]): Zone | null {
  if (zoneLocked()) return null;
  let theater = 0;
  for (const f of samples) if (sectionZoneOf(pageElementAt(window.innerWidth * f, y, skip)) === "theater") theater++;
  return theater * 2 > samples.length ? "theater" : "light";
}

/**
 * The section zone behind the bar line, read through the transition curtain (the page transition
 * knows the incoming page before anything paints it).
 */
export function bandZoneBehind(y: number, skip: (Element | null)[]): Zone {
  let theater = 0;
  const samples = [0.2, 0.5, 0.8];
  for (const f of samples) if (sectionZoneOf(pageElementAt(window.innerWidth * f, y, skip)) === "theater") theater++;
  return theater * 2 > samples.length ? "theater" : "light";
}

/** The element-level zone at a point under the given overlays (the transition's under-color). */
export function zoneBehind(x: number, y: number, skip: (Element | null)[]): Zone {
  return zoneOf(pageElementAt(x, y, skip) ?? document.body);
}

/** Tell the TopBar which zone it is about to sit over (detail: "light" | "theater"). */
export const announceBarZone = (zone: Zone) => window.dispatchEvent(new CustomEvent<Zone>("chrome:zone", { detail: zone }));

/** Ask the chrome to re-read its zone (after a route change, a theme switch, or a layout jump). */
export const requestZoneCheck = () => window.dispatchEvent(new Event("chrome:zone-check"));
