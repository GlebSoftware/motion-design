# How "Motion tokens kit" was made

The motion backbone of alikhver.com, back-saved on 2026-11-01: one tokens module (eases, durations, staggers, springs as
damping ratio and Hz), springs as CSS `linear()` strings, and three seeded contour generators. Every function is pure, so
the same numbers drive Motion, CSS, WAAPI, GSAP, shaders and frame-exact renders. `index.html` is a specimen that runs
each token; `src/` holds the files a Next.js project copies in.

## Start point

| Item | Value |
|---|---|
| Source | `alikhver-com/src/lib/motion.ts` (70 files in that `src/` import it on 2026-11-01), `src/components/home/hero/springCss.ts`, `src/components/chrome/contours.ts`, `src/components/story/contour.ts`, `src/components/loader/geometry.ts`, the `--ease-*` block of `src/app/globals.css` |
| Directed by | MOTION_SCRIPT.md section 0, RANK and EASING AND TIME (L59 to L67), contract paragraph (L3 to L6); CLAUDE_DESIGN_PROMPT.md section 8 items 3 and 4 |
| Specimen engine | plain SVG + DOM + WAAPI in one HTML file, no libraries; Geist and Geist Mono from Google Fonts |
| Kit dependencies | none. The site around it: next 15.5.28, react 19.3.1, motion 14.6.0, gsap 3.15.0, lenis 1.3.27, tailwindcss 4.3.3 |

## Files

| Path | What it gives you |
|---|---|
| `src/lib/motion.ts` | `EASE` (7 cubic-beziers), `bezier()`, `GSAP_EASE` (named near matches), `DUR`, `STAGGER`, `SPRING` (zeta, Hz), `motionSpring()` (to Motion stiffness and damping, mass 1), `dampingRatio()`, `springAt()` (closed-form step response), `easeAt()` (cubic-bezier solved by Newton, 8 iterations), `progress()`, `seeded()` (mulberry32), `REVEAL` |
| `src/components/home/hero/springCss.ts` | `springSettle(name)` = ln(1000) / (zeta 2 pi Hz); `springLinear(name, 40)`: the spring sampled over its settle time and divided by its last sample, so it lands on 1 |
| `src/components/chrome/contours.ts` | `contourRing(seed, r)`, `contourRingAt(seed, r, cx, cy, amp, steps)`: closed rings from seeded polar noise; `springEasing(zeta, hz, duration)`: a fixed-window `linear()` |
| `src/components/story/contour.ts` | `ringPaths(opts)`: nested rings with shared harmonics, phase drift and a seeded start angle per ring, smoothed as closed Catmull-Rom; `prefersReduced()`, `finePointer()`, `offsetWithin()`, `isoDate()` |
| `src/components/loader/geometry.ts` | `RINGS` (9 contours × 72 vertices with elevation, tint, edge, width), `markTargets(R)` (hexagon and circle resampled at the rings' angles), `toPath`, `toPathFine`, camera constants |
| `src/app/motion-tokens.css` | the `--ease-*` mirror inside Tailwind v4 `@theme`, plus the site's reduced-motion floor |
| `index.html` | the specimen: 1920x1080, 60 fps, 8 s loop, render contract, inline player |

Cleaned for the public gallery: geometry.ts inlines `hexCorners` (the site's mark module also holds hero layout code) and
drops a client name from its header comment; contour.ts drops a place coordinate constant; the CSS keeps only the ease
block and the reduced-motion floor. Everything else is verbatim.

## Build steps

1. Staged copies of the five files outside the site repo, cleaned as above, and wrote the CSS block as its own file.
2. Ported the kit to plain JS inside `index.html` (types removed, math and values verbatim), then built the specimen once
   at load: 7 ease cells, a REVEAL cell, the DUR strip, 6 spring rows, the RINGS morph, a `ringPaths` field and a
   `contourRingAt` flood. `renderAt(t)` only sets attributes.
3. Each ease and spring drives two markers: a JS circle from `easeAt` or `springAt`, and a CSS square animated by WAAPI
   with `bezier(EASE[name])` or `springLinear(name)` as the keyframe easing. The player (and the lab's `seek`) sets
   `currentTime` on every document animation, so both are frame-exact; they move in step on every frame.
4. `node lab/inline-kit.mjs index.html`, then audit, sheet, two stills, fixes, audit and sheet again.

## Key techniques and numbers

| Technique | Numbers | Why |
|---|---|---|
| Springs by damping ratio | premium 0.8 / 2 Hz (1.5 percent overshoot, 0.69 s), ui 0.85 / 3 (0.43 s), card 0.7 / 2.4 (4.6 percent), playful 0.55 / 2.2 (12.6 percent, 0.91 s), cursor 0.9 / 6 (0.20 s), settle 0.8 / 1.2 (1.15 s) | zeta reads as feel (1 no bounce, 0.7 to 0.85 premium, 0.5 playful); Hz reads as speed. `motionSpring` turns them into Motion's stiffness = w², damping = 2 zeta w |
| Spring as a function of t | `springAt(t, zeta, hz)` closed form | frame t renders on its own: renders, scroll scrubs and shader uniforms need no simulation |
| Spring as CSS | `springLinear(name)`: 41 points over `springSettle` = ln(1000) / (zeta 2 pi Hz) | CSS, keyframes and WAAPI ride the same spring with no JavaScript at run time; it lands exactly on 1 |
| One easing vocabulary | 7 beziers; GSAP gets them as `gsap.registerEase("site.<name>", p => easeAt(EASE[name], p))` | exact curves in GSAP for about 3 KB less than CustomEase |
| Exits shorter | DUR.exit 0.24 against DUR.reveal 0.5 | exits run 40 to 50 percent shorter than entrances |
| Seeded everything | mulberry32; RINGS seed 20261024; footer field 0xa7e5; theme flood 2617 | server and client compute the same path strings, and every still is reproducible |
| Interpolable rings | `contourRingAt`: one seed gives one command list at every radius | CSS can interpolate `d` and `clip-path: path()` between radii |
| Ease by area | flood radius r = R √(quart(p)) | easing the radius jumps in its first frames; easing the area reads even |
| Radial morph | `markTargets(R)`: hexagon sampled at the rings' 72 angles; corners on the 5 degree grid | ring vertex j travels straight to target j: no twist, corners land exact |
| Draw-on that reads as one sweep | RINGS start on the west horizon (angle pi) and run clockwise; `ringPaths` starts each ring at a seeded angle | nine draws starting at three o'clock look mechanical |
| Path precision | `toPath` at 0.1 u for the 27 server-rendered paths; `toPathFine` at 0.01 u for the morph | small server HTML; the morph lands on the mark's pixels |

## To adapt it

- **Copy:** none in the kit. The specimen's labels are rendered from the token objects, so renaming a token renames its label.
- **Colors:** the specimen's `:root` and `C` (ground, ink, muted, line, one accent). The site's palette lives in its own
  `globals.css`; the kit holds no colors.
- **Timing:** edit `EASE`, `DUR`, `STAGGER`, `SPRING` in `motion.ts` and the matching `--ease-*` lines in
  `motion-tokens.css` (the two are kept in step by hand). The specimen's own clock is the DEMO TOKENS block in `index.html`.
- **Data:** contour shapes come from seeds and radii only. Change a seed for a new ring family; `RING_COUNT`, `R_IN`,
  `R_OUT`, `AMP` and `HARMONICS` reshape the loader survey.
- **Next.js:** copy `src/` over a project with the `@/` alias, import `motion-tokens.css` from `globals.css` after
  `@import "tailwindcss";`, wrap the app in `<MotionConfig reducedMotion="user">`, and register the GSAP eases once.

## Gotchas (from the alikhver rounds)

- Never `Math.random` for visuals, and never `stagger({ from: "random" })` in Motion 14: it is unseeded. Use `seeded()`.
- Motion 14: `visualDuration` needs `bounce` (or `duration`) beside it; `staggerChildren` is deprecated (use
  `delayChildren: stagger(0.06)`); vanilla options name the curve `ease`.
- `springEasing` (contours.ts) forces its last sample to 1 over a fixed window: a window shorter than the settle time
  snaps at the end. `springLinear` uses the settle time and has no snap.
- `GSAP_EASE` names are near matches (power3.out for enter); register the exact curves through `easeAt` when GSAP and
  CSS run side by side.
- WAAPI color keyframes from a `color-mix(in oklab, ...)` value to an rgb hex: Chrome mis-converted the target (a navy
  became a saturated green). Write the target in oklab too.
- One GSAP tween per point froze a throttled phone for 6 to 14 s at 805 points: one `tl.call` that starts a WAAPI
  animation per point, with the rest pose in CSS.
- A radial flood eased by radius jumps; ease the area (r = R √ease).
- The CSS mirror drifts on the first edit that touches only one file: change `motion.ts` and `motion-tokens.css` together.
- SVG text collapses repeated spaces: separate label groups with a glyph or a second text element.

## Review rounds

- Round 1: sheet `--count 12` and stills at 1.5 s and 6.45 s. Fixed: the REVEAL spec line ran into the SPRING panel
  (x 640 to 760); the ringPaths and contourRingAt labels overlapped at y 788; the footer lost its gap; at f 387 the ring
  tints showed whole while the strokes were a third drawn (the tint now returns over the last 40 percent of the draw).
- Round 2: sheet re-read, clean. Audit: deterministic, periodic, seamless (479 to 0 step 0.03 against 1.42), copy clean.

## Render / ship

```bash
LIB="$HOME/Desktop/Vibecoding/motion-design"
node "$LIB/lab/audit.mjs" index.html --copy             # contract, determinism, seam, dashes
node "$LIB/lab/sheet.mjs" index.html --count 12          # storyboard
node "$LIB/lab/render.mjs" index.html                    # streamed MP4, 480 frames, light (2D, 8 s)
node "$LIB/lab/render.mjs" index.html --gif --fps 25 --gif-width 960   # GIF pass
```

Preview: open `index.html` (Space play or pause, arrows step frames, `?t=1.5` freezes the poster frame).

## Resources

`status.mjs` before: disk 25.1 GB free, RAM 1.9 GB free (light AMBER; heavy RED on RAM and commit headroom), so no
heavy step ran. After: disk 25.0 GB, RAM 2.7 GB free. Light browser jobs only (audits, sheets, two stills), each under the lab lock. No servers. The staging
folder was deleted after the save.
