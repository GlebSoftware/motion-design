# Survey loader mark sting: director prompt v1

> TYPE: both  ·  SCOPE (web): effect  ·  GENRE (video): sting
> MODULES (web): loader
> STATUS: saved  ·  MODE: AUTONOMOUS  ·  Updated 2026-11-01
> PROJECT: alikhver-com  ·  THIS FILE: gallery/2026-11-01-survey-loader-mark-sting/prompt.md  ·  GALLERY: gallery/2026-11-01-survey-loader-mark-sting
> Gleb edits Part A. Part B is direction: the builder may tune it and reports every change in Part C.
> Builder: the motion-design skill. It never adds copy, facts, scenes or components that this file does not name.
> Provenance: back-saved from alikhver-com `MOTION_SCRIPT.md` section 1 "Loader: Survey", L127 to L186 (survey L127 to L156, MARK UPDATE L157 to L169, exit timing L170 to L171, skip and failsafes L184 to L186; L172 to L183 describe the superseded earlier mark), and from the shipped code. Part B follows the code where the script is stale.

## Revisions (newest first)
- v1 2026-11-01: back-saved from MOTION_SCRIPT section 1 and the code shipped 2026-10-26 (round 3 clock, mark update); copy replaced with sample props, the odometer and its count dropped, a 2.4x film cut added.

# Part A. Decide

## A1. What Gleb asked for
> "the homepage takes an absolute eternity to load. scrolling through the first bit takes so long" (text, 2026-10-26, MOTION_SCRIPT SPEED UPDATE)
MARK UPDATE (Gleb, 2026-10-26, recorded in MOTION_SCRIPT L157): his GA mark replaces the earlier [client] mark in the loader, on the same slots, caps, late and skip paths.
In one line: a first-visit loader, 1.4 s at most, that never runs ahead of loading and resolves into the mark on the hero's own pixels. Full words: Receipts.

## A2. Goal
A first-time visitor watches a contour survey resolve into the site's mark and lands on the page within 1.4 s, with no seam between loader and hero.
First 3 s of motion are about: the survey becoming the mark (film: the same, on a 2.4x clock).
Success test: audit holds the contract; H07 shows no double edge at the handoff; the overlay is gone by 1.26 s (planned exit) and 1.4 s (every path).

## A3. Output
| Key | Value |
|---|---|
| Placement | root layout, first in body; fixed overlay above every route; hands off to the hero's `[data-mark-slot]` |
| Trigger and repeat | load; first visit per session; `?loader=1` forces, `?loader=0` skips |
| Stack | Fixed: Next.js 15.5 App Router, React 19.3, CSS Modules, Web Animations; no GSAP, WebGL or store |
| Tokens | `src/lib/motion.ts` (EASE), `src/lib/mark.ts`, `geometry.ts`; the `.theater` tokens in globals.css |
| Devices | desk1536@1.25 · desk1920@1 · phone390@3 · WebKit smoke no |
| Prototype → integration | prototype `index.html`; integration `src/` (this entry) |
| Speed caps | survey complete at 0.64 s; overlay gone by 1.4 s (planned exit 1.26 s) |
| Lab mode | yes: `renderAt(t)` is the site's dev hook `__ldrSeek(t)`; film t = site s x 2.4 |

| Key | Value |
|---|---|
| Canvas | 1920 x 1080 (16:9); `&aspect=portrait` gives 1080 x 1920 |
| fps | 30 |
| Duration | 4 s = 120 frames (0 to 119) |
| Loop | no |
| Clock | no beat clock: one hit on the pop at 2.11 s (f 63) |
| Engine | one self-contained HTML file: CSS keyframes + Web Animations, no libraries |
| Template / start | the shipped alikhver.com loader (this entry's `src/`) |
| Variants | `?cut=site` (1.6 s at 60 fps, the default), `?cut=film`, `&aspect=portrait`, `&end=curtain` |
| Deliverables | none rendered: the HTML is the master |

Primary deliverable: site.

## A4. Copy
| ID | Text (verbatim) | Status | Source | Where |
|---|---|---|---|---|
| D1 | SAMPLE STUDIO | DRAFT | sample (back-save) | readout left, line 1 |
| D2 | FIELD SURVEY, 2026 | DRAFT | sample | readout left, line 2 |
| D3 | NULL ISLAND | DRAFT | sample | readout right, place |
| D4 | 0.00° N, 0.00° E | DRAFT | sample | readout right, coordinates |
| D5 | Sample page | DRAFT | sample | page stand-in eyebrow (demo only) |
| D6 | The page underneath | DRAFT | sample | page stand-in headline (demo only) |
Copy rules in force: alikhver-com CLAUDE.md (no U+2013/U+2014, no "X, not Y", no hedges); readouts uppercase; copy enters as the `copy` prop. The shipped personal copy stays in the project.

## A5. Facts and disclosure
| ID | Claim | Source | Status | Used in |
|---|---|---|---|---|
| X1 | the earlier odometer's count of [client] [figure] | MOTION_SCRIPT L152 | EXCLUDED | never |
Data-bound counts: none.
Disclosure: Named the GA monogram (Gleb's own public mark) · Anonymized as sample readouts · Withheld the shipped copy and the earlier [client] mark · Never shown [client] data.

## A6. Assets
| Asset | Path | License / owner | Use | Status |
|---|---|---|---|---|
| GA monogram | `src/lib/mark.ts` | Gleb's own public mark | the payoff | OK as the sample; swap the paths for any mark |
| JetBrains Mono 500 | Google Fonts | OFL | readouts | OK |
| Geist 600 | Google Fonts | OFL | page stand-in headline (the site's display face has no license file) | OK |

## A7. Open questions
| Q | Question | Blocks | Default if unanswered |
|---|---|---|---|
| Q1 | A sound hit on the film's pop? | nothing | none: a silent sting |

## A8. Decisions the director made
| # | Decision | Why (quote, rule or evidence) | To change it, edit |
|---|---|---|---|
| 1 | Copy as props, sample strings in the demo | the gallery is public (rule 11) | `COPY` in index.html; the `copy` prop |
| 2 | Odometer dropped | dead code since 2026-10-26; its count was [client] data (X1) | n/a |
| 3 | The hero lock frame became any square `[data-mark-slot]`, else the center | the lock frame was one hero's camera math | `markFrame` in run.ts, `slotFrame` in index.html |
| 4 | The store became DOM signals (`data-loader-progress`, `loader:open`) | a server layout renders the loader with no client store | run.ts header |
| 5 | Film clock K = 2.4 | the round-2 timing that the SPEED UPDATE compressed 2.4x | `K` in index.html |
| 6 | Film ends on the held lockup, no curtain, no readouts | sting: build, lock, hold of 1.5 s or more | `buildBreath`, CSS `[data-cut="film"]` |
PARKED: a progress bar on `--ldr-p`; an intro bumper where the film curtain opens onto the next shot.

# Part B. Direct

## B1. Concept
CONCEPT: a field survey of one hill becomes the monogram. CENTRAL RULE: every move is the survey's own mechanism: lines draw like a plotter, plates rise like cut sheets, the model flattens into the hexagon.
OBJECTS: the horizon, 9 contour plates, the mark. CARRIER: the contours (they become the hexagon), then the mark (it lands on the page's mark).

## B2. Look
Palette (repo tokens, `.theater` zone): ground #0B1B2E, ink #E8EEF4, accent #2E86C1 (only on: ring edges, plate tints, horizon, construction), glow-strong #5AA3D6, muted #9FB3C8. No other hues.
Page stand-in (demo only, the site's light tokens): snow #F7F9FB, page-ink #16283B, page-muted #46607A, panel #10243E fading to the ground.
Contrast (computed): muted #9FB3C8 on ground #0B1B2E: 8.06:1; ink #E8EEF4 on ground #0B1B2E: 14.84:1; glow-strong #5AA3D6 on ground #0B1B2E: 6.32:1 (graphic); accent #2E86C1 on ground #0B1B2E: 4.38:1 (graphic, non-text); page-ink #16283B on snow #F7F9FB: 14.2:1; page-muted #46607A on snow #F7F9FB: 6.19:1.
Tints: plates mix accent into ground in oklab, 46 percent at the summit to 8 at the base (risers 0.45 of that); edges glow-strong at the summit to 60 percent accent at the base.
Type: readouts JetBrains Mono 500 12/18 caps, tracking 0.12 em, tabular figures (11 px under 420 px wide); stand-in headline Geist 600 88 px.
Shape and texture: radius none; shadow none; grain none; gradients: the stand-in panel's radial only.
Mark: hexagon R 44 in a 100 box, stroke 4, miter limit 1.5, butt caps, in ink; construction circle and chord 0.35 wide, accent at 45 percent over ground.
MODEL (CSS 3D): 9 plates 2.7 u apart, each with a 1.1 u riser; radii 6 to 34 u; u = 1 vmin (1.18 on portrait).

## B3. Motion tokens
| Token | Value | Used for |
|---|---|---|
| enter | cubic-bezier(0.16, 1, 0.3, 1) | horizon 0.20 s, readouts 0.30 s, tints 0.18 s, ink 0.12 s, ring fade 0.10 s |
| exit | cubic-bezier(0.4, 0, 1, 1) | horizon fade 0.10 s, handoff fade 0.18 s |
| move | cubic-bezier(0.76, 0, 0.24, 1) | draw 0.36 s, tilt 0.62 s, collapse 0.13 s, morph 0.09 s, glide 0.25 s, curtain 0.34 s (skip 0.30 s) |
| rise | cubic-bezier(0.22, 1, 0.36, 1) | plate lift 0.32 s |
| pop | cubic-bezier(0.34, 1.56, 0.64, 1), scale 1.00 to 1.04 to 1.00 in 2 x 22 ms | the one pop, at exit +0.24 s |
| orbit | linear, -26 to +6 degrees over 1.4 s | camera orbit (rotation is the one linear move) |
| type | steps(1), 8.333 ms per character from 0.20 s | coordinates (two per frame at 60 fps) |
| follow | critically damped, 16 rad/s (lag 0.125 s), 32 rad/s during the exit | progress follower `--ldr-p` |
| breath | scale 1.000 to 1.012 to 1.000, cubic-bezier(0.37, 0, 0.63, 1) per half | film hold, 2.22 to 4.00 s |
| stagger | rings 30 ms (draw, tint, lift); morph 4 ms, summit first; ink 20 ms (the G, then the A) | siblings |
| clock | K = 1 site, 2.4 film | multiplies every delay and duration |
Rules: one hero per shot; opacity and color never spring; text never overshoots.
CAMERA: perspective 220 u (about 40 mm); tilt 16 to 58 degrees over 0.04 to 0.66 s (move); orbit token; the exit turns it square on in 0.13 s (move).

## B4. Timeline

## C1. SurveyLoader (owner: src/components/loader/Loader.tsx)
TRIGGER.  load, first visit per session (`sessionStorage` key `loader-seen`); `?loader=1` forces it, `?loader=0` skips it;
          off under reduced motion; a document that reaches the gate script over 1.2 s after navigation skips it.
FRAME.    root layout, first in body; fixed full viewport, z-index 900, `.theater` navy, server HTML (27 ring paths) and
          CSS; main content sits underneath from the start; hands off to the hero's `[data-mark-slot]`.
STATES / SHOTS. the CUES rows, with: rings (seed 20261024, 9 percent noise, 5 harmonics) draw innermost first
          (move, stagger), each led by a 4 px survey head, lift (rise) and tint (enter); readouts rise (enter) and
          type (type). The exit starts at 0.64 s once progress is 1 (latest 0.93 s, up to 1.6x to land on the cap):
          collapse square on (move), rings converge on the hexagon and the base ring on the circle (move, stagger),
          glide to the slot (move), ink (enter, stagger), pop, the panes part (move), and a landed mark fades onto
          the page's mark (exit).
INPUT.    any key, pointer down or wheel: a 0.3 s curtain at once (move); nothing is focusable.
MOBILE.   under 768 px wide: mark box 35.34 percent of the height, readouts 20 px in, coordinates on two lines;
          portrait u = 1.18 vmin.
REDUCED.  the loader never runs; the page shows at once.
FALLBACK. no JS: `noscript` hides it; CSS deadline curtain at 1.1 s and the cap at 1.4 s; first paint reported over
          0.25 s late: the 0.3 s curtain at once; exit module fails: `loader:open` fires at 1.4 s.
A11Y.     `aria-hidden`, nothing focusable, no focus trap, the skip link works under it.
PERF.     no WebGL, GSAP or store; CSS from the first paint; run.ts loads on a loader visit only; the exit is WAAPI
          on transform and opacity plus 18 morphing paths for 0.12 s.
NEVER.    runs ahead of real loading; holds the page past 1.4 s; shows twice in a session.
LAB.      `renderAt(t)` = `__ldrSeek(t)`: exit and curtain built as WAAPI at 0.64 s, every animation paused and set
          to t, ring morph written for t minus 0.64. Film: t = s x K (`?cut=film`).
QA.       H01 to H07, F01.

#### CUES
| cue | site clock | film clock (4.0 s, no beat clock) | note |
|---|---|---|---|
| horizon | 0.00 to 0.20 s | 0.00 to 0.48 s | |
| survey | 0.03 to 0.64 s | 0.07 to 1.54 s | |
| collapse and morph | 0.64 to 0.77 s | 1.54 to 1.85 s | |
| ink | 0.77 to 0.89 s | 1.85 to 2.14 s | |
| pop | 0.88 to 0.92 s | 2.11 to 2.22 s | the hit, when scored |
| curtain | 0.92 to 1.26 s | (empty) | site only |
| handoff | 1.08 to 1.26 s | (empty) | site only |
| hold and breath | (empty) | 2.22 to 4.00 s | film only |
The cue data is the `X` table plus `E` (0.64) and `K` in index.html and run.ts: one edit retimes both cuts.

#### FILM SHOTS
Clock: no beat clock (a sting with one hit on the pop). Frames are derived: frame = round(t x 30).
| # | Seconds | Frames | Hero move (tokens) | On screen (IDs) | Hands off by | Sound |
|---|---|---|---|---|---|---|
| S1 HORIZON | 0.00 to 0.40 | 0 to 11 | horizon draws (enter); first ring heads start (move, stagger) | none | the ring heads | none |
| S2 SURVEY | 0.40 to 1.53 | 12 to 45 | rings draw, lift (rise) and tint (enter); camera tilts (move) and turns (orbit) | none | the rings | none |
| S3 COLLAPSE | 1.53 to 1.84 | 46 to 54 | plates drop square on (move); rings converge on the hexagon (move, stagger) | none | the hexagon | none |
| S4 INK | 1.84 to 2.10 | 55 to 62 | construction, then the G and the A ink over the hexagon (enter, stagger) | none | the mark | none |
| S5 POP | 2.10 to 2.23 | 63 to 66 | the pop (pop) | none | the hold | hit, when scored |
| S6 HOLD | 2.23 to 4.00 | 67 to 119 | lockup holds and breathes (breath) | none | end | none |

```
FILM
OUTPUT.   16:9 1920x1080 (9:16 1080x1920 with &aspect=portrait); fps 30
TIME.     4 s, no beat clock: one hit on the pop at 2.11 s (f 63); every site time x K (2.4)
ARC.      sting: build 0 to 2.14 s (53 percent), lock 2.11 to 2.22 s, settle and hold 2.22 to 4.00 s (1.78 s)
CURSOR.   none
CAPTIONS. none: the film carries no copy
SOUND.    none (silent sting); when scored, one hit on S5
EXPORT.   MP4 H.264 High yuv420p faststart: render.mjs index.html --query cut=film
ORDER.    site first (shipped 2026-10-26); first QA gate: F01
```

## B5. Sound
Site: none. Film: none (a silent sting, Q1); when scored, one synthesized hit on the pop at 2.11 s (f 63) through `score.mjs`.

## B6. Versions, devices and fallbacks
Web: desk1536, desk1920, phone390 (C1 MOBILE); one tier; poster = the lockup at 0.92 s; reduced twin = the page; a11y floor = $LIB/prompts/always-web.md.
Film: 16:9 master; 9:16 by `&aspect=portrait`; no cutdowns; no GIF pass needed.

## B7. Budget
Performance (web): $LIB/prompts/always-web.md budgets, overrides: the page is held 1.4 s at most.
Render (video): 120 frames ÷ (3 to 9 frames per s) = under 1 min, light (2D, 4 s).
Machine:
```
BUDGET (16 GB RAM shared with Iris Xe, small SSD)
Deliverables now: the HTML (both cuts) and the src files; no MP4
Render: streamed MP4 only; previews = two sheets + 2 stills
Engine/site: standalone HTML piece (no dev server)
Heavy steps: none (2D); one lab browser at a time; never --force
Check: node "$LIB/lab/status.mjs" --class heavy before each heavy step (exit 0 green, 1 amber, 2 red)
Stop and ask if: before a heavy step disk < 12 GB, RAM < 2 GB free, commit headroom < 5 GB or pagefile > 14 GB;
                 at any time disk < 8 GB or RAM < 1 GB; a step would keep > 2 GB of frames
Cleanup: the staging folder; keep the gallery entry
```

## B8. Banned
Everything in $LIB/prompts/ban-list.md, plus:
- (hard) a loader that runs ahead of real loading, or holds the page past 1.4 s
- (hard) [client] data, the shipped personal copy, and X1 in the code, the prompt or the stills
- (hard) a visible seam or double edge between the loader mark and the page mark at the handoff
- (default) typing one character per frame: it read as everything at once
- (default) a spinning turntable: the orbit turns 32 degrees, never a full turn
- (default) glow orbs, bloom or blur on the rings

## B9. QA
Gate (MODE GATED): none (AUTONOMOUS back-save of shipped work).
| ID | When (f, t, u, vh or state) | Device or aspect | The viewer should see |
|---|---|---|---|
| H01 | t 0.15 s | site 1920x1080 | the horizon about three quarters drawn, first ring heads riding, readout line 1 rising |
| H02 | t 0.45 s | site | most plates lifted and tinted, the model tipped toward 45 degrees |
| H03 | t 0.64 s | site | the complete terraced model, 9 rings, the exit about to start |
| H04 | t 0.72 s | site | rings flattened onto the hexagon and the circle, the model gliding to the slot |
| H05 | t 0.90 s | site | the GA mark fully inked on the slot, construction visible, the pop |
| H06 | t 1.00 s | site | the panes parting along the horizon, the mark held on its slot |
| H07 | t 1.17 s | site | the page revealed; the loader mark fading over the page mark with no double edge |
| F01 | f 90 (t 3.00 s) | film 1920x1080 | the lockup centered and breathing, no readouts |
Checks: `audit.mjs --copy`, `audit.mjs --reduced --overflow --flashes`, one sheet per cut, a crop of H07. Acceptance: the A2 success test.

## B10. Start
Use the motion-design skill with this file and this entry's PROCESS.md. Start from `index.html` for stills and films, `src/` for a Next.js site. Tokens live in `src/lib/motion.ts` and the `X` table.

# Part C. Build log
Builder: motion-design, 2026-11-01 (back-save of the alikhver.com loader, built 2026-10-24 to 2026-10-26). Files: `index.html` (standalone demo), `src/components/loader/{Loader.tsx, run.ts, geometry.ts, Loader.module.css}`, `src/lib/{motion.ts, mark.ts}`, `src/components/mark/GAMark.tsx`. Started from: the shipped site code. Engine: CSS keyframes and Web Animations, no libraries.

## C1. Status
built on the site (round 2 on a 3.2 s cap; round 3 on 1.4 s, 2026-10-26; mark update 2026-10-26) → back-saved 2026-11-01 (demo, cleaned components, film cut) → saved gallery/2026-11-01-survey-loader-mark-sting (local; the lead pushes). No gate: AUTONOMOUS back-save of shipped work.

## C2. Decisions added (not in this file)
| # | Decision | Why | Where (file:line or token) |
|---|---|---|---|
| 1 | The demo builds the ring markup in JS before `__ready` | a standalone file has no server render; the strings match (seeded) | index.html `RINGS` |
| 2 | The slot is measured with getBoundingClientRect divided by the preview scale | offsetLeft rounds to whole px and would leave a double edge at the handoff | `slotFrame` |
| 3 | A page stand-in: snow page, navy panel, the mark at the slot | the landed handoff needs a page mark to land on | `.page` |
| 4 | The film cut hides the readouts | four strings are 11 words (7 per shot at most), and 12 px is unreadable on a phone | CSS `[data-cut="film"] .lbl` |
| 5 | The progress follower stays, as `--ldr-p` | the odometer is gone; a page can still drive a bar that never leads | run.ts tick |

## C3. Deviations from Part B (any Part A conflict is listed here and needs Gleb)
| Ref (section or ID) | Prompt said | Built | Why | Needs Gleb? |
|---|---|---|---|---|
| MOTION_SCRIPT L152 to L155 | an odometer counting to `{BODY_COUNT}` | none | dead in the code since the copy change; X1 | no |
| MOTION_SCRIPT L162 to L165 | the mark lands on the hero's lock frame (68 percent across, 50 down) | any square `[data-mark-slot]`, else the center | the lock frame was one hero's camera math | no |
| MOTION_SCRIPT L182 | store calls at the curtain | `loader:open` event and `html[data-loader-end]` | no client store needed | no |
| loader lab page comments | a 3.2 s cap | 1.4 s | the code is current | no |

## C4. Review rounds
- Round 1 (2026-11-01): `out/.../sheet.jpg`, 12 stills at t 0.05 to 1.40 (site): the survey, the hexagon at 0.72 s, the G inking at 0.80 s, the lockup at 0.90 s, the curtain at 1.00 s and the page from 1.10 s read as H01 to H07 describe. Film sheet, 8 stills at t 0.3 to 3.95: the 2.4x survey, the lockup and the breath read; the end card carried the four readouts (11 words at 22 px), so the film cut drops them (C2 4). Crop of H07 at 1.17 s: one edge, no double stroke.
- Site rounds (MOTION_SCRIPT and code comments): round 2 ran the survey on a 3.2 s cap; round 3 kept every beat on a clock 2.4x shorter; the mark update replaced the earlier mark's extrude with the hexagon morph and the ink.

## C5. QA results
audit: contract holds; determinism 4 probe frames identical across seek order and reload; console clean; network: fonts only (WARN, allowed); copy clean; flashes at most 1 per second; no overflow at 1920 px; reduced renders the page with `__ready` true.
Web (always-web.md): 1 static scan PASS (audit --copy; no repo files changed, so no `rg` scan) · 2 named stills: one 12-still sheet at 1920x1080; desk1536 and phone390 not run · 3 frame-exact seek PASS · 4 swipe landings n/a (no scroll) · 5 perf not run (heavy; the machine was RED for heavy jobs, commit headroom 2.5 GB) · 6 vitals and weight not run (no build) · 7 reduced motion PASS · 8 keyboard: code read, nothing focusable, skip link usable · 9 contrast and flashes PASS (B2 pairs; audit --flashes) · 10 touch: code read, pointer down skips, no hover content · 11 WebKit: not run · 12 interrupts: code read, a skip during the exit lets the payoff ride down with the lower pane, a skip after 1.1 s defers to the CSS curtain · 13 console and overflow PASS · 14 gallery: saved locally without --push (the lead pushes); PII scan clean (0 hits); Part C filled.

## C6. Deliverables
| File | Spec | Size |
|---|---|---|
| index.html | standalone, 1920x1080; site cut 60 fps 1.6 s, film cut 30 fps 4.0 s | about 33 KB |
| src/ | 7 Next.js files (loader, mark, tokens) | about 50 KB |
| poster.png, contact.png | rendered by save-piece from the site cut | |

## C7. Resources
status before: disk 25.2 GB free, RAM 2.2 GB free, commit headroom 2.5 GB (light AMBER, heavy RED). After: disk 24.9 GB, RAM 2.0 GB, commit headroom 2.0 GB (other agents' jobs ran alongside). Light jobs only, one at a time under the lab lock: 2 audits, 2 sheets, 2 stills, the save-piece render. Heaviest step: one headless Chrome. No servers started. Cleanup: the staging folder `out/backsave/survey-loader-mark-sting` deleted.

## C8. For Gleb
Nothing blocks. The one obvious next note: render the film cut when an MP4 is wanted (`render.mjs index.html --query cut=film`, light, 120 frames) and decide Q1 (a hit on the pop).

# Receipts
- "the homepage takes an absolute eternity to load. scrolling through the first bit takes so long" (Gleb, text, 2026-10-26; MOTION_SCRIPT L19 to L20, SPEED UPDATE)
- Home "should be more just an emphasis on Gleb and who Gleb is and what he can do" (Gleb, 2026-10-26; MOTION_SCRIPT L30 to L31, FACETS UPDATE, the reason his mark replaced the [client] mark in the loader)
- MARK UPDATE (Gleb, 2026-10-26; MOTION_SCRIPT L157 to L159, recorded by the builder): his GA mark replaces the [client] mark in the loader, the OG cards and the favicon, on the same slots, caps, late and skip paths.

# Archive (superseded; never build from this)
- The earlier exit (MOTION_SCRIPT L172 to L183, superseded 2026-10-26): the rings collapsed onto the [client] mark's outline with the camera swung to an angle, 18 layers spread back 0.5 u into a solid (at 1.5 u they read as a fanned deck), the front lit as four low-poly facets, and the curtain split along the solid's silhouette.
- Round 2 clock: a 3.2 s cap, the survey running to 1.54 s.
- The odometer: a "SURVEYING" label and a count of [client] [figure], each digit rolling only while the digit to its right passed 9 to 0.
