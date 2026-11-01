/**
 * The phone lock box's bounds, measured from the hero copy (facets.module.css, phone block): the GA mark sits
 * between the CTA row's bottom plus 20 px and the caption slot's top less 12 px. CSS cannot know where the
 * buttons end (the lead wraps by font and width, the CTA row wraps below about 364 px, and WebKit's buttons
 * end about 8 px lower than Chrome's), so the client measures them and writes --fx-top and --fx-bottom on
 * the Facets root; the poster, the still tier's mark, the engine (which zooms onto the poster) and the
 * loader (which lands on the poster) all follow. Offsets are layout offsets (offsetTop), so the intro's
 * transforms and the copy's exit (engine.ts) never move the box.
 *
 * The layer is the copy's own offsetParent (the sticky stage layer), laid out in every tier: the still tier
 * hides the caption slot (display none), and there the slot is taken at 86 percent of the layer.
 *
 * Tiny and dependency free: FacetsClient runs it on hydration on phones (every tier), the phone engine in
 * layout(). From 768 px up nothing reads it (the desktop lock box is pure CSS).
 */

export interface LockBoxBounds {
  /** The lowest CTA's bottom edge, CSS px from the stage's top. */
  copyBottom: number;
  /** The caption slot's top edge, CSS px from the stage's top. */
  capTop: number;
}

/** el's layout offset from ancestor (an offsetParent on its chain), or null when it is not laid out. */
function offsetIn(el: HTMLElement, ancestor: HTMLElement): number | null {
  let y = 0;
  let e: HTMLElement | null = el;
  while (e && e !== ancestor) {
    y += e.offsetTop;
    e = e.offsetParent as HTMLElement | null;
  }
  return e === ancestor ? y : null;
}

/** Measures the copy and the caption slot and writes the lock box's bounds on root (only on a change). */
export function measureLockBox(root: HTMLElement): LockBoxBounds | null {
  const layer = root.querySelector<HTMLElement>("[data-hero-copy]")?.offsetParent as HTMLElement | null | undefined;
  if (!layer) return null;
  let copyBottom = -1;
  for (const b of root.querySelectorAll<HTMLElement>("[data-btn]")) {
    const y = offsetIn(b, layer);
    if (y !== null) copyBottom = Math.max(copyBottom, y + b.offsetHeight);
  }
  if (copyBottom < 0) return null;
  // the caption slot (offsetParent null while it is not laid out: the still tier)
  const cap = root.querySelector<HTMLElement>("[data-facets-cap]")?.parentElement;
  const capTop = (cap?.offsetParent ? offsetIn(cap, layer) : null) ?? 0.86 * layer.clientHeight;
  const top = `${Math.round(copyBottom + 20)}px`, bottom = `${Math.round(capTop - 12)}px`;
  if (root.style.getPropertyValue("--fx-top") !== top) root.style.setProperty("--fx-top", top);
  if (root.style.getPropertyValue("--fx-bottom") !== bottom) root.style.setProperty("--fx-bottom", bottom);
  return { copyBottom, capTop };
}
