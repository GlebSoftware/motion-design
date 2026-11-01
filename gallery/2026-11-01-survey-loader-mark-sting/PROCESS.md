# How "Survey loader mark sting" was made

A first-visit website loader that surveys a contour model and resolves into a monogram, then parts like a curtain
onto the page with the mark landing on the page's own mark. The same code on a 2.4x clock is a 4 s logo sting.
Back-saved 2026-11-01 from alikhver.com, where it shipped on 2026-10-26.

## Start point

- **Source:** the alikhver.com loader (`src/components/loader/*`, `src/lib/mark.ts`, `src/components/mark/GAMark.tsx`),
  directed by its `MOTION_SCRIPT.md` section 1 (L127 to L186). Site stack: Next.js 15.5.28, React 19.3.1,
  TypeScript 5.9.3, CSS Modules. The site's zustand store, its hero lock-frame math and its copy are gone here.
- **Engine:** no libraries. CSS `@keyframes` own the survey (they paint before any script), Web Animations own the
  exit and the curtain, and one function writes the ring morph into SVG path data. Chrome 120 or later
  (`color-mix(in oklab)`, container queries, `cqmin`).
- **Fonts:** JetBrains Mono 500 (readouts) and Geist 600 (the demo's page headline), both OFL from Google Fonts.
  The site's display face (Michelangelus) has no license file, so nothing here uses it.

## Files

| File | What it is |
|---|---|
| `index.html` | Standalone demo under the render contract: `window.MOTION`, `renderAt(t)` (alias `__ldrSeek`), `__ready`, the inline player. URL keys: `?cut=site` (default, 1920x1080, 60 fps, 1.6 s), `?cut=film` (30 fps, 4.0 s), `&aspect=portrait` (1080x1920), `&end=curtain` (the mark rides down with the lower pane), `&reduced=1` |
| `src/components/loader/Loader.tsx` | Server-rendered overlay + the inline gate script; `copy` prop |
| `src/components/loader/run.ts` | Client exit, curtain, skip, progress follower, dev seek hook (`?loader=1&ldrseek=1`) |
| `src/components/loader/geometry.ts` | Seeded rings, `markTargets` (hexagon resampled at the ring angles) |
| `src/components/loader/Loader.module.css` | The whole survey as keyframes, the cap, the no-JS deadline curtain, the late-paint path |
| `src/lib/mark.ts`, `src/components/mark/GAMark.tsx` | The GA monogram as data and as a server-safe SVG |
| `src/lib/motion.ts` | The EASE tokens, `bezier`, `easeAt`, `seeded` (subset of the site's token file) |

## Build steps (how the site built it, then the back-save)

1. Rings: 9 closed contours, 72 vertices each, radii 6 to 34 u (u = 1 vmin, 1.18 vmin on portrait), seeded polar
   noise (mulberry32 seed 20261024, amplitude 9 percent, 5 harmonics weighted 1/k), centers drifting 0.8 u per ring.
   Path data at 0.1 u keeps the server HTML small (27 paths).
2. Each ring is an SVG layer in a CSS 3D stack (`preserve-3d`, perspective 220 u): a plate at its elevation
   (2.7 u per step) over a riser 1.1 u below it, so the model reads as cut sheets.
3. The survey in CSS from the first paint: horizon 0 to 0.2 s; rings draw innermost first, 30 ms apart, 0.36 s each,
   led by a 4 px survey head; plates lift 0.05 s after their draw starts and tint as they close; the camera tilts
   16 to 58 degrees and orbits -26 to +6 degrees across 1.4 s; readouts rise and the coordinates type.
4. The exit in WAAPI (run.ts) at 0.64 s or as soon as real progress reaches 1: collapse square on (0.13 s), rings
   converge on the hexagon and the base ring on the construction circle (0.09 s each, 4 ms apart, summit first),
   glide to the slot (0.25 s), ink the G then the A (0.12 s, 20 ms apart), one pop 1.00 to 1.04 to 1.00, curtain
   at +0.28 s for 0.34 s, handoff fade over the last 0.18 s.
5. Guards: CSS cap at 1.4 s, CSS deadline curtain at 1.1 s (works without JS), skip on any key, pointer or wheel
   (0.3 s curtain), late-paint skip, first visit per session, off under reduced motion.
6. Back-save: copy became the `copy` prop (sample strings in the demo); the odometer (dead code) and its data import
   were removed; the hero lock frame became any square `[data-mark-slot]`; the store became DOM signals; the demo
   was written as one HTML file with the same CSS on a `--k` clock multiplier, plus a film cut.

## Key techniques and numbers

- **Clock origin = the first painted frame.** The inline gate script sets `data-go` from a Paint Timing observer, so
  t = 0 is a frame the visitor saw. No layout reads in the gate: a forced style flush would start the CSS clock early.
- **Exit timing rule.** Exit when `t >= 0.64 s` and progress is 1, or at 0.93 s regardless. The whole exit then runs
  at `rate = max(1, 0.62 / (1.37 - t))`, capped at 1.6x, so the curtain always lands 0.03 s before the 1.4 s cap.
  Past that, an immediate 0.2 to 0.3 s curtain.
- **Real progress, never ahead.** A critically damped follower (16 rad/s, lag 0.125 s; 32 rad/s in the exit),
  clamped so it never passes the reported value. The site drove an odometer with it; here it is `--ldr-p`.
- **No twist in the morph.** `markTargets` resamples the hexagon at the rings' own 72 angles (ray-segment
  intersection), so vertex j travels radially. Corners sit on the 5 degree grid and land exact.
- **Miters survive the line draw.** `pathLength="1"` with `stroke-dasharray: 1.01 2`: a drawn stroke is one dash, so
  the joins stay mitered (a dash that ends at a corner would cut it to a butt).
- **Constant pixel strokes inside scaled SVG.** `--ldr-px = 100 / vmin` turns `--sw` px into viewBox units.
- **Seamless handoff.** The mark lands on the `[data-mark-slot]` box (center and size measured at the exit), holds
  through the curtain (a WAAPI hold on `.stage` also overrides the CSS deadline curtain), then fades 0.18 s onto the
  page's mark drawn with the same strokes. Check it with a crop at mid-fade: one edge, no double stroke.
- **Seek hook.** Build the exit and the curtain at fixed delays, pause every document animation, then for each t set
  `currentTime = t * 1000` on all of them and write the morph for `t - 0.64`. That is `__ldrSeek` on the site and
  `renderAt` in the demo; `audit.mjs` found 4 probe frames pixel-identical across seek orders and a reload.
- **Film cut.** Every CSS duration and delay is `calc(X * var(--k))` and every WAAPI delay and duration is multiplied
  by K (2.4, the round-2 clock the site compressed). No cap, no deadline curtain, no readouts; the lockup holds
  1.78 s with a breath 1.000 to 1.012 to 1.000 on a wrapper (`.breath`) so it composes with the pop and the glide.

## To adapt it

- **Copy:** `COPY` in `index.html`; the `copy` prop of `<Loader>`. Readouts are uppercase, mono 12/18.
- **Colors:** the `.theater` tokens (`--bg --ink --muted --primary --primary-strong`). Tints and edges are
  `color-mix(in oklab, ...)` of those, so a new ground and glow recolor the whole model.
- **Timing:** the `X` table and `E` (0.64) in `run.ts` and `index.html`, mirrored in the CSS keyframe times. For a film,
  change `K` and `MOTION.duration`.
- **The mark:** `MARK` (G, A, CHORD) in `index.html` and `src/lib/mark.ts`. For a mark whose outline is another
  polygon, pass its corners to `markTargets` in place of `hexCorners`; for a round mark, use the circle targets for
  every ring.
- **The survey:** `RING_COUNT`, `R_IN`, `R_OUT`, `AMP`, `HARMONICS` and the seed in `geometry.ts`.
- **The landing slot:** wrap the hero's mark in a square element with `data-mark-slot`, drawn with the same stroke,
  miter and color. Without a slot the mark lands at the center and rides down with the lower pane.
- **Real progress:** put `data-loader-reports` on an element in the server HTML and write
  `document.documentElement.dataset.loaderProgress = String(p)` as the page loads; otherwise `fonts.ready` is progress.
- **Starting the hero:** listen for `loader:open` (detail `{ end: "mark" | "curtain" | "off" }`) or check
  `html[data-loader]` on mount ("off" or "done" means start now).

### Next.js integration

1. Copy `src/` into the project (paths use the `@/` alias).
2. Render `<Loader copy={...} />` first inside `<body>` of `app/layout.tsx`; define `--font-jetbrains` with
   `next/font` and the `.theater` tokens in `globals.css`.
3. QA stills on a dev build: `?loader=1&ldrseek=1`, then `window.__ldrSeek(t)`.

## Gotchas (from the alikhver build)

- A loader that ran ahead of real loading, or felt eternal at a 3.2 s cap, was the first complaint; every beat stayed
  and the clock got 2.4x shorter, with the hard cap and skip on input.
- Typing one character per frame read as everything appearing at once: two characters per frame.
- A document that reaches the gate over 1.2 s after navigation skips the loader; a first paint reported over 0.25 s
  late skips the survey (the visitor already watched the navy that long).
- WAAPI color keyframes from a `color-mix(in oklab, ...)` value to an rgb hex come out saturated green in Chrome:
  animate `fill-opacity` and keep the colors in CSS.
- During the morph the ring's path length changes, so the draw dasharray is dropped (`strokeDasharray = "none"`).
- Coplanar layers stack in DOM order while the model collapses: the base plate first, the summit last.
- React Strict Mode runs effects twice: the clock origin lives in module scope.
- Remove the non-passive wheel listener on finish (the component stays mounted and renders null).
- Measure the slot in layout px with subpixels: `offsetLeft` rounds and leaves a visible double edge at the handoff.
- Live QA ran on a production build: the dev server once served truncated chunks that looked like hydration bugs.

## Review rounds (this back-save)

- Site sheet, 12 stills at t 0.05 to 1.40: survey, hexagon (0.72), G inking (0.80), lockup (0.90), curtain (1.00),
  page (1.10 to 1.40) as directed.
- Film sheet, 8 stills at t 0.3 to 3.95: the end card carried the four readouts (11 words), so the film cut hides them.
- Crop of t 1.17 (mid handoff): one edge.

## Render / ship

```bash
LIB="$HOME/Desktop/Vibecoding/motion-design"
node "$LIB/lab/audit.mjs" index.html --copy                        # contract, determinism, copy
node "$LIB/lab/sheet.mjs" index.html --t 0.05,0.15,0.3,0.45,0.64,0.72,0.8,0.9,1.0,1.1,1.2,1.4
node "$LIB/lab/sheet.mjs" index.html --query cut=film --count 8
node "$LIB/lab/render.mjs" index.html --query cut=film             # 4 s sting, streamed MP4 (light)
node "$LIB/lab/render.mjs" index.html --query "cut=film&aspect=portrait"   # 9:16
node "$LIB/lab/render.mjs" index.html                              # the site cut, 1.6 s at 60 fps
```

## Resources

Light jobs only (the machine was RED for heavy jobs: 2.5 GB commit headroom; light AMBER, RAM 2.2 GB free): two audits,
two sheets, two stills and the save-piece render, one at a time under the lab lock. No servers. The staging folder was
deleted after the save.
