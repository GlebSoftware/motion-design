# Six explainer loops on one clock: director prompt v1

> TYPE: both  ·  SCOPE (web): section  ·  GENRE (video): explainer
> MODULES (web): demo, data-viz
> STATUS: saved  ·  MODE: AUTONOMOUS  ·  Updated 2026-11-01
> PROJECT: alikhver-com  ·  THIS FILE: gallery/2026-11-01-cover-loop-explainers/prompt.md  ·  GALLERY: gallery/2026-11-01-cover-loop-explainers
> Gleb edits Part A. Part B is direction: the builder may tune it and reports every change in Part C.
> Builder: the motion-design skill. It never adds copy, facts, scenes or components that this file does not name.

Provenance: back-saved from alikhver-com, MOTION_SCRIPT.md section 5 "Exhibits" (COVERS L596 to L604, HOVER L591 to
L595, MOBILE L606) and `src/components/exhibits/covers/` at commit 6a1b4f4 (2026-10-27). Part B is read from the code,
which wins wherever MOTION_SCRIPT is stale.

## Revisions (newest first)
- v1 2026-11-01: written from MOTION_SCRIPT.md section 5 and the shipped code during the library back-save (no batch; defaults in A8).

# Part A. Decide

## A1. What Gleb asked for
> "COVERS (16:10 SVG, tokens only, each a seamless 6 s loop and a pure function of time)" (text, MOTION_SCRIPT.md L596, 2026-10-24)
> "the cover loop speeds from 1.0x to 1.6x" (text, MOTION_SCRIPT.md L594 to L595, 2026-10-24)
> "MOBILE. No tilt; covers at 0.8x" (text, MOTION_SCRIPT.md L606, 2026-10-24)
In one line: six card covers, each a 6 s loop of the mechanism its card describes, on one shared clock. Full quotes: Receipts.

## A2. Goal
A visitor scanning a card grid, or a viewer of an explainer ad, grasps each mechanism within one 6 s loop, and covers off screen cost zero frames.
First 3 s of motion are about: each mechanism's first step (sweep leaves the summit, page enters the rail, folders fan, record drops, rows rise, packet enters).
Success test: `audit.mjs` holds the contract (deterministic, frame 360 equals frame 0, seam step within the normal steps), and sheet f 0 shows all six key frames.

## A3. Output
Primary deliverable: site (the live card grid). The film is a by-product of the same `draw(t)`.

| Key | VIDEO |
|---|---|
| Canvas | grid 1920 x 1080 (16:9); one cover 1920 x 1200 (16:10) with `?c=<kind>` |
| fps | 60 (frame-level beats: 2-frame squash, one grid cell per frame) |
| Duration | 6 s = 360 frames (0 to 359) |
| Loop | yes: frame 359 flows into 0 by construction (pure `draw(t)` on a 6 s period; readouts fade across the seam; cover E triple-instances its rows) |
| Clock | beats at 120 BPM: 1 beat = 30 f, 1 bar = 120 f / 2.0 s; one loop = 12 beats = 3 bars, seam on beat 0 |
| Engine | one self-contained HTML file, inline SVG + HTML overlay type, no libraries |
| Template / start | gallery piece `cover-loop-explainers` (this one) |
| Deliverables | `index.html` is the master; MP4s render from it on demand |

| Key | WEB |
|---|---|
| Placement | a card grid section; each card carries one cover above its text |
| Trigger and repeat | in view (60 px margin); loops while visible; stops 12 s after the last input; hover 1.6x |
| Stack | Fixed: Next.js App Router, React 19, CSS modules. No animation library |
| Tokens | `nextjs/covers/motion.ts`, `nextjs/covers/cover-tokens.css`; per-cover constants at the top of each file |
| Devices | desk1536@1.25 · desk1920@1 · phone390@3 · WebKit smoke no |
| Prototype → integration | prototype `index.html`; components `nextjs/covers/`, lab view `nextjs/lab/LabCovers.tsx` |
| Lab mode | yes: `renderAt(t)` = freezeCovers, cover k at mod(t + keyT k, 6) in the grid, raw t with `?c=` |

## A4. Copy
| ID | Text (verbatim) | Status | Source | Where |
|---|---|---|---|---|
| D1 | Survey sweep · Gated publishing · Record fan · Medallion architecture · Citation gate · Data flow | DRAFT | sample, back-save | labels: cover captions A to F |
| D2 | Draft · Preview · Review link · Publish · Live · Step 01/05 · ET · #9f2c | DRAFT | site, generic | labels in cover B |
| D3 | Bronze · Silver · Gold · Ops | DRAFT | site, generic | labels in cover D |
| D4 | Points 000/120 · Sample data · RECORD · 7 folders · 01 to 07 | DRAFT | sample, back-save | labels in covers A and C |
| D5 | Archive · Registry · Index · NO LEDGER ENTRY · Ledger check | DRAFT | sample, back-save | labels in cover E |
| D6 | Webhook · Queue · Store · Warehouse | DRAFT | sample, back-save | labels in cover F |
| D7 | Six explainer loops · the lede · Pause loops / Play loops · six card descriptions | DRAFT | sample, back-save | demo page |
Copy rules in force: no U+2013/U+2014; overlay type uppercase through CSS; labels of 2 words or fewer.

## A5. Facts and disclosure
| ID | Claim | Source | Status | Used in |
|---|---|---|---|---|
| F1 | none: every count, layout and record is seeded sample data | back-save | OK | all |
Data-bound counts: {POINT_COUNT in nextjs/covers/TerrainCover.tsx: bind it to your data in a real project}.
Disclosure: Withheld: the source site's client names, figures, system names and coordinates (replaced by D1 to D6).

## A6. Assets
| Asset | Path | License / owner | Use | Status |
|---|---|---|---|---|
| JetBrains Mono 500 | Google Fonts | OFL | overlay type | OK |
| Geist 500, 600 | Google Fonts | OFL | demo page | OK |
No logos, images or screenshots.

## A7. Open questions
| Q | Question | Blocks | Default if unanswered |
|---|---|---|---|
| Q1 | Port the pause control and the draw-on fix (C3) back to the live site? | nothing here | no change to the site |

## A8. Decisions the director made
| # | Decision | Why (quote, rule or evidence) | To change it, edit |
|---|---|---|---|
| 1 | Generic captions and labels; 120 sample points | the library is public (rule 11) | D1 to D6; `POINT_COUNT` |
| 2 | Pause control + 12 s idle stop | always-web.md: ambient over 5 s needs a pause control | `SPEED.idle`; `setCoversPaused` |
| 3 | Grid frame 0 shows every key frame | frame 0 is a finished composition | `phase` in the LAB block |
PARKED: a 9:16 film that stacks two covers; a 30 s explainer ad, one cover per 6 s shot.

# Part B. Direct

## B1. Concept
CONCEPT: each cover is the mechanism its card names, drawn as a seamless 6 s loop. CENTRAL RULE: every move is a step of
that mechanism (a sweep reaches points, a tick lifts a gate, a record changes form per layer); nothing decorates.
OBJECTS: A rings, points, packets · B page, rail, gate, lock · C folders, record sheet · D planes, record · E rows, gate ·
F nodes, packets. CARRIER: the one traveling element per cover (sweep ring, page, sheet, record, row, packet).

## B2. Look
Palette (from the source site's theater tokens): ground #0b1b2e, ink #e8eef4, neutral #9fb3c8, glow #2e86c1 (points, rings, strokes), accent #5aa3d6 (only on: ticks). No other hues.
Support tones from the same token file, all in the ground's navy family or hueless: surface #10243e (sheets, chips,
planes), line #1f3a5a (rails, row edges), grays #94a3b8 and #cbd5e1 (cover F only, which stays gray by design).
Demo page: snow #f7f9fb, text #16283b, secondary #46607a.
Contrast (computed): ink on ground 14.84:1 · neutral on ground 8.06:1 · ink on surface #10243e 13.37:1 · accent on
surface #10243e 5.69:1 · #cbd5e1 on ground 11.69:1 · text #16283b on snow #f7f9fb 14.2:1 · secondary #46607a on snow
#f7f9fb 6.19:1. Translucent labels over ground: captions (neutral at 72 percent) 4.79:1, station labels (ink at 55
percent) 5.28:1, plane labels (ink at 50 percent) 4.59:1, folder tabs (ink at 80 percent over surface) 9.01:1.
Type: overlay JetBrains Mono 500, clamp(8px, 2.4cqw, 11px) live and 2.4cqw in the film, tracking 0.08em, uppercase,
tabular figures; SVG labels 5.4 to 5.6 units; demo H1 Geist 600 clamp(32px, 4vw, 56px), tracking -0.03em.
Shape and texture: radius 6 px; shadow none; grain none; gradients none; strokes 1 px at any size (non-scaling-stroke),
scaled by cover width / 576 in the film.

## B3. Motion tokens
| Token | Value | Used for |
|---|---|---|
| enter | cubic-bezier(0.22, 1, 0.36, 1) (quint) | arrivals, packets, fades in |
| exit | cubic-bezier(0.7, 0, 0.84, 0) (inExpo) | exits, drops, the lock shackle |
| move | cubic-bezier(0.76, 0, 0.24, 1) (quart) | page moves, record drops, row travel |
| reveal | cubic-bezier(0.16, 1, 0.3, 1) (expo) | pulses, ripples, ticks, cells |
| pop | zeta 0.5, 3 Hz | cover A points (2 frames to 1.8x, then home) |
| recoil | zeta 0.45, 5 Hz | cover E blocked row |
| bars | zeta 0.55, 2.2 Hz | cover D Ops bars |
| loop speed | 1.0x rest, 1.6x hover, 0.8x phone; tau 0.3 s; step cap 0.05 s | the shared clock |
| stagger | folders 100 ms · audit strokes 50 ms · bars 60 ms · grid cells 1 frame | siblings |
Rules: one hero per cover; opacity and color never spring; text never moves while read; linear only for the sweep
radius (loop phase), the clock hand (rotation) and the dot-glow decay.

## B4. Timeline
```
## C1. CoverGrid (owner: nextjs/covers/index.tsx, CoverFrame.tsx, clock.ts; prototype: index.html)
TRIGGER.  in view (IntersectionObserver, rootMargin 60 px); loops while visible; stops 12 s after the last input
FRAME.    card grid: 3 columns from 1100 px, 2 from 768 px, 1 below; each cover 16:10, radius 6
STATES.   per cover below, on the B3 tokens (enter, exit, move, reveal, pop, recoil, bars); each a pure draw(t), t in 0 to 6 s
INPUT.    fine-pointer hover 1.0x to 1.6x (tau 0.3 s); pause glides to 0 in about 1.7 s; any input wakes an idle grid
MOBILE.   below 768 px: 0.8x, no hover, one column
REDUCED.  each cover drawn once at its keyT; no clock; pause control hidden
FALLBACK. server HTML keeps the navy 16:10 box and its label; the drawing mounts near the viewport (useNear)
A11Y.     role img named "Cover A: Survey sweep" (and so on), described by the card text; overlay aria-hidden; pause button 44 px tall
PERF.     one rAF for every cover; off-screen covers never advance; attr() writes changed values only; no layout reads
NEVER.    covers advance off screen; text moves while read
LAB.      renderAt(t): cover k draws mod(t + keyT k, 6) in the grid; ?c=terrain (steps, folders, planes, ledger, nodes) draws raw t at 1920 x 1200
QA.       H01 to H06
```

| Cover | keyT | States (seconds of loop time) |
|---|---|---|
| A terrain | 2.6 | sweep 0.00 to 4.60 (radius 0 to 205, linear), out over the last 0.60; summit pulse 0 to 1.2; each point pops when reached; packets launch reach + 0.20, fly 0.85, trail fades 0.50; readout fades 5.50 to 5.90 |
| B steps | 5.4 | page in 0.10 to 0.40; arrivals 0.25, 1.40, 2.50, 3.90, 4.95; departures 0.95, 2.05, 3.45, 4.50 (0.45 move); viewfinder 1.40 (0.30); hash from 2.62 at 2 frames per character; tick 3.00 (0.20); gate lifts 3.15 (0.25, 14 units); hand 4.00 to 4.45 (270 degrees); shackle 5.10 over 5 frames, squash 2 frames; clear 5.60 to 5.95 |
| C folders | 3.5 | fold i opens at 0.25 + 0.10 i (0.75); sheet rises 1.55 (0.60); cells from 2.05, one per frame; flip 3.20 (0.12 + 0.12); sheet sinks 3.95 (0.40); cells clear 4.40; fold i closes at 4.30 + 0.10 (6 - i) (0.45) |
| D planes | 4.8 | record in 0.05 (0.30); drops 0.35, 1.35, 2.35, 3.35 (0.50 each); key mark 2.60; bars from 3.85, 60 ms apart; ripples 0.70; exit 5.20 (0.50) |
| E ledger | 3.95 | rows start 0, 1.5, 3.0, 4.5; enter 0.55 from s = -1; to the gate 0.40; scan 0.40 to 0.70; gate open 0.62 to 0.80, shut 1.05 to 1.30; tick 0.95 (0.20); blocked row recoils, tag 0.82, out 1.30 (0.35) |
| F nodes | 1.15 | 2 s wave, two in flight (1 s apart); legs 0.00 (0.35), 0.50 (0.35), fork 0.95 (0.55), replicate 1.60 (0.35); pulses 0.35, 0.85, 1.50, 1.95 (0.50 to 1.3x) |

CUES (one table both clocks read; the loop time is the cue)

| cue | site clock | film clock (6 s) | note |
|---|---|---|---|
| key frames | each cover starts at its keyT on first paint | grid f 0 | poster |
| loop | loop time 0 to 6 s at 1.0x (1.6x hover, 0.8x phone) | t 0 to 6 s at 1.0x | seam by construction |

FILM SHOTS (the grid loop is one shot; `?c=terrain` and the other kinds render the same 360 frames for one cover)

Clock: beats at 120 BPM (frame = beat × 30). Frames are derived; edit beats.

| # | Beats | Seconds | Frames | Hero move (tokens) | On screen (IDs) | Hands off by | Sound |
|---|---|---|---|---|---|---|---|
| S1 LOOP | 0 to 12 | 0.00 to 6.00 | 0 to 359 | each cover's carrier on its own tokens (move, enter, reveal, pop, recoil, bars) | D1, D2, D3, D4, D5, D6 | loop seam | none |

Hold check (0.3 s/word + 0.5 s): the largest label set, cover B (13 words), needs 4.4 s and stays on screen the whole
6.0 s loop. A4 marks D1 to D6 as labels, which rubric V4 exempts from the 7-word cap; their hold still applies.

```
FILM
OUTPUT.   1920x1200 per cover (?c=), 1920x1080 grid; fps 60
TIME.     6 s loops; in an ad at 120 BPM a loop is 12 beats and cuts land on the seam
CURSOR.   none
CAPTIONS. none: the cover type is the label
SOUND.    none
EXPORT.   MP4 H.264 High yuv420p faststart, streamed; GIF with ?gif=1 at 25 fps (no grain to drop)
ORDER.    site first (shipped); film renders from the same draw(t)
```

## B5. Sound
none (an ad that uses a cover brings its own bed).

## B6. Versions, devices and fallbacks
Web: desk1536, desk1920, phone390; reduced-motion twin = key frames; poster = the key frame painted on mount.
Video: grid 16:9 and single 16:10; a 9:16 stack of two covers is PARKED.

## B7. Budget
Performance (web): `$LIB/prompts/always-web.md` budgets, no overrides.
Render (video): 360 frames ÷ (3 to 9 frames per s) = 40 s to 2 min per cover, light (2D, 6 s).
Machine: BUDGET block (director-prompt.md section 9): light jobs only; audit, sheets and stills; no heavy step.

## B8. Banned
Everything in $LIB/prompts/ban-list.md, plus:
- (hard) the source site's client names, figures, system names and coordinates
- (hard) a typed count where data exists: bind `POINT_COUNT` to data
- (default) dash draw-ons under non-scaling-stroke: draw on with geometry (`quadHead`, `subPath`)
- (default) dark-space backgrounds: lifted for this piece (2026-11-01), the navy ground is the source site's theater token; glow means the color token #2e86c1 here, with no blur or bloom

## B9. QA
| ID | When | Device or aspect | The viewer should see |
|---|---|---|---|
| H01 | t 2.6, `?c=terrain` | 16:10 | sweep ring mid-slope, about half the points lit, two packet trails, readout counting |
| H02 | t 5.4, `?c=steps` | 16:10 | page locked at Live, lock closed, five audit entries, STEP 05/05 |
| H03 | t 3.5, `?c=folders` | 16:10 | fan open, record sheet up and full, the predicted cell filled |
| H04 | t 4.8, `?c=planes` | 16:10 | record on Ops as a tile with four bars, Ops label lit |
| H05 | t 3.95, `?c=ledger` | 16:10 | three accepted rows with checks above the gate, the blocked row tagged NO LEDGER ENTRY |
| H06 | t 1.15, `?c=nodes` | 16:10 | packets on both fork edges, the queue pulsing |
Checks: `audit.mjs index.html --copy`; `sheet.mjs index.html`; live check at 1440 x 900, 390 x 844 and reduced motion.
Acceptance: the audit contract holds; every H still matches its line; no overflow at 390 px.

## B10. Start
Use the motion-design skill with this file. Start from this gallery piece: `index.html` for films and standalone pages,
`nextjs/covers/` for a React site. Tokens live in `motion.ts` and each cover's constants; no inline numbers.

# Part C. Build log
Builder: motion-design, 2026-11-01. Files: `index.html`, `nextjs/covers/` (13 files), `nextjs/lab/LabCovers.tsx`,
`prompt.md`, `PROCESS.md`. Started from: alikhver-com `src/components/exhibits/covers/` at 6a1b4f4. Engine: plain
DOM/SVG with `renderAt(t)`, no libraries.

## C1. Status
back-save of a shipped piece (AUTONOMOUS, no gate) → built 2026-11-01 → saved gallery/2026-11-01-cover-loop-explainers
(local; the lead pushes).

## C2. Decisions added (not in this file)
| # | Decision | Why | Where (file:line or token) |
|---|---|---|---|
| 1 | Film strokes scale by cover width / 576; film type 2.4cqw unclamped | the film scales a cover as one picture; 576 px is the grid cover | `STROKE_REF`, `mount()`, `html.lab .overlay` |
| 2 | Live covers start at their keyT | the first paint is the key frame, so the poster and frame 0 agree | LIVE block, `t: C.keyT` |
| 3 | Next.js files self-contained: `motion.ts`, `hooks.ts`, `cover-tokens.css` added | the site's `@/lib`, `@/hooks` and Tailwind theme are not in the folder | `nextjs/covers/` |

## C3. Deviations from Part B (any Part A conflict is listed here and needs Gleb)
| Ref | Site code said | Built | Why | Needs Gleb? |
|---|---|---|---|---|
| A rings | ring opacity indexed by DOM order (outermost first) | indexed by `data-k` | the site drew the outer ring at 42 percent and the inner at 16, and flared the outer ring as the sweep left the summit: the reverse of its own comment | no |
| B, E ticks; A, F trails | dasharray/dashoffset draw-ons | geometry (`subPath`, `quadHead`) | under non-scaling-stroke Chrome runs dashes in screen px: ticks came out truncated at 576 px (chevrons) and dashed at 1920 px | no |
| F packets | travel on sharp polyline corners | travel on the drawn 3-unit corners | the trail and the packet share one path | no |
| A count | `BODY_COUNT` from site data, geo coordinates | `POINT_COUNT` 120 sample, "Sample data" | rule 11 | no |
| C1 | loops forever, no pause | pause control + 12 s idle stop | always-web.md (WCAG 2.2.2) | no |
| C1 | Facets handoff (`primeCovers`, held faces) | removed | site-only coupling | no |

## C4. Review rounds
- Round 1 (2026-11-01): grid sheet f 0 to f 315 (8 frames), full-width f 0 and f 60, `?c=ledger` f 237, `?c=terrain`
  f 150. Notes: f 237 single: each tick broke into three dashes; f 0 grid: E ticks read as chevrons; f 150 terrain:
  inner rings brighter after the index fix. Fixed: draw-ons as geometry in A, B, E, F; planes dashes scaled with strokes.
- Round 2 (2026-11-01): live page at 1440 x 900 and 390 x 844: ticks read as checks, no overflow, loops advance, pause
  freezes after the glide, reduced motion static. BANNED additions: dash draw-ons under non-scaling-stroke (B8).

## C5. QA results
audit (grid): window.renderAt ok · no console errors · network hosts fonts only (WARN, allowed) · deterministic (4 probes)
· periodic · seamless (f 359 to 0 step 0.14, max normal 0.53) · copy clean · rAF outside the player (WARN: live mode only).
Web acceptance (always-web.md):
1 static scan: audit --copy clean; client-term scan of every staged file clean.
2 named stills: H01, H05 checked on single-cover sheets; H02 to H04, H06 read off the grid sheet (f 0 = key frames).
3 frame-exact seek: PASS (audit).
4 swipe landings: n/a (no scroll map).
5 perf: not run (heavy; the machine was at heavy RED on commit headroom).
6 vitals and weight: not run (no build in a back-save); prototype 77 KB including the player, no libraries.
7 reduced motion: live check under prefers-reduced-motion: static key frames, nothing advances.
8 keyboard: code read: the pause button is the only control, native button, focus-visible ring.
9 contrast and flashes: B2 pairs 4.59:1 or more; no flashes.
10 touch: hover speed-up sits behind (hover: hover) and (pointer: fine); no hover-only content.
11 WebKit: not run.
12 interrupts: code read: hover in and out retargets speed only, phase never jumps; pause mid-glide reverses cleanly.
13 console and overflow: 0 errors; scrollWidth equals clientWidth at 1440 and 390.
14 gallery: saved with the PII scan; push left to the lead.
TSX: `tsc --strict --noUncheckedIndexedAccess` clean on all 13 files (the site's TypeScript 5.9.3, no install).
lint-director: 8 PASS; V4 FAIL by design (diagram labels stay in the picture for the whole loop; hold check in B4).

## C6. Deliverables
| File | Spec | Size |
|---|---|---|
| index.html | grid 1920 x 1080 / cover 1920 x 1200, 60 fps, 6 s loop, live grid | 77 KB (player block included) |
| nextjs/covers/*, nextjs/lab/LabCovers.tsx | React 19 client components, CSS modules | 82 KB |

## C7. Resources
status.mjs before: disk 25.1 GB free, RAM 2.3 GB free (amber), commit headroom 2.7 GB (heavy RED, so no heavy step ran).
After: disk 24.9 GB free, RAM 2.7 GB free, commit headroom 4.2 GB, pagefile 12.3 GB allocated (9.3 GB before; other
agents ran in parallel, and a reboot returns the space).
Heaviest step: one Chromium sheet at a time under the lab lock. Guard refusals: none. Cleanup: the staging folder
`out/backsave/cover-loop-explainers/` deleted. Servers started: none.

## C8. For Gleb
The live site still has the dash draw-on bug, the mirrored ring opacity and no pause control on the covers (Q1).
Next note: a 30 s explainer ad, one cover per 6 s shot at 120 BPM.

# Receipts
- MOTION_SCRIPT.md L596 (2026-10-24): "COVERS (16:10 SVG, tokens only, each a seamless 6 s loop and a pure function of time)"
- MOTION_SCRIPT.md L594 to L595 (2026-10-24): "the cover loop speeds from 1.0x to 1.6x; the cursor shows `Open`."
- MOTION_SCRIPT.md L606 (2026-10-24): "MOBILE. No tilt; covers at 0.8x; `Open exhibit` always visible."
- MOTION_SCRIPT.md L597 to L604 (2026-10-24 and 2026-10-25): the per-cover lines, with [client] and [figure] where they
  named a client or a count.

# Archive (superseded; never build from this)
