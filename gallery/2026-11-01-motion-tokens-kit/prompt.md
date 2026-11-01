# Motion tokens kit: director prompt v1

> TYPE: both  ·  SCOPE (web): site  ·  GENRE (video): loop
> MODULES (web): loader, transition, micro, text-reveal
> STATUS: saved  ·  MODE: AUTONOMOUS  ·  Updated 2026-11-01
> PROJECT: alikhver-com  ·  THIS FILE: gallery/2026-11-01-motion-tokens-kit/prompt.md  ·  GALLERY: gallery/2026-11-01-motion-tokens-kit
> PROVENANCE: back-saved from alikhver.com. Directed by MOTION_SCRIPT.md section 0 "Global direction" (contract paragraph L3 to L6; RANK and EASING AND TIME, L59 to L67) and CLAUDE_DESIGN_PROMPT.md section 8 items 3 and 4. Part B is read from the code, which wins wherever the script is stale.
> Gleb edits Part A. Part B is direction: the builder may tune it and reports every change in Part C.
> Builder: the motion-design skill. It never adds copy, facts, scenes or components that this file does not name.

## Revisions (newest first)
- v1 2026-11-01: written by motion-design as a back-save from the site code and MOTION_SCRIPT section 0; no new answers from Gleb, defaults in use.

# Part A. Decide

## A1. What Gleb asked for
> "the homepage takes an absolute eternity to load. scrolling through the first bit takes so long" (text, 2026-10-26, MOTION_SCRIPT L19 to L20)

The site's motion script, which Gleb approved, sets the rule this kit enforces: "Adjectives are banned from implementation
decisions: if a choice is not written here as a number, pick the value from the tokens" (MOTION_SCRIPT L4 to L6).
In one line: one tokens module that every animation on the site reads (eases, durations, staggers, springs), plus pure,
seeded generators for the survey contours, so the speed pass could retime the site in one place. Full sources: Receipts.

## A2. Goal
A builder opening this entry sees every ease, spring, duration and contour generator run within one 8 s loop, then reuses
the five files in a Next.js project without retyping a number.
First 3 s of motion are about: the seven eases and six springs running out together, JS and CSS markers in step.
Success test: `audit.mjs` holds the contract, and on every frame each JS marker sits level with its CSS twin.

## A3. Output
VIDEO (the specimen)

| Key | Value |
|---|---|
| Canvas | 1920 x 1080 (16:9) |
| fps | 60 (a UI specimen loop) |
| Duration | 8 s = 480 frames (0 to 479) |
| Loop | yes: frame 479 flows into 0 with everything at rest |
| Clock | seconds; no beat grid (frame = round(t × 60)) |
| Engine | one self-contained HTML file, plain SVG + DOM + WAAPI, no libraries |
| Template / start | none; the kit's own files |
| Deliverables | `index.html` (the master); poster at 1.5 s; contact sheet |

WEB (the kit as shipped)

| Key | Value |
|---|---|
| Placement | `src/lib/motion.ts` and four generator files, imported site wide (70 files in alikhver.com `src/` import `@/lib/motion` on 2026-11-01) |
| Trigger and repeat | none of its own: every component calls the tokens |
| Stack | Fixed: Next.js 15.5, React 19.3, motion 14.6.0, gsap 3.15.0, Tailwind 4.3 (`@theme` for the CSS mirror). The kit itself is plain TypeScript |
| Tokens | `src/lib/motion.ts`; CSS mirror `src/app/motion-tokens.css` |
| Lab mode | the specimen's `renderAt(t)`; the kit's own functions are pure functions of t |

Primary deliverable: site (the kit shipped first; the specimen documents it).

## A4. Copy
| ID | Text (verbatim) | Status | Source | Where |
|---|---|---|---|---|
| D1 | Motion tokens kit | DRAFT | builder | specimen title |
| D2 | token names, values and function names | DRAFT | rendered from the kit's objects at run time | every label |
Copy rules in force: no U+2013/U+2014; no "X, not Y"; no hedges; labels only.

## A5. Facts and disclosure
| ID | Claim | Source | Status | Used in |
|---|---|---|---|---|
| F1 | every number on screen | computed from `EASE`, `DUR`, `STAGGER`, `SPRING`, `REVEAL` at run time | OK | labels |
Data-bound counts: `{RING_COUNT from src/components/loader/geometry.ts}`, `{STAGGER.maxChildren from src/lib/motion.ts}`.
Disclosure: Never shown: client names, client counts, place coordinates, personal contact data.

## A6. Assets
| Asset | Path | License / owner | Use | Status |
|---|---|---|---|---|
| Geist, Geist Mono | Google Fonts | OFL | specimen type | OK |
| Site display face | alikhver-com `src/app/fonts/` | no license file | never | EXCLUDED (Geist stands in) |

## A7. Open questions
| Q | Question | Blocks | Default if unanswered |
|---|---|---|---|
| Q1 | Port `springLinear` and `contourRingAt` into `$LIB/kit/motion-tokens.js` too (back-save prep)? | nothing | left for the lead; the gallery files carry them |

## A8. Decisions the director made
| # | Decision | Why (quote, rule or evidence) | To change it, edit |
|---|---|---|---|
| 1 | The specimen shows the site's light zone (snow, ink, teal) | the kit's own palette; the theater navy is the generic dark default the ban list names | B2 |
| 2 | Token names appear on screen | the tokens are the subject; the (default) ban on animator jargon is lifted for this specimen only | B8 |
| 3 | Demo cadence slower than the site (rings 0.6 s against the loader's 0.09 s) | a 0.09 s morph is unreadable in a specimen | B4 CUES |

# Part B. Direct

## B1. Concept
CONCEPT: a type specimen for motion: each token drawn as its curve and run on a marker. CENTRAL RULE: every move on screen
is a kit function evaluated at t. OBJECTS: curves, markers, contour rings. CARRIER: the two pushes (out at 0.4 s, back at
4.0 s) that every panel shares.

## B2. Look
Palette (from the repo's `src/app/globals.css`, light zone): ground #F7F9FB, ink #16283B, accent #0F766E (only on: the moving markers, the CSS twins, the DUR fills, the flood), neutral #46607A, line #D8E0E8. No other hues.
Contrast (computed): ink on ground 14.20:1; neutral on ground 6.19:1; accent on ground 5.19:1.
Type: title Geist 600 36/44 -0.01em; names Geist 600 17; panel heads Geist 600 15 +0.08em; values Geist Mono 400
12.5 to 13 with tabular figures; clock Geist Mono 500 16. Minimum reading size 12.5 px at 1920.
Shape and texture: radius 2 px on the REVEAL lines; shadow none; grain none; gradients none.

## B3. Motion tokens
The kit itself (`src/lib/motion.ts`), verbatim:

| Token | Value | Used for |
|---|---|---|
| enter | cubic-bezier(0.2, 0.8, 0.2, 1) | UI entrances (brief 8.3), GSAP default `site.enter` 0.5 s |
| exit | cubic-bezier(0.4, 0, 1, 1) | exits (brief 8.3) |
| expo | cubic-bezier(0.16, 1, 0.3, 1) | type and logo reveals |
| quint | cubic-bezier(0.22, 1, 0.36, 1) | cards and panels |
| quart | cubic-bezier(0.76, 0, 0.24, 1) | camera, curtains, wipes, contour morphs |
| inExpo | cubic-bezier(0.7, 0, 0.84, 0) | fast exits |
| back | cubic-bezier(0.34, 1.56, 0.64, 1) | one pop only |
| DUR | micro 0.15, feedback 0.15, move 0.4, reveal 0.5, hero 0.75, heroType 0.9, exit 0.24, curtain 0.75, pageOut 0.15, letterWipe 0.4, reducedCrossfade 0.1 (s) | every duration |
| STAGGER | frame 1/60, letter 0.03, word 0.09, line 0.09, item 0.06, maxChildren 6 | siblings |
| premium | zeta 0.8, 2 Hz (1.5 percent overshoot, settles 0.69 s) | hero buttons (as CSS `linear()`) |
| ui | zeta 0.85, 3 Hz (0.6 percent, 0.43 s) | dialogs, sliders, download button |
| card | zeta 0.7, 2.4 Hz (4.6 percent, 0.65 s) | tilt and drag followers |
| playful | zeta 0.55, 2.2 Hz (12.6 percent, 0.91 s) | one playful pop |
| cursor | zeta 0.9, 6 Hz (0.2 percent, 0.20 s) | pointer followers |
| settle | zeta 0.8, 1.2 Hz (1.5 percent, 1.15 s) | slow settles |
| REVEAL | rise 16 px, amount 0.2, once; with DUR.reveal and STAGGER.item | scroll reveals (brief 8.4) |
Rules (MOTION_SCRIPT L59 to L67): one hero per viewport; secondaries 50 to 70 percent travel, 100 to 200 ms later; ambient
under 5 percent on 8 to 14 s sines; exits 40 to 50 percent shorter than entrances; linear only for rotation, progress bars
and loop phase; position and scale may bounce, opacity and color never spring.

Specimen tokens (the demo's own clock, in `index.html` DEMO TOKENS): pushes out 0.4 s and back 4.0 s; ease sweep 1.6 s;
spring axis 1.2 s; DUR drain 0.55x; ring draw 0.7 s quart and erase 0.385 s inExpo, 35 ms apart; morph 0.6 s quart.

## B4. Timeline
```
## C1. Tokens (owner: src/lib/motion.ts, src/app/motion-tokens.css)
TRIGGER.  none; imported. Motion: `ease: EASE.expo`, `transition: motionSpring("ui")`. CSS: `var(--ease-expo)`.
          WAAPI: `easing: bezier(EASE.quart)`. GSAP: `site.<name>` registered through easeAt. Shaders and scrubs: easeAt, springAt.
FRAME.    no box of its own; every component on every route reads it. Specimen: the EASE panel (x 72 to 672) and SPRING panel (x 728 to 1248)
STATES.   EASE, DUR, STAGGER, SPRING, REVEAL as pure values; progress(v, a, b) maps any clock to 0..1
REDUCED.  the CSS floor in motion-tokens.css (animations 0.01 ms, transitions 100 ms); components gate travel themselves
NEVER.    an inline duration, easing, spring or stagger in a component; Math.random for visuals (seeded only)
LAB.      the specimen: renderAt(t) evaluates every token at t
QA.       H01 to H06

## C2. springCss (owner: src/components/home/hero/springCss.ts)
TRIGGER.  none; called at module scope, so server and client print the same string
FRAME.    any CSS transition or keyframe; on the source site the hero buttons and the download and chart toggles (SPRING tokens in B3)
STATES.   springLinear(name, steps 40), e.g. premium over 0.69 s: springAt sampled over springSettle(name), the time the SPRING token's envelope takes to
          fall to 1/1000, divided by its last sample so it lands on 1. Use with `transition: transform <springSettle>s <springLinear>`
REDUCED.  the CSS floor in motion-tokens.css cuts the transition to 100 ms
LAB.      specimen SPRING panel: 41 sample dots per row; the CSS twin runs the linear() string through WAAPI
QA.       H02, H04

## C3. Contour generators (owner: chrome/contours.ts, story/contour.ts, loader/geometry.ts)
TRIGGER.  none; pure functions called at module scope or on the event that needs them (theme toggle, route change)
FRAME.    on the source site: the loader, the page transition ring field, the theme flood, the mobile menu, the footer. Specimen: the CONTOURS panel (x 1304 to 1848)
STATES.   drawn on EASE.quart, erased on EASE.inExpo, 35 ms apart (the footer's stagger); morphed on EASE.quart.
          contourRingAt(seed, r, cx, cy, amp 0.06, steps 120): 5 harmonics (k 2 to 6), weights 1, 0.7, 0.5, 0.35, 0.25;
          one seed shares one command list at every radius, so CSS can interpolate `d` or `clip-path: path()`.
          ringPaths({ seed, rings, cx, cy, rMin, rMax, amp 0.06, harmonics 5, stretch 1.25, steps 64 }): nested rings,
          shared harmonics with phase drift, seeded start angle per ring, closed Catmull-Rom.
          RINGS: 9 rings × 72 vertices, R 6 to 34 u, amplitude 9 percent, seed 20261024, start on the west horizon,
          index contour every fourth ring at 2.25 px (others 1.5), tint 46 to 8 percent, edge 1.0 to 0.6.
          markTargets(R): hexagon resampled at the rings' 72 angles (radial travel, no twist), circle for ring 8.
INPUT.    none: the generators take numbers; the consumer owns the input (toggle click, route change)
REDUCED.  each consumer shows its rest pose (rings drawn, flood replaced by the crossfade DUR.reducedCrossfade)
A11Y.     decorative: every SVG that draws them is aria-hidden; the consumer keeps focus and names
LAB.      specimen CONTOURS panel
QA.       H02, H03, H05
```

CUES (one data file: the DEMO TOKENS block of `index.html`)

| cue | site clock | film clock (8 s, 60 fps) | note |
|---|---|---|---|
| tokens out | each component's own trigger | 0.4 to 2.0 s (f 24 to 120) | eases sweep 1.6 s; springs in real time |
| rings converge | loader exit: 0.09 s per ring, 4 ms apart, quart | 1.2 to 2.08 s | summit first, 35 ms apart, 0.6 s |
| flood in | theme toggle: 600 ms, 24 clip-path keys | 2.4 to 3.0 s | r = R √quart(p) |
| rings apart | (film only) | 3.6 to 4.48 s | base first |
| tokens back | (film only) | 4.0 to 5.6 s | DUR drains at 0.55x; REVEAL exits in 0.24 s |
| field erase, draw | footer reveal: rings 0.7 s, 35 ms apart, quart | 4.6 to 5.26 s, 5.6 to 6.58 s | inner first |
| rings erase, draw | loader draw-on | 5.2 to 5.86 s, 6.0 to 6.98 s | from the west horizon |
| flood back | the next toggle | 6.3 to 6.9 s | ground floods back |

FILM SHOTS
```
Clock: seconds at 60 fps (frame = round(t × 60)); no beat grid.
| # | Seconds | Frames | Hero move (tokens) | On screen | Hands off by |
| S1 REST | 0.00 to 0.40 | 0 to 23 | none: frame 0 is the finished sheet | all panels | the out push |
| S2 OUT | 0.40 to 4.00 | 24 to 239 | eases and springs run out; rings converge on markTargets(20) (quart) | all panels | the back push |
| S3 BACK | 4.00 to 8.00 | 240 to 479 | tokens run back; contours erase and redraw (inExpo, quart) | all panels | rest = frame 0 |
```

FILM
```
OUTPUT.   16:9 1920x1080; fps 60
TIME.     8 s loop; no beat grid
ARC.      specimen loop: rest, out, back, rest
CURSOR.   none
CAPTIONS. none (labels only)
SOUND.    none
EXPORT.   MP4 H.264 High yuv420p faststart from render.mjs; GIF pass at 25 fps when needed
ORDER.    site first (the kit shipped on alikhver.com); the specimen documents it
```

## B5. Sound
none.

## B6. Versions, devices and fallbacks
Video: 16:9 only. Web: the kit ships no component of its own; each consumer carries its static twin. The CSS file carries
the site's reduced-motion floor. A11y floor: `$LIB/prompts/always-web.md`.

## B7. Budget
Performance (web): `$LIB/prompts/always-web.md` budgets; the kit adds about 18 KB of TypeScript source and no runtime loop.
Render (video): 480 frames ÷ 3 to 9 frames per s = 1 to 3 min streamed, light (2D, under 30 s).
Machine:
```
BUDGET (16 GB RAM shared with Iris Xe, small SSD)
Deliverables now: index.html (master), poster, contact sheet; no MP4 in the gallery
Render: streamed MP4 only; previews = one sheet + two stills; no PNG frame folders
Engine/site: standalone HTML piece (no dev server)
Heavy steps: none
Check: node "$LIB/lab/status.mjs" --class heavy before each heavy step (exit 0 green, 1 amber, 2 red)
Stop and ask if: before a heavy step disk < 12 GB, RAM < 2 GB free, commit headroom < 5 GB or pagefile > 14 GB;
                 at any time disk < 8 GB or RAM < 1 GB; a step would keep > 2 GB of frames
Cleanup: the staging folder under $LIB/out/backsave/
```

## B8. Banned
Everything in $LIB/prompts/ban-list.md, plus:
- (hard) client names, client counts, place coordinates and personal data from the source site
- (hard) the site's display face (no license file); Geist stands in
- (default) dark navy ground, glow, gradients
- (default, lifted for this specimen) animator jargon on screen: the token names are the subject

## B9. QA
| ID | When (t) | Device or aspect | The viewer should see |
|---|---|---|---|
| H01 | 0.000 s | 16:9 | the finished sheet at rest: full curves, markers at 0, rings drawn |
| H02 | 1.500 s | 16:9 | eases two thirds through, springs nearly settled, inner rings halfway onto the hexagon (poster) |
| H03 | 2.700 s | 16:9 | the hexagon and circle held; the flood half grown |
| H04 | 4.600 s | 16:9 | markers on the way back; the ringPaths field starting to erase |
| H05 | 6.450 s | 16:9 | loader rings redrawing from the west horizon; the ground flooding back |
| H06 | 7.983 s | 16:9 | the same composition as H01 (the seam) |
Checks: `audit.mjs index.html --copy`; `sheet.mjs index.html --count 12`. Acceptance: audit "contract holds"; JS and CSS
markers level on every sheet frame.

## B10. Start
Use the motion-design skill with this file. Read `index.html` (DEMO TOKENS and renderAt) and `src/`. Start from this gallery
piece. Tokens live in `src/lib/motion.ts`; no inline numbers in components.

# Part C. Build log
Builder: motion-design, 2026-11-01. Files: `index.html` (new specimen), `src/lib/motion.ts`, `src/components/home/hero/springCss.ts`,
`src/components/chrome/contours.ts`, `src/components/story/contour.ts`, `src/components/loader/geometry.ts`,
`src/app/motion-tokens.css` (cleaned copies). Started from: the alikhver.com files. Engine: plain SVG + DOM + WAAPI, no libraries.

## C1. Status
built with alikhver.com (MOTION_SCRIPT rounds dated 2026-10-24 to 2026-10-27) → specimen built 2026-11-01 → audited
2026-11-01 → saved gallery/2026-11-01-motion-tokens-kit (local; the lead pushes).

## C2. Decisions added (not in this file)
| # | Decision | Why | Where (file:line or token) |
|---|---|---|---|
| 1 | `hexCorners` inlined into geometry.ts | the site's mark module carries layout code tied to its hero | `src/components/loader/geometry.ts` |
| 2 | a place-coordinate constant removed from contour.ts | it named a location tied to the source site's data | `src/components/story/contour.ts` |
| 3 | the `--ease-*` block saved as its own CSS file with the reduced-motion floor | `globals.css` holds the whole site's theme | `src/app/motion-tokens.css` |
| 4 | each ease and spring drives a JS marker and a WAAPI twin | proves easeAt equals CSS cubic-bezier() and springLinear equals springAt | `index.html` EASE and SPRING builders |
| 5 | GSAP names shown with "≈" | GSAP_EASE names are near matches; the site registers exact curves as `site.<name>` | spec lines |

## C3. Deviations from Part B (any Part A conflict is listed here and needs Gleb)
| Ref (section or ID) | Prompt said | Built | Why | Needs Gleb? |
|---|---|---|---|---|
| CUES rings converge | loader 0.09 s, 4 ms apart | 0.6 s, 35 ms apart | readable in a specimen | no |
| C3 RINGS tint | glow mixed into navy | ink at 0.14 × the tint percent on the light ground | light zone | no |

## C4. Review rounds
- Round 1 (2026-11-01): reviewed the 12-frame sheet and stills at 1.5 s and 6.45 s. Notes: the REVEAL spec line ran into
  the SPRING panel (x 640 to 760); the ringPaths label overlapped the contourRingAt label at y 788; the footer lost its gap
  (SVG collapses spaces); f 387 (6.45 s) ring tints showed whole while the strokes were a third drawn and read as soft
  blobs. Fixed all four: split and shortened the labels, a "·" separator, the tint now follows the line (last 40 percent
  of the draw, first 40 percent of the erase).
- Round 2 (2026-11-01): sheet re-read; clean.

## C5. QA results
audit: renderAt exists; no console errors; network hosts fonts.googleapis.com and fonts.gstatic.com (fonts, allowed);
deterministic across seek order and reload (34 anti-aliasing pixels at 1 level after a reload: raster noise); periodic;
seamless (step 479 to 0 is 0.03 against a 1.42 maximum); copy clean. Contract holds.
Web acceptance tests (always-web.md):
1 static scan: PASS (`audit --copy`; the staged `src/` files have no U+2013/U+2014).
2 named stills: two stills plus the sheet in place of `stills --named`.
3 frame-exact seek: PASS.
4 swipe landings: no scroll in the kit.
5 perf: not run (heavy; RAM was amber at 1.9 GB free).
6 vitals and weight: not run (no build in a back-save).
7 reduced motion: not run on the specimen; the CSS floor ships in `motion-tokens.css`.
8 keyboard: nothing interactive.
9 contrast and flashes: contrast computed in B2 (lowest 5.19:1); no flashes.
10 touch: nothing interactive.
11 WebKit: not run.
12 interrupts: nothing interactive.
13 console and overflow: console clean; overflow not run (fixed 1920x1080 stage).
14 gallery: saved locally with a clean PII scan; no push in this run.

## C6. Deliverables
| File | Spec | Size |
|---|---|---|
| index.html | 1920x1080, 60 fps, 8 s loop, render contract + inline player | 37 KB |
| src/ (6 files) | the kit, cleaned | 20 KB |

## C7. Resources
status before: disk 25.1 GB free, RAM 1.9 GB free (light AMBER, heavy RED on RAM and commit headroom), so heavy steps were
skipped. After: disk 25.0 GB free, RAM 2.7 GB free. Browser jobs: three audits and sheets and two stills, light, under the lab lock. No servers started. Staging
folder deleted after the save.

## C8. For Gleb
- B8 lifts the (default) jargon ban for this specimen only; confirm.
- Next note: port `springLinear` and `contourRingAt` into `$LIB/kit/motion-tokens.js` (Q1).

# Receipts
- Gleb, 2026-10-26 (MOTION_SCRIPT L19 to L20, SPEED UPDATE): "the homepage takes an absolute eternity to load. scrolling
  through the first bit takes so long".
- MOTION_SCRIPT L4 to L6 (the approved motion script): "Adjectives are banned from implementation decisions: if a choice is
  not written here as a number, pick the value from the tokens and say which in a code comment."
- MOTION_SCRIPT L63 to L67, EASING AND TIME: "Enter EASE.expo for type and logos, EASE.quint for panels and cards,
  EASE.quart for camera, curtains, and wipes, EASE.inExpo for fast exits, EASE.back only for a single pop. Exits run 40 to
  50 percent shorter than entrances. Linear only for rotation, progress bars, and loop phase. Springs by damping ratio from
  SPRING: position and scale may bounce; opacity and color never do."
- CLAUDE_DESIGN_PROMPT.md section 8 items 3 and 4: enter `cubic-bezier(0.2, 0.8, 0.2, 1)`, exit `cubic-bezier(0.4, 0, 1, 1)`;
  reveals rise 16 px and fade over 500 ms at 20 percent in view, once, children 60 ms apart, at most six.

# Archive (superseded; never build from this)
