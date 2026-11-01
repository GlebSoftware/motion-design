# How "Page transition letter wipe" was made

A route transition for a Next.js site: the outgoing page holds still while a navy panel wipes over it carrying the
destination's letter (or its route label), the route is pushed only once the panel covers, the hold stays alive
while the route loads (contour rings flow outward, a 2 percent push, a hairline that tracks real readiness), then the
panel wipes out while the incoming page rises and the letter flies into the destination's header letter. A warm route
takes about 0.95 s. The same timeline, held 1.5 s, is a 5 s scene transition for films. Back-saved 2026-11-01 from
alikhver.com, where it shipped between 2026-10-24 and 2026-10-26.

## Start point

- **Source:** the alikhver.com chrome (`src/components/chrome/{PageTransition.tsx, transition.ts, contours.ts,
  chrome.css, lock.ts, zone.ts}`), directed by its `MOTION_SCRIPT.md` section 7 PAGE TRANSITION (L683 to L692).
  Site stack: Next.js 15.5.28 App Router, React 19.3.1, TypeScript 5.9.3, Tailwind 4.3.3. The site's zustand store,
  its content file, its SmoothScroll component and its lazy GSAP import are gone here.
- **Engine (site):** no animation library. Web Animations for the wipe, the letter, the push and the reveal; one rAF
  loop writes the ring field and the hairline; the View Transitions API runs the letter handoff.
- **Engine (demo):** plain DOM and SVG, every element written from t by `renderAt(t)`; no WAAPI, no libraries.
  Chrome 105 or later (container query units, `mix-blend-mode: plus-lighter`).
- **Fonts:** Geist 400 to 700 (the letter and the page stand-ins) and JetBrains Mono 500 (captions, route label),
  both OFL from Google Fonts. The site's display face has no license file, so nothing here uses it.

## Files

| File | What it is |
|---|---|
| `index.html` | Standalone demo under the render contract: `window.MOTION`, `renderAt(t)` (alias `__ptSeek(tc)` on the click clock), `__ready`, the inline player. URL keys: `?cut=site` (default, 1920x1080, 60 fps, 2.1 s, hold 0.6 s), `?cut=film` (30 fps, 5.0 s, hold 1.5 s; the page stand-ins keep only their headlines and the caption), `&hold=<s>` (0 is a warm route), `&route=label`, `&morph=0`, `&aspect=portrait` (1080x1920), `&reduced=1` |
| `src/components/chrome/PageTransition.tsx` | The transition and `TransitionLink`: click capture, prefetch on intent, exit, hold, reveal (DOM or View Transitions), reduced crossfade, retargeting, 8 s fallback, the `?ptseek=1` seek hooks |
| `src/components/chrome/transition.ts` | The navigator registry, the `ROUTES` table (sample), `letterForPath`, `routeLabel`, `exhibitCaption`, `transitionHref`, the pending letter |
| `src/components/chrome/contours.ts` | Seeded contour rings (`contourRing`, `contourRingAt`) and `springEasing` |
| `src/components/chrome/chrome.css` | View Transitions names and pseudo-element rules for the reveal and the letter handoff |
| `src/components/chrome/lock.ts` | Reference-counted scroll lock |
| `src/components/chrome/zone.ts` | Which zone (light or theater) sits under a point or a top bar; gives the under-color and presets a top bar |
| `src/components/chrome/scroll.ts` | The smooth-scroll seam: `registerLenis`, `getLenis`, `scrollToTarget` (native without Lenis) |
| `src/lib/motion.ts`, `src/hooks/useMedia.ts` | The tokens it reads (EASE, DUR, STAGGER, `easeAt`, `seeded`) and the reduced-motion hooks |

## Build steps (how the site built it, then the back-save)

1. Panel: a fixed `inset-0` mask (z 90, `overflow: hidden`) holding a navy inner layer. The wipe animates the mask
   from translateX(-100%) to 0 and the inner from 100% to 0 on the same curve, so the inner's content holds still in
   the viewport while the mask's leading edge travels: it reads as a clip and runs on the compositor.
2. Exit at the click (click clock tc): the wipe 0 to 0.4 s (quart) with a 1 px glow scan edge on the leading side;
   the letter 0.1 to 0.5 s from translateX(-12 vw) rotateY(24 deg) blur(8 px) opacity 0 (expo, perspective 1200 px,
   origin 50% 55%); the horizon (1 px, 18 vw in from each side) and the hairline track scale in from 0.1 s (expo). Label
   routes type their label one character per frame from 0.14 s. The scroll lock and the readiness observer start in the
   same task as the wipe; the prefetch waits one frame.
3. Ring field: 8 rings drawn once at unit radius 10 (seeds 4021 + 97 i), placed by `transform: scale(r / 10)`, stroke
   width `unitPx / k` so lines stay 1 px, drawn by `pathLength=1` dashes. In: innermost first, 30 ms apart, 0.5 s quart
   from 0.06 s. Hold: phase = (h < 0.4 ? h^2 / 0.8 : h - 0.2) / 0.45 with h = tc - 0.4; ring i sits at
   u = ((i + phase) mod 8) / 8, radius 16 + 56 u vmin, opacity 0.34 (1 - u); a ring that wraps redraws over its first
   12 percent and fades in over 6 percent.
4. Cover at 0.4 s: `router.push` (the route was prefetched on pointer over or focus), the push 1.00 to 1.02 over 1.2 s
   (quart) on the letter's wrapper, readiness marked 0.1.
5. Readiness: a PerformanceObserver on `resource` entries; each finished fetch moves the target 30 percent of the way
   to 0.9; the commit (the pathname's layout effect) sets 1. The hairline follows on a 0.08 s first-order lag, never
   ahead of its target.
6. Reveal at the commit plus two frames: the incoming page rises 12 px (0.5 s enter) opaque from its first frame, the
   panel wipes out to the right (mask 0 to 100%, inner 0 to -100%, 0.4 s quart, 50 ms later) with a trailing scan edge.
   When the destination marks `data-vt="exhibit-letter"`, the reveal runs through `document.startViewTransition`: the
   panel and its edge become named groups that counter-translate (the same compositor clip on pseudo-elements) and the
   letter group flies into the header letter in 450 ms quart.
7. Guards: reduced motion pushes at once and fades the page in over 100 ms; a second navigation retargets (newest wins,
   never uncovered); browser back and forward run the reveal from full cover; every failure falls through to
   `router.push`; no commit by 8 s (30 s in dev) means a full page load.
8. Back-save: the store became `setTransitionLetter` / `takeTransitionLetter`; the content file became the sample
   `ROUTES` table; Lenis became optional through `scroll.ts`; the lazy GSAP refresh became a `pt:done` event; the
   one gray exhibit letter became one tone; the demo was written as one HTML file with every element a function of t.

## Key techniques and numbers

- **Cover before you navigate.** Nothing fades and nothing commits until the panel covers at 0.4 s, so no frame shows
  a blank or half-built page. The outgoing page is never touched.
- **Compositor clip.** Two counter-translated layers (outer mask, inner content) give a moving clip edge with
  transforms only. The View Transitions reveal repeats it on `::view-transition-group(pt-panel)` (with
  `overflow: clip`) and `::view-transition-old(pt-panel)`.
- **An honest hold.** The hold exists only while the route is not ready. It stays alive with three small moves: the
  field flowing outward (one ring spacing per 0.45 s after an accelerating 0.4 s ramp), a 2 percent push over 1.2 s,
  and a hairline tied to real fetches. Never a spinner.
- **Under-color.** While the page rises 12 px, the gap shows the color under its top edge (`zone.ts` reads it through
  the panel; `--pt-under` on `::view-transition`), so a navy header never flashes the body's snow.
- **Ring strokes stay 1 px.** The SVG spans 100 vmin for a 100-unit viewBox, so 1 px is `100 / vmin` units, divided by
  each ring's scale. `vector-effect: non-scaling-stroke` would break the `pathLength` dashes that draw the rings.
- **Seek hook.** On the site `?ptseek=1` exposes `__ptSeek(tc)` (exit and hold) and `__ptRevealSeek(t, hold)`: the WAAPI
  animations are paused and set to `currentTime`, the field and the hairline are written for tc. The demo goes further:
  `renderAt(t)` writes every property itself and computes the hairline's follower in closed form between events, so
  `audit.mjs` found 4 probe frames pixel-identical across seek orders and a reload.
- **The letter flight in the demo.** A top layer holds two copies of the glyph: the panel style at the panel's size
  and the header style at the header's size. Its box moves from the panel letter's box (times the push at the commit)
  to the header letter's box on 450 ms quart, each copy scaled to the box width, the old fading out and the new in with
  `mix-blend-mode: plus-lighter` inside `isolation: isolate`, as a View Transition image pair does.

## To adapt it

- **Copy and routes:** `ROUTES` in `transition.ts` (exhibits with letter, slug and name; nav labels; the exhibit path
  prefix) and the same table plus `COPY` in `index.html`. Captions are uppercase mono 12/18; the letter is any glyph.
- **Colors:** the panel ground `#0b1b2e`, glow `#2e86c1`, line `#1f3a5a`, caption `#9fb3c8`, label `#e8eef4` (the
  site's `.theater` tokens). The letter fill is the glow at 7 percent with a 1 px glow stroke; a destination whose
  header letter uses another color should set the same color in `fillPanel`.
- **Timing:** `TL` in `PageTransition.tsx` and in `index.html` (wipe, letter, rings, cover, rise, wipe-out, push),
  `FIELD` (ring count, radii, opacity, flow step and ramp), `READY` (per-resource share, cap, lag). For a film, set
  `HOLD`, `LEAD`, `TAIL` and `MOTION.fps` in `index.html`; a film shot carries 7 words at most, so the film CSS
  (`[data-cut="film"]`) hides the stand-ins' bars, eyebrows, lead and row text.
- **Data:** none. The ring field is seeded; the readiness is the page's own resource timing.
- **The handoff:** put `data-vt="exhibit-letter"` on the destination's big letter (below). Without it the reveal runs
  on the DOM and the field keeps flowing as the panel leaves.

### Next.js integration

1. Copy `src/` into the project (imports use the `@/` alias); add `JetBrains Mono` and `Geist` through `next/font` and
   map them to Tailwind's `font-mono` and `font-display`.
2. Wrap the routes in `app/layout.tsx`: `<PageTransition>{children}</PageTransition>`, with a fixed top bar marked
   `data-topbar` outside it. Mark sections that sit on navy with the `.theater` class (zone detection reads it).
3. Links need nothing: plain clicks on same-origin page links are captured. `TransitionLink letter="B"` names a letter
   for a link whose path carries none; `navigate(href)` serves menus and palettes; `data-no-transition` opts a link out.
4. Projects on Lenis call `registerLenis(lenis)` when it starts; projects on GSAP ScrollTrigger refresh on `pt:done`.
5. QA stills on a dev or production build: `?ptseek=1`, then `window.__ptSeek(tc)` and `window.__ptRevealSeek(t, hold)`.

The destination's header letter (from the site's lab destination page, copy removed):

```tsx
<header className="theater relative min-h-[88vh] overflow-hidden bg-bg">
  <span data-vt="exhibit-letter" aria-hidden="true"
    className="pointer-events-none absolute right-[6vw] top-[14vh] select-none font-display font-bold leading-none"
    style={{ fontSize: "56vh", color: "transparent", WebkitTextStroke: "1px rgba(46,134,193,0.55)" }}>B</span>
  {/* eyebrow, h1, lead */}
</header>
```

## Gotchas (from the alikhver build)

- Fading the outgoing page showed a blank frame (round 1 P1): the outgoing page holds still and only the panel moves.
- Starting the prefetch in the click's task delayed the first panel pixel (round 2 latency pass): the wipe is the
  first thing committed, then the panel text, the scroll lock and the observer; the prefetch waits one frame.
- A page crossfade passed through flat gray and read as a gray gutter: no crossfade except the 100 ms reduced-motion
  one, and the gap under the rising page takes the under-color.
- The field's path data (about 12 KB) sat in every page's server HTML: it renders after hydration (Gleb, 2026-10-26).
- `useReducedMotion` reports false on the first client render; check `prefersReducedNow()` before starting motion.
- Next's `<Link>` navigates on its own: the capture listener on `document` calls `preventDefault` before React's root
  listener, so `next/link` skips its navigation while the link's own `onClick` still runs; a handler that calls
  `preventDefault` itself keeps the click (the patched method records it).
- A commit this recent may not have painted under the panel: the reveal waits two frames when the commit is under
  40 ms old.
- View Transition names exist only during a reveal (`html.pt-vt` classes), so another view transition on the page (the
  site's theme flood) keeps the whole page in one root snapshot.
- A rising page with a fractional offset blends its top edge with whatever paints beneath: the demo's destination
  painted snow under a navy header and showed a 1 px light line until the page itself painted navy.

## Review rounds (this back-save)

- Site sheet, 12 stills at t 0.20 to 1.90, and the named sheet H01 to H08: cover, hold and reveal as directed.
- Crop of H07 (t 1.55): a 1 px light line along the destination's top edge while it rose; fixed by painting the page
  navy under its header. Crops of H05 (the wipe-out's first 6 px) and H04 (the hairline at about 0.6) as timed.
- Label route in portrait (9 stills) and the film cut (8 stills): the label typed by tc 0.26.
- `lint-director.mjs` on the prompt failed the film's word budget (14 words in a 0.5 s opening shot, a 1.1 s final
  hold) and the unnamed accent: the film's stand-ins now keep only the headline and the caption, the lead is 1.0 s,
  the rest 1.6 s (5 s, 150 frames), and the scripted cursor is 22 px. Re-lint clean; film sheet at t 0.5 to 4.5.

## Render / ship

```bash
LIB="$HOME/Desktop/Vibecoding/motion-design"
node "$LIB/lab/audit.mjs" index.html --copy --reduced --overflow --flashes   # contract, determinism, copy, reduced
node "$LIB/lab/sheet.mjs" index.html --t 0.2,0.35,0.45,0.55,0.65,0.8,1.05,1.25,1.33,1.42,1.55,1.9
node "$LIB/lab/sheet.mjs" index.html --query cut=film --t 0.5,0.98,1.25,2.1,2.85,3.0,3.2,4.5
node "$LIB/lab/lint-director.mjs" prompt.md                                  # the prompt's frame math, word budget, contrast
node "$LIB/lab/sheet.mjs" index.html --query "route=label&aspect=portrait" --count 9 --cols 9 --cell 200
node "$LIB/lab/render.mjs" index.html --query cut=film                      # 5 s scene transition, streamed MP4 (light)
node "$LIB/lab/render.mjs" index.html --query "cut=film&aspect=portrait"    # 9:16
node "$LIB/lab/render.mjs" index.html --query hold=0                        # the warm route, 1.5 s at 60 fps
```

## Resources

Light jobs only (the machine was RED for heavy jobs: commit headroom 4.8 GB; light AMBER, RAM 1.7 to 3.3 GB free):
four audits, five sheets, two named-stills runs, two lint passes and the save-piece render, one at a time under the lab lock. No
servers. The staging folder was deleted after the save.
