# How "Rings converge logo sting" was made

Five seeded contour rings draw around a mark, innermost first, while the mark's outline draws itself; at 1.3 s the
rings morph into the outline and fade as they land, the fill rises inside the mark from its base to its top, and the
mark pops once (1.04). The whole sting runs 2.39 s. On a site it is a brand note (the mark in a navy tile, a sentence
and six color swatches) that plays once on scroll; as a film it is a 4.0 s logo sting with a 1.61 s breathing hold.
Back-saved 2026-11-01 from alikhver.com, where it shipped on 2026-10-24.

## Start point

- **Source:** the alikhver.com component `BrandNote.tsx` and its ring generator `src/components/exhibit/contours.ts`,
  directed by `MOTION_SCRIPT.md` section 8 (Exhibit A), item 7 "Brand" (L730: "the peak mark draws itself
  (DrawSVG), then fills"). The code goes further than that line: it adds the converging rings (the loader's
  convergence as an echo), the pop and the swatches. Part B of `prompt.md` follows the code.
- **Site stack:** Next.js 15.5.28 App Router, React 19.3.1, TypeScript 5.9.3, Tailwind 4.3.3, GSAP 3.15.0 with
  DrawSVGPlugin, MorphSVGPlugin and ScrollTrigger, @gsap/react 2.1.2 (`useGSAP`), Lenis 1.3.27 on the site.
- **Engine (demo):** the same GSAP 3.15.0 build and plugins from jsDelivr, pinned; one paused timeline that
  `renderAt(t)` seeks. No other library.
- **Fonts:** Inter 400 and JetBrains Mono 500 (OFL, Google Fonts), used only by the note cut. The site's display
  face has no license file, and nothing here uses it.
- **Data policy:** the shipped mark, sentence and palette names belonged to a client; they are replaced by a sample
  peak (`M5 26 L16 7 L27 26 Z`), a sample sentence and generic swatch names. The swatch hex values are the site's
  own tokens.

## Files

| File | What it is |
|---|---|
| `index.html` | Standalone demo under the render contract: `window.MOTION`, `renderAt(t)` (alias `window.__brandSeek`), `__ready`, the inline player. URL keys: `?cut=film` (default, 1920x1080, 60 fps, 4.0 s), `?cut=note` (the site layout at 2x, 2.5 s), `&theme=light`, `&aspect=1x1`, `&aspect=9x16`, `&reduced=1` |
| `src/components/brand/BrandNote.tsx` | The site component, cleaned: mark, label, summit, sentence and swatches as props with sample defaults; one clip id per instance; the fill box measured from the mark |
| `src/components/exhibit/contours.ts` | `contourRings(options)`: seeded nested rings as closed Catmull-Rom paths (unchanged) |
| `src/lib/gsap.ts` | GSAP core, ScrollTrigger and the `site.*` eases registered from `motion.ts` (the site's Lenis bridge is a comment) |
| `src/lib/gsapDraw.ts`, `src/lib/gsapMorph.ts` | Plugin registration modules, imported by the file that builds the timeline (unchanged) |
| `src/lib/motion.ts` | EASE (seven curves), `easeAt`, `seeded` (mulberry32) |
| `src/hooks/useMedia.ts` | `useMedia`, `useReducedMotion`, `prefersReducedNow` |

## Build steps

1. **Rings.** `contourRings({ cx: 16, cy: 19, count: 5, rMin: 5, rMax: 15.5, seed: 0x5a11, peak: [0, -2.2],
   squash: 0.8 })` in a 0 0 32 32 box. Each ring samples 48 angles: radius `r (1 + 0.06 x 1.6 x n)` where `n` sums 5
   sine harmonics with seeded phases and weights `(0.45 + rand x 0.55) / (k + 1)`, normalized; ring `i` adds a phase
   drift of `0.11 i (k + 1)` per harmonic, so rings share a shape and never cross. Inner rings shift by
   `peak x (1 - u)` toward the summit; every ring is squashed to 0.8 vertically. Points go through a closed
   Catmull-Rom spline into cubic Bezier segments, coordinates rounded to 0.1. Same seed, same rings, server and client.
2. **Markup.** Rings first (stroke `--color-glow`, stroke opacity `0.35 - 0.05 i`, 1 px non-scaling), then a group
   `[data-mark]` holding a rect clipped by the mark's path (the fill) and the mark's outline (1.25 px, round joins).
   The rect covers the whole box in the markup, so without JavaScript the mark shows filled.
3. **Fill box.** `getBBox()` of the outline gives the mark's base and top; the fill starts at the base with height 0
   and ends one unit past each edge. Any closed path fills from its own base.
4. **Timeline** (seconds, GSAP position parameter):

   | At | Tween | Ease | Stagger |
   |---|---|---|---|
   | 0.00 | rings `from { drawSVG: "0%" }`, 0.9 s | site.quart | 0.07, innermost first |
   | 0.20 | outline `from { drawSVG: "0%" }`, 1.1 s | site.quart | |
   | 0.40 | swatches `from { clipPath: "inset(0% 100% 0% 0%)" }`, 0.5 s | site.quint | 0.05 |
   | 1.30 | rings `to { morphSVG: mark }`, 0.45 s | site.quart | 0.03 |
   | 1.50 | rings `to { opacity: 0 }`, 0.3 s | site.inExpo | 0.03 |
   | 1.65 | fill rect `to { attr: { y: top, height: full } }`, 0.5 s | site.expo | |
   | 2.15 | `[data-mark]` `to { scale: 1.04 }`, 0.12 s, yoyo, repeat 1, origin 50% 60% | site.back | |
   | 2.39 | film only: `[data-breath]` `to { scale: 1.012 }`, 0.8 s, yoyo, repeat 1 | sine.inOut | |

5. **Trigger (site).** `gsap.timeline({ scrollTrigger: { trigger: el, start: "top 70%", once: true } })` inside
   `useGSAP` with `scope: ref` and `revertOnUpdate: true`. Reduced motion (`useReducedMotion() ||
   prefersReducedNow()`) skips the timeline: rings at opacity 0, the fill at full.
6. **Seek shim (demo).** The same tweens go into `gsap.timeline({ paused: true, defaults: { lazy: false } })`;
   `renderAt(t)` calls `tl.time(t)`. GSAP renders a timeline from its playhead alone, so frames are identical in any
   seek order and after a reload (audit: 4 probe frames pixel-identical).
7. **Film frame.** Navy ground, the mark box 62 percent of the short side, box point (16, 18.5) at 50 percent across
   and 48 percent down (the triangle's centroid sits low in its box). Rings 2.5 px and outline 3.5 px at 1080p.

## Review rounds

- Round 1: a 12-frame film sheet (t 0.25 to 3.20 s) and a 4-frame detail sheet (t 1.00, 1.42, 1.56, 1.70 s). The mark
  covered 22 percent of the frame width and the 2 px rings read faint: box 56 to 62 percent, strokes 2 to 2.5 px and
  3 to 3.5 px. f 85 (1.42 s): rings round into the outline with no dash gaps. f 102 (1.70 s): fill half risen.
- Note cut: an 8-frame sheet (t 0.30 to 2.45 s): the layout matches the site; swatches clip in from 0.40 s.
- Round 2: save-piece's contact sheet on the enlarged film.

## Render / ship

```bash
LIB="$HOME/Desktop/Vibecoding/motion-design"
cd "$LIB/gallery/2026-11-01-rings-converge-logo-sting"
node "$LIB/lab/audit.mjs" index.html --copy --reduced                       # contract, determinism, reduced twin
node "$LIB/lab/sheet.mjs" index.html --t 0.5,1.1,1.42,1.7,2.27,3.2           # B9 stills H01 to H06
node "$LIB/lab/render.mjs" index.html                                        # 4.0 s, 240 frames, streamed MP4 (light)
node "$LIB/lab/render.mjs" index.html --query "aspect=9x16"                  # vertical; also aspect=1x1, theme=light
node "$LIB/lab/render.mjs" index.html --query "cut=note"                     # the site layout, 2.5 s
```

Site: copy `src/` into a Next.js App Router project with Tailwind 4 and `npm i gsap@3.15.0 @gsap/react@2.1.2`; then
`<BrandNote mark="..." note="..." swatches={[...]} />`. The component reads these Tailwind theme tokens: `--color-glow`,
`--color-bg`, `--color-ink`, `--color-muted`, `--color-line`, `--radius-card`, `--radius-chip`, `--text-lead`,
`--text-small`, and a `.theater` class that switches `--bg`, `--line` (and the rest) to the navy palette inside the
tile. Values used here: glow #2E86C1; light zone bg #F7F9FB, ink #16283B, muted #46607A, line #D8E0E8; theater bg
#0B1B2E, line #1F3A5A; radius-card 10px, radius-chip 6px; text-lead 1.375rem/2rem, text-small 0.875rem/1.25rem.

## To adapt it

- **Mark:** one closed path in a 0 0 32 32 box: `MARK.path` (index.html) or the `mark` prop. Point `summit` (box
  units from the ring center (16, 19)) at the mark's top so the inner rings lean into it. For a mark with several parts,
  give the rings one closed silhouette as their morph target (the `morphSVG` value) and keep the full mark as the
  outline and the clip.
- **Rings:** count, radii, squash, seed and noise in the `contourRings` call. Keep `rMax` near half the box so the
  outer ring frames the mark; a new seed gives a new survey with the same character.
- **Colors:** `--ground` and `--mark` per theme in the demo's CSS (`#stage[data-theme=...]`); on the site the tile is
  `.theater` and every stroke and fill reads `--color-glow`.
- **Copy and swatches:** `COPY` and `SWATCHES` (demo), the `note`, `swatches`, `markLabel` and `swatchesLabel` props
  (site). Copy rules bind the aria-labels too.
- **Timing:** the `T` table in index.html; the position parameters in BrandNote.tsx. The order matters more than the
  numbers: the outline must finish (1.30 s) before the rings morph onto it, and the fill starts after the rings are
  mostly gone (1.65 s).
- **Film length:** `T.breathAt` and `T.breathHalf` plus `window.MOTION.duration`; keep the hold at 1.5 s or more.

## Gotchas (from the alikhver.com build)

- A tween that names `drawSVG` or `morphSVG` without its plugin module does nothing and throws nothing. The site moved
  the plugin imports into the component file on 2026-10-25 (`import "@/lib/gsapDraw"`), so the chunk that builds the
  timeline always registers its plugins.
- `useReducedMotion()` reports false on the first client render (the server cannot know), so the effect also checks
  `prefersReducedNow()` before it starts motion; `revertOnUpdate: true` reverts the inline styles when the preference
  flips mid-visit.
- The eases are the site's own cubic-beziers registered with `gsap.registerEase` through `easeAt`; the CustomEase
  plugin drew the same curves and cost about 3 KB gzipped on every GSAP route.
- With Lenis, ScrollTrigger updates from Lenis's scroll events through one bridge (`lenis.on("scroll",
  ScrollTrigger.update)`), and Lenis runs on its own frame loop: the site had the two fighting for frames before that.
- The shipped comment said "At 40 percent in view" while the code used `start: "top 70%"`: the code is the truth, and
  this entry documents the code.
- DrawSVG measures `vector-effect: non-scaling-stroke` paths through `getScreenCTM()`, so a CSS scale on any ancestor
  changes the measured length. The demo writes stroke widths in box units for that reason; the site keeps the
  non-scaling stroke (no scaled ancestor there).
- DrawSVG leaves a finished path dashed as "L px, 0.1 px". A ring that grows longer while it morphs shows that 0.1 gap
  every L; on the site it is 0.1 screen px, in the demo 0.1 box units (about 2 px at 1080p), so the demo clears the
  dash array on the rings at 1.30 s.
- A fixed clip-path id breaks with two instances on one page; the component builds it from `useId()` with the
  characters a `url(#...)` reference cannot hold stripped out.
- Seeking a GSAP timeline for frames: build it paused with `lazy: false`, or a first render can land one tick after
  the seek.

## Resources

- Status before: disk 15.3 GB free, RAM 2.7 GB free (light amber; heavy red on commit headroom 3.8 GB and a 15.3 GB
  pagefile). Every step was light: one audit, three sheets, save-piece's poster and contact sheet. No server, no heavy
  job, no `--force`. Staging under `out/backsave/` deleted after the save.
