"use client";

/**
 * The page-transition navigator and its route table. PageTransition registers the implementation on
 * mount; TransitionLink, a command palette or a mobile menu call `navigate`. Before registration (or if
 * it was never mounted) navigation falls back to the browser.
 *
 * ROUTES is sample data. Replace it with the project's content source (the site read its exhibits and
 * nav labels from its content file): exhibits carry a letter, every other route carries its nav label.
 */
export const ROUTES = {
  exhibits: [
    { letter: "A", slug: "harbor-ledger", name: "Harbor ledger" },
    { letter: "B", slug: "field-notes", name: "Field notes" },
    { letter: "C", slug: "signal-room", name: "Signal room" },
    { letter: "D", slug: "night-index", name: "Night index" },
  ],
  nav: [
    { href: "/work", label: "Work" },
    { href: "/writing", label: "Writing" },
    { href: "/about", label: "About" },
  ],
  /** Exhibit routes live under this prefix: /work/<slug>. */
  exhibitPrefix: "/work/",
} as const;

export interface NavigateOptions {
  /** Exhibit letter for the wipe; derived from the path when absent. */
  letter?: string | null;
  replace?: boolean;
}
type Navigator = (href: string, opts?: NavigateOptions) => void;

let impl: Navigator | null = null;

export const registerNavigator = (fn: Navigator | null) => {
  impl = fn;
};
export const hasNavigator = () => impl !== null;

export function navigate(href: string, opts?: NavigateOptions) {
  if (impl) impl(href, opts);
  else window.location.assign(href);
}

/**
 * The letter a link names for the next wipe (TransitionLink sets it on click; the navigator takes it once).
 * The site kept this in a global store; a module variable does the same job without one.
 */
let pendingLetter: string | null = null;
export const setTransitionLetter = (letter: string | null) => {
  pendingLetter = letter;
};
export const takeTransitionLetter = () => {
  const l = pendingLetter;
  pendingLetter = null;
  return l;
};

const exhibitBySlug = (slug: string) => ROUTES.exhibits.find((e) => e.slug === slug);

/** The exhibit letter a path carries: /work/field-notes is Exhibit B. */
export function letterForPath(pathname: string): string | null {
  if (!pathname.startsWith(ROUTES.exhibitPrefix)) return null;
  const slug = pathname.slice(ROUTES.exhibitPrefix.length).split(/[/?#]/)[0];
  return slug ? exhibitBySlug(slug)?.letter ?? null : null;
}

/** The route label the wipe carries on non-exhibit routes, from the nav labels. */
export function routeLabel(pathname: string): string {
  if (pathname === "/") return "Home";
  const hit = ROUTES.nav.find((n) => pathname === n.href || pathname.startsWith(`${n.href}/`));
  if (hit) return hit.label;
  const seg = pathname.split("/").filter(Boolean)[0] ?? "";
  return seg ? seg.charAt(0).toUpperCase() + seg.slice(1) : "Home";
}

/** Caption under the letter: "Exhibit B · Field notes". */
export function exhibitCaption(letter: string): string {
  const ex = ROUTES.exhibits.find((e) => e.letter === letter.toUpperCase());
  return ex ? `Exhibit ${ex.letter} · ${ex.name}` : `Exhibit ${letter.toUpperCase()}`;
}

/** Is this anchor a same-origin page route that the transition should run for? */
export function transitionHref(a: HTMLAnchorElement): string | null {
  if (a.target && a.target !== "_self") return null;
  if (a.hasAttribute("download") || a.hasAttribute("data-no-transition")) return null;
  const raw = a.getAttribute("href");
  if (!raw || raw.startsWith("#") || raw.startsWith("mailto:") || raw.startsWith("tel:")) return null;
  let url: URL;
  try {
    url = new URL(a.href, window.location.href);
  } catch {
    return null;
  }
  if (url.origin !== window.location.origin) return null;
  // Files (PDFs, images) are not routes.
  if (/\.[a-z0-9]{2,5}$/i.test(url.pathname)) return null;
  // Same page: hash jumps and query changes stay with Next and the browser.
  if (url.pathname === window.location.pathname) return null;
  return url.pathname + url.search + url.hash;
}
