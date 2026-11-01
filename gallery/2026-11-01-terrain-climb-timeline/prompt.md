# Terrain climb timeline: director prompt v1

> TYPE: both  ·  SCOPE (web): section  ·  GENRE (video): short-animation
> MODULES (web): scroll-scene
> STATUS: saved  ·  MODE: AUTONOMOUS  ·  Updated 2026-11-01
> PROJECT: alikhver-com  ·  THIS FILE: gallery/2026-11-01-terrain-climb-timeline/prompt.md  ·  GALLERY: gallery/2026-11-01-terrain-climb-timeline
> Gleb edits Part A. Part B is direction: the builder may tune it and reports every change in Part C.
> Builder: the motion-design skill. It never adds copy, facts, scenes or components that this file does not name.
> Provenance: back-saved from alikhver-com `MOTION_SCRIPT.md` section 6 "Home sections", STORY TIMELINE, L636 to L643, and from the shipped code (`src/components/story/TerrainTrack.tsx` and `terrain.ts`, 2026-10-24 to 2026-10-26). Part B follows the code where the script is stale (the /about full variant and the teaser link were cut on 2026-10-25, so the labels are plain text).

## Revisions (newest first)
- v1 2026-11-01: back-saved from MOTION_SCRIPT section 6 and the shipped code; the story's nodes replaced with six sample steps, the content import replaced with a `nodes` prop, `smoothClosed` copied into terrain.ts, a standalone demo with a site cut and a film cut added.

# Part A. Decide

## A1. What Gleb asked for
> "should be more just an emphasis on Gleb and who Gleb is and what he can do" (text, 2026-10-26, said of Home; MOTION_SCRIPT FACETS UPDATE L30)
Brief (CLAUDE_DESIGN_PROMPT L202, row 19): the story timeline runs "Horizontal on desktop, vertical on mobile" on a "scroll-linked progress line". Round 2 of the motion script (L636) made the line "a climb over 16 contour rings in perspective".
In one line: the reader's progress through a story, drawn as a climb up one peak that takes one swipe. Full words: Receipts.

## A2. Goal
A desktop reader scrolling one swipe past the story section sees a path climb six labeled nodes up a contour peak and knows which step the story has reached.
First 3 s of motion are about: the peak rising out of a flat survey map under the labels (film: the same, then the first step of the climb).
Success test: audit holds the contract; H03 shows the full relief with every label in place and no node lit; H05 shows four nodes lit, the puck between Release and Growth and the counter at 04; H07 shows every node lit and the climb drawn to the summit.

## A3. Output
| Key | Value |
|---|---|
| Placement | a page section below the fold (the source: Home's Background section); `<TerrainTrack nodes={...} uid="story" onReach={setReach} className="hidden md:block" />` under a section head that carries `<StoryCounter value={reach} total={nodes.length} />`; phones get a vertical track (not in this entry) |
| Trigger and repeat | relief: in view once (the track's top at 85 percent, armed only when the track starts below the fold); climb: scroll-scrub, both directions; labels: once at entry |
| Stack | Fixed: React 19.3.1, motion 14.6.0 (`motion/react`), gsap 3.15.0 with ScrollTrigger and @gsap/react 2.1.2, Tailwind 4.3.3 (source site: Next.js 15.5.28). Suggested: Lenis 1.3.27 feeding `ScrollTrigger.update` |
| Tokens | `src/lib/motion.ts` (EASE, STAGGER, SPRING), `story-tokens.css`; `SCRUB_*`, `RELIEF`, `DOT_R`, `STAKE_GAP` in TerrainTrack.tsx; the model in terrain.ts |
| Devices | desk1536@1.25 · desk1920@1 · phone390@3 (the track is hidden under 768 px) · WebKit smoke no |
| Prototype → integration | prototype `index.html`; integration `src/` (this entry) |
| Speed caps | the climb spans 0.4 of the viewport's height of scroll: one 311 px swipe draws 90 percent of it at 864 px |
| Lab mode | yes: `renderAt(t)` maps t to the relief and the climb progress p (a scripted scroll through the scrub's lag); `__terrainPose(hs, p)` draws a settled pose for any scroll progress |

| Key | Value |
|---|---|
| Canvas | 1920 x 1080 (16:9) |
| fps | 30 |
| Duration | 10 s = 300 frames (0 to 299) |
| Loop | no |
| Clock | no beat clock: the relief at 0.6 s, the climb from 2.2 s, the summit at 8.02 s |
| Engine | one self-contained HTML file, plain DOM and SVG, no libraries |
| Template / start | the shipped alikhver.com TerrainTrack (this entry's `src/`) |
| Variants | `?cut=film` (this table); `?cut=site` (the default: 60 fps, 7.5 s, the site's type at 1280 px); `&theme=dark`; `&reduced=1` |
| Deliverables | none rendered: the HTML is the master |

Primary deliverable: site.

## A4. Copy
| ID | Text (verbatim) | Status | Source | Where |
|---|---|---|---|---|
| D1 | Story | DRAFT | sample (back-save) | section label |
| D2 | Start | DRAFT | sample | node 1 |
| D3 | Sketch | DRAFT | sample | node 2 |
| D4 | Workshop | DRAFT | sample | node 3 |
| D5 | Release | DRAFT | sample | node 4 |
| D6 | Growth | DRAFT | sample | node 5 |
| D7 | Summit | DRAFT | sample | node 6 |
| D8 | Year 1 · Year 2 · Year 3 · Year 4 to present · Next | DRAFT | sample | date row, nodes 2 to 6 (site cut only) |
Copy rules in force: alikhver-com CLAUDE.md (no U+2013/U+2014, no "X, not Y", no hedges); the section label in mono caps; node labels in the display face; dates in mono.

## A5. Facts and disclosure
| ID | Claim | Source | Status | Used in |
|---|---|---|---|---|
| X1 | the shipped story's six nodes (Gleb's biography with dates and [client] names) | `src/content/site.ts` `timeline` | EXCLUDED | never |
Data-bound counts: {NODE_COUNT from the `nodes` prop}: the counter's total, the grid's columns and the terrain's nodes.
Disclosure: Named nothing real · Anonymized the story as six sample steps · Withheld the shipped timeline · Never shown [client] names or biography.

## A6. Assets
| Asset | Path | License / owner | Use | Status |
|---|---|---|---|---|
| Geist 700 | Google Fonts | OFL | node labels (the source site's display face has no license file) | OK |
| JetBrains Mono 400 | Google Fonts | OFL | section label, dates, counter | OK |

## A7. Open questions
| Q | Question | Blocks | Default if unanswered |
|---|---|---|---|
| Q1 | A sound under the film's climb, one tick per node? | nothing | none: silent, as the site |
| Q2 | A 9:16 film from the phone tier (the site's vertical line)? | nothing | not built; the 16:9 film only |

## A8. Decisions the director made
| # | Decision | Why (quote, rule or evidence) | To change it, edit |
|---|---|---|---|
| 1 | The story is sample data: six one-word steps | the gallery is public (rule 11); one word per node keeps the film at 7 words on screen | `COPY` in index.html, the `nodes` prop |
| 2 | The scroll scrub becomes a scripted scroll through the scrub's lag | a film needs a designed speed (director-prompt.md, site to film table) | `CUTS`, `progressAt` in index.html |
| 3 | Film: 1760 px column, 40 px labels, no date row, a 5.6 s climb, a 2 percent push toward the summit | 7 words per shot; phone-size reading; a film never freezes | `CUTS.film`, the film CSS |
| 4 | The labels are a prop and the grid has one column per node | back-save prep: labels as props | TerrainTrack.tsx |
PARKED: a 9:16 film from the phone's vertical line (Q2); the counter alone as a chapter card.

# Part B. Direct

## B1. Concept
CONCEPT: a story told as a climb up one contour mountain. CENTRAL RULE: progress is the climb: the path draws exactly as far as the reader has scrolled, and after the entrance only what the tip reaches moves.
OBJECTS: the peak (16 contour rings over a ground grid), the climb with its puck, the nodes with their stakes, the label grid with the counter. CARRIER: the puck at the climb's tip.

## B2. Look
Palette (repo tokens, `story-tokens.css`): ground #F7F9FB, ink #16283B, muted #46607A, line #D8E0E8, accent #0F766E (only on: the drawn climb, lit nodes, the puck, lit stakes, ring pulses, the header rule). No other hues.
Dark zone (`&theme=dark`, `[data-theme="dark"]`): dark-ground #0B1B2E, dark-ink #E8EEF4, dark-muted #9FB3C8, dark-line #1F3A5A, dark-accent #5AA3D6.
Contrast (computed): ink #16283B on ground #F7F9FB: 14.2:1 · muted #46607A on ground #F7F9FB: 6.19:1 · accent #0F766E on ground #F7F9FB: 5.19:1 (graphic) · dark-ink #E8EEF4 on dark-ground #0B1B2E: 14.84:1 · dark-muted #9FB3C8 on dark-ground #0B1B2E: 8.06:1 · dark-accent #5AA3D6 on dark-ground #0B1B2E: 6.32:1 (graphic).
Type: node labels Geist 700 19 px, leading 25 px, tracking -0.005 em (film 40 px, leading 46 px) · dates JetBrains Mono 400 12 px, leading 16 px, tabular (site only) · section label JetBrains Mono 400 12 px caps, tracking 0.12 em, after a 24 px rule (film 20 px, 36 px rule) · counter JetBrains Mono 400 12 px tabular, a digit strip one 16 px row per node (film 20 px in 24 px rows) · minimum reading size 12 px (site), 20 px (film).
Text states: labels and dates muted until their node lights, ink after; the counter's leading zero and digit in ink, the slash and total muted.
Shape and texture: radius none; shadow none; grain none; gradients: the foot fade only (a mask, opaque to 86 percent of the terrain's height, then to 0).
MODEL (terrain.ts): viewBox `1280 x 430`, scaled to the column (1280 px site, 1760 px film) and bleeding to the viewport edges; camera 30 degrees above the ground, perspective `k = 1 / (1 + depth / 1600)`, vanishing x at 0.6 of the width, the near reference at y 380; peak `h = 287 (1 - r / R)^1.6` with an east to west ridge (`0.08 cos 2(theta - 0.35)`) and 5 seeded harmonics (seed `0x57a7`), footprint 0.55 as deep as wide, `R` = 1.08 times the first node's distance from the summit.
RINGS: 16 at equal height steps, 96 vertices each, closed Catmull-Rom; every 4th an index contour at 30 percent ink and 1.25 px, the others 10 to 18 percent ink at 1 px; fills of up to 3 percent ink over the ground; the ground grid at 5 percent ink.
NODES: depths 40, 150, 60, 170, 90, 200 px (a switchback); node i under label column i plus 6 px; dot radius 5.5 with a 1.25 px stroke, the summit with a radius 2 pip; stakes 1 px from 9 px above each node to the terrain's top edge.
CLIMB: Catmull-Rom through the nodes' ground points, 28 samples per segment, lifted onto the surface; 1.75 px in the accent over a dashed trail (2 px dashes, 5 px gaps, 28 percent ink). PUCK: radius 4.5 in the accent with a 2 px ring of the ground color, over a radius 11 halo at 15 percent.

## B3. Motion tokens
| Token | Value | Used for |
|---|---|---|
| relief | cubic-bezier(0.76, 0, 0.24, 1), 1.4 s (`EASE.quart`) | the relief 0 to 1, geometry recomputed per frame |
| rise | cubic-bezier(0.16, 1, 0.3, 1), 0.7 s (`EASE.expo`) | dates and labels out of their masks, 105 percent to 0 |
| stake | cubic-bezier(0.16, 1, 0.3, 1), 0.36 s after 0.08 s | a lit stake draws up to its label |
| unstake | cubic-bezier(0.7, 0, 0.84, 0), 0.18 s | a stake retracts when the reader scrolls back (site) |
| pulse | cubic-bezier(0.16, 1, 0.3, 1), 1.2 s; scale 1 to 2.2 (summit 3), opacity 0.6 to 0 | a flattened ring under a node that lights |
| pop | spring zeta 0.55, 2.2 Hz (`SPRING.playful`: 13 percent overshoot, settles in 0.5 s) | a lit dot, scale 0.6 to 1 |
| roll | spring zeta 0.85, 3 Hz (`SPRING.ui`: under 1 percent overshoot, settles in 0.25 s) | the counter's digit strip, one row per node |
| color | 0.15 s: cubic-bezier(0.25, 0.1, 0.25, 1) for dots, cubic-bezier(0.4, 0, 0.2, 1) for labels | muted to ink, ground to accent |
| scrub | linear progress, GSAP scrub 0.5 s (a first-order lag, tau 0.125 s) | the climb, the puck, node lighting |
| stagger | 0.09 s per column (`STAGGER.line`); a label 0.06 s behind its date | the label grid |
| push | 1.00 to 1.02, linear across the film, centered on the summit | the film cut only |
Rules: one hero per viewport (the relief, then the climb's tip); no ambient on the site; opacity and color never spring; text never overshoots.

## B4. Timeline

## C1. TerrainTrack (owner: src/components/story/TerrainTrack.tsx)
TRIGGER.  scroll: the relief in view once (the track's top at 85 percent of the viewport, armed only when the track
          starts below the fold, so a page that loads with it in view never flashes); the climb scroll-scrubbed (both
          directions); labels once at entry.
FRAME.    a section below the fold, 768 px and up: the head with StoryCounter, the label grid, the terrain SVG
          bleeding to the viewport edges; z 0; hands off to the next section.
SCROLL MAP. u = scrub progress from the track's center at 70 percent of the viewport to 30 percent (a span of 0.4 of
          the viewport's height); node i lights at u = its stop minus 0.004.
          | u desktop | u phone | segment | px @1536x864 | px @1920x1080 |
          | 0 | n/a | climb starts, node 1 lights | 0 | 0 |
          | 0.198 | n/a | node 2 | 68 | 86 |
          | 0.386 | n/a | node 3 | 133 | 167 |
          | 0.592 | n/a | node 4 | 205 | 256 |
          | 0.781 | n/a | node 5 | 270 | 337 |
          | 1 | n/a | summit | 346 | 432 |
STATES / SHOTS. entry E: the peak rises (relief); dates and labels rise column by column (rise, stagger).
          climb: the drawn path's dash offset is 1 - p (scrub); the puck rides pointAt(p), shown for p in 0.002 to
          0.998; a node that lights pops (pop), colors (color), pulses (pulse) and draws its stake (stake); the counter
          rolls one row (roll); scrolling back unlights in reverse (unstake).
INPUT.    scroll only (wheel, touch, keys, scrollbar); nothing takes focus or pointer input.
MOBILE.   under 768 px the track is hidden (`hidden md:block`); the phone tier is the site's vertical line (StoryTimeline,
          outside this entry).
REDUCED.  full relief, the climb drawn, every node lit, labels in place, the counter at its total; no pulse, no scrub.
FALLBACK. no JS: the final frame (nodes render lit until the scrub mounts); rings mount near the viewport (`useNear`).
A11Y.     an ordered list labeled Timeline carries order, labels and dates; SVG and counter aria-hidden; text 4.5:1 or more.
PERF.     SVG only: 16 ring paths rewritten per frame during the 1.4 s relief, static after; per scroll frame one dash
          offset, one transform and 6 nodes' attributes; no layout reads per frame.
NEVER.    eases the climb's progress; moves a label after its entrance; lights a node the tip has not reached.
LAB.      `renderAt(t)`: hs = relief at (t - E) over 1.4 s; p = the scripted scroll (from A over D seconds) through the
          scrub's lag; node i's age = t minus the moment p reaches its stop; `__terrainPose(hs, p)` = a settled pose,
          so a site's scroll progress u maps to p one to one.
QA.       H01 to H08, F01, F02.

#### CUES
| cue | site clock | film clock (10.0 s, no beat clock) | note |
|---|---|---|---|
| entry (relief, labels) | the track's top at 85 percent | 0.60 to 2.00 s | the last label in by 1.81 s |
| climb | u 0 to 1 (center 70 to 30 percent) | 2.20 to 8.10 s | scripted scroll 5.6 s through the lag |
| nodes 1 to 6 | u 0, 0.198, 0.386, 0.592, 0.781, 1 | 2.20, 3.41, 4.47, 5.62, 6.68, 8.02 s | each stop minus 0.004 |
| summit pulse | after u 1 | 8.02 to 9.22 s | |
| hold | (empty) | 8.02 to 10.00 s | film only; the push carries it |
Site demo cut (`?cut=site`, 60 fps, 7.5 s): entry 0.4 s, climb from 1.5 s over 4.0 s, nodes at 1.50, 2.40, 3.16, 3.98, 4.73 and 5.76 s.
The cue data is `CUTS` and `TL` in index.html; the site reads the same numbers from motion.ts and the constants in TerrainTrack.tsx.

#### FILM SHOTS
Clock: no beat clock. Frames are derived: frame = round(t x 30).
| # | Seconds | Frames | Hero move (tokens) | On screen (IDs) | Hands off by | Sound |
|---|---|---|---|---|---|---|
| S1 SURVEY | 0.00 to 0.60 | 0 to 17 | the flat survey map holds under the header (push) | D1 | the relief | none |
| S2 RELIEF | 0.60 to 2.20 | 18 to 65 | the peak rises (relief); labels rise column by column (rise, stagger) | D1, D2, D3, D4, D5, D6, D7 | the first node | none |
| S3 CLIMB | 2.20 to 8.00 | 66 to 239 | the path climbs (scrub); nodes light (pop, pulse, stake); the counter rolls (roll) | D1, D2, D3, D4, D5, D6, D7 | the puck | none |
| S4 SUMMIT | 8.00 to 10.00 | 240 to 299 | the summit lights with its 3x ring (pulse); the push carries the hold (push) | D1, D2, D3, D4, D5, D6, D7 | end | none |
Hold check (0.3 s/word + 0.5 s): D1 (1 word) needs 0.8 s, gets 10.0 s · D2 to D7 (1 word each) need 0.8 s, get 8.2 s or more from their rise (1.21 to 1.81 s) to the end.

```
FILM
OUTPUT.   16:9 1920x1080; fps 30
TIME.     10 s, no beat clock: the relief at 0.6 s, the climb 2.2 to 8.1 s, the summit lit at 8.02 s
ARC.      a journey beat inside a longer film: survey 0 to 0.6 s, the peak rises 0.6 to 2.0 s, the climb 2.2 to
          8.1 s, the summit hold 8.0 to 10.0 s
CURSOR.   none: the scripted climb replaces the scroll
CAPTIONS. none: the labels are the copy (7 words at 40 px); the dates stay on the site
SOUND.    none (Q1)
EXPORT.   MP4 H.264 High yuv420p faststart: render.mjs index.html --query cut=film
ORDER.    site first (shipped 2026-10-24 to 2026-10-26); first QA gate: H01 to H08
```

## B5. Sound
Site: none. Film: none (Q1).

## B6. Versions, devices and fallbacks
Web: desk1536 and desk1920; phone390 hides the track (C1 MOBILE); one tier; poster = H05; reduced twin = the final frame; dark zone tokens; a11y floor = $LIB/prompts/always-web.md.
Film: 16:9 master; `&theme=dark` variant; no cutdowns; no GIF pass.

## B7. Budget
Performance (web): $LIB/prompts/always-web.md budgets, overrides: none.
Render (video): 300 frames ÷ (3 to 9 frames per s) = under 2 min, light (2D, 10 s).
Machine:
```
BUDGET (16 GB RAM shared with Iris Xe, small SSD)
Deliverables now: the HTML (site and film cuts) and the src files; no MP4
Render: streamed MP4 only; previews = sheets + a few crops; no PNG frame folders
Engine/site: standalone HTML piece (no dev server)
Heavy steps: none (2D); one lab browser at a time; never --force
Check: node "$LIB/lab/status.mjs" --class heavy before each heavy step (exit 0 green, 1 amber, 2 red)
Stop and ask if: before a heavy step disk < 12 GB, RAM < 2 GB free, commit headroom < 5 GB or pagefile > 14 GB;
                 at any time disk < 8 GB or RAM < 1 GB; a step would keep > 2 GB of frames
Cleanup: the staging folder; keep the gallery entry
```

## B8. Banned
Everything in $LIB/prompts/ban-list.md, plus:
- (hard) X1, [client] names and biography in the code, the prompt or the stills
- (hard) a node lit before the tip reaches it, or a climb drawn past the reader's scroll
- (default) easing the climb's progress: it is a progress bar, linear under the scrub's lag
- (default) labels that move after their entrance
- (default) glow or bloom on the puck, the nodes or the climb
- (default) more than 7 words on screen in the film

## B9. QA
Gate (MODE GATED): none (AUTONOMOUS back-save of shipped work).
| ID | When (f, t, u, vh or state) | Device or aspect | The viewer should see |
|---|---|---|---|
| H01 | t 0.00 s | site 1920x1080 | the flat survey map: rings flat on the ground grid, the header with the counter at 00, labels hidden |
| H02 | t 1.10 s | site | the peak half risen; labels nearly in, left to right |
| H03 | t 1.45 s | site | the relief nearly full; every label in place and muted; no node lit |
| H04 | t 2.60 s | site | two nodes lit, the second's ring spreading and its stake nearly up; the puck just past it |
| H05 | t 4.45 s | site | four nodes lit, the puck between Release and Growth, the counter at 04 (the poster) |
| H06 | t 5.85 s | site | the summit lit with its ring starting toward 3x, the climb drawn, the puck gone |
| H07 | t 7.40 s | site | at rest: every node lit, every stake drawn, the counter at 06 |
| H08 | t 4.60 s | site, `&theme=dark` | H05's state in the dark zone tokens |
| F01 | f 186 (t 6.20 s) | film 1920x1080 | four nodes lit at 40 px labels, the puck between Release and Growth |
| F02 | f 297 (t 9.90 s) | film | the summit hold, pushed in 2 percent |
Checks: `audit.mjs --copy --reduced --overflow --flashes`; a site sheet, a film sheet, one dark still, counter crops; `lint-director.mjs`. Acceptance: the A2 success test.

## B10. Start
Use the motion-design skill with this file and this entry's PROCESS.md. Start from `index.html` for stills and films, `src/` for a React or Next.js site. Tokens live in `src/lib/motion.ts`, `story-tokens.css` and the constants at the top of TerrainTrack.tsx (`CUTS` and `TL` in index.html).

# Part C. Build log
Builder: motion-design, 2026-11-01 (back-save of the alikhver.com story terrain, built 2026-10-24 to 2026-10-26). Files: `index.html` (standalone demo), `src/components/story/{TerrainTrack.tsx, terrain.ts, StoryCounter.tsx, story-tokens.css}`, `src/lib/motion.ts`, `src/hooks/{useMedia.ts, useNear.ts}`. Started from: the shipped site code. Engine: plain DOM and SVG written from t (demo); GSAP 3.15.0 ScrollTrigger and motion 14.6.0 (site).

## C1. Status
built on the site (round 2, 2026-10-24; rings mount near the viewport 2026-10-26) → back-saved 2026-11-01 (demo with site and film cuts, cleaned components) → saved gallery/2026-11-01-terrain-climb-timeline (local; the lead pushes). No gate: AUTONOMOUS back-save of shipped work.

## C2. Decisions added (not in this file)
| # | Decision | Why | Where (file:line or token) |
|---|---|---|---|
| 1 | `renderAt` writes every element from t: the relief, a scripted scroll through a first-order lag, each node's age | the site's GSAP tweens, Motion springs and CSS transitions run on the clock and cannot be seeked frame by frame | index.html `renderAt`, `progressAt` |
| 2 | Springs and transitions in closed form: `springAt` for the dot pop and the counter (a sum of step responses, so a retarget mid-roll stays exact), the CSS and Tailwind curves for colors | any frame renders alone, in any order | index.html `paint` |
| 3 | The grid and rings on their own SVG layer in the site cut | partial raster of a shared layer left anti-aliasing noise on ring edges that depended on seek order (C4 round 1) | `#terrainBase` |
| 4 | A `nodes` prop and one grid column per node | back-save prep: labels as props | TerrainTrack.tsx `nodes`, `gridTemplateColumns` |
| 5 | Direct gsap imports with `registerPlugin` | the site's GSAP module also wired Lenis and site eases, which this component never reads | TerrainTrack.tsx imports |
| 6 | `smoothClosed` copied into terrain.ts | it lived in another piece's kit (the cover loops) | terrain.ts `smoothClosed` |
| 7 | StoryCounter extracted from StoryTimeline.tsx | the element's header counter; the rest of StoryTimeline is the phone track | StoryCounter.tsx |
| 8 | `__terrainPose(hs, p)` | a settled pose for any scroll progress, for QA stills or a site's LAB line | index.html |

## C3. Deviations from Part B (any Part A conflict is listed here and needs Gleb)
| Ref (section or ID) | Prompt said | Built | Why | Needs Gleb? |
|---|---|---|---|---|
| MOTION_SCRIPT L641 to L643 | a full variant on /about (a node expands to its paragraph on click or Enter; the portrait at the right end) and a teaser link | neither: the labels are text and take no focus | /about was cut (Gleb, 2026-10-25); the code is current | no |
| MOTION_SCRIPT L637 | the first node on the plain, the summit tied to the hero's summit | the same geometry with sample steps | X1; the terrain hero was retired | no |
| TerrainTrack.tsx | `grid-cols-6` | one column per node | labels as props | no |
| display face | the site's display face for labels | Geist 700 | no license file | no |

## C4. Review rounds
- Round 1 (2026-11-01): audit FAIL on determinism: t 4.583 differed by seek history (0.013 percent of pixels, max 9 levels) and t 2.783 after a reload (0.016 percent). A diff heatmap put every changed pixel on ring edges near the climb: the moving puck and climb re-rastered parts of the shared layer. Fixed by moving the grid and rings to their own layer (C2 3); a re-probe found t 2.783 and 4.583 (site) and t 3.7, 6.1 and 9.9 (film) identical across seek order.
- Round 2 (2026-11-01): site sheet, 12 stills at t 0 to 7.4: the flat map, the rise, the climb and the rest read as the CUES describe. A crop at t 4.1 caught the counter mid-roll (as timed); the crop at t 7.4 reads "06 / 06" aligned. The poster moved from t 4.1 to 4.45, where the counter has settled and the puck sits between two nodes.
- Round 3 (2026-11-01): film sheet, 8 stills: three-word sample labels wrapped to two lines at 32 px and the grid put 17 words plus dates on screen. The sample became one word per node, the film hides the date row and sets labels at 40 px (7 words on screen); re-sheet, 6 stills at t 0 to 9.9: one line per label, the push centered on the summit. Dark still at t 4.6: the climb and rings read on navy. BANNED addition: more than 7 words on screen in the film.

## C5. QA results
lint-director: 0 FAIL, 1 WARN (V2: no beat clock, as intended), 8 PASS.
audit: contract holds; determinism 4 probe frames identical across seek order and reload (20 pixels at 1 level after a reload, WARN, raster noise); console clean; network: fonts only (WARN, allowed); flashes 0 per second; copy clean; no overflow at 1920 px; reduced renders the final frame with `__ready` true.
Web (always-web.md): 1 static scan PASS (audit --copy; no repo files changed, so no `rg` scan) · 2 named stills: H01 to H08 read off the site sheet and crops at 1920x1080; desk1536 and phone390 not run (the track is desktop only) · 3 frame-exact seek PASS · 4 swipe landings not run (the climb is one scrub, no holds between swipes; the SCROLL MAP gives the px) · 5 perf not run (heavy; the machine was RED for heavy jobs: commit headroom 3.7 GB, pagefile 15.3 GB) · 6 vitals and weight not run (no build) · 7 reduced motion PASS · 8 keyboard: code read, nothing focusable, the list carries the content · 9 contrast PASS (B2 pairs); flashes PASS · 10 touch: code read, no hover-only content · 11 WebKit: not run · 12 interrupts: code read, scrolling back unlights in reverse through the same scrub; the relief runs once · 13 console and overflow PASS · 14 gallery: saved locally without --push (the lead pushes); PII scan clean (0 hits, `scan` in piece.json); Part C filled.

## C6. Deliverables
| File | Spec | Size |
|---|---|---|
| index.html | standalone 1920x1080; site cut 60 fps 7.5 s; film cut 30 fps 10.0 s; `&theme=dark`, `&reduced=1` | about 40 KB |
| src/ | 7 files: TerrainTrack, terrain model, StoryCounter, tokens CSS, motion tokens, media and near hooks | about 40 KB |
| poster.png, contact.png | rendered by save-piece from the site cut | |

## C7. Resources
status before: disk 15.3 GB free, RAM 2.6 GB free, commit headroom 3.7 GB, pagefile 15.3 GB (light AMBER, heavy RED). Light jobs only, one at a time under the lab lock: 3 audits, 3 determinism probes, 6 sheets (3 of them single frames for crops), the save-piece render. Before the save: disk 15.3 GB free, RAM 2.0 GB free, commit headroom 2.6 GB (other agents' jobs alongside). Heaviest step: one headless Chrome. No servers started. Cleanup: the staging folder `out/backsave/terrain-climb-timeline` deleted after the save.

## C8. For Gleb
Nothing blocks. The one obvious next note: render the film cut when an MP4 is wanted (`render.mjs index.html --query cut=film`, light, 300 frames) and decide Q1.

# Receipts
- "should be more just an emphasis on Gleb and who Gleb is and what he can do" (Gleb, text, 2026-10-26; MOTION_SCRIPT L30, FACETS UPDATE, said of Home)
- Brief, CLAUDE_DESIGN_PROMPT L202, row 19 (written before the build of 2026-10-24): StoryTimeline on /about and the Home teaser, "Horizontal on desktop, vertical on mobile", six nodes from Gleb's biography ([client] names among them), "scroll-linked progress line".
- Code decisions recorded in the site's comments: the labels are plain text because /about was cut (Gleb, 2026-10-25); the rings render only as the track nears the viewport because Home's HTML was too heavy for a phone (Gleb, 2026-10-26).

# Archive (superseded; never build from this)
- MOTION_SCRIPT section 6 L641 to L643 (superseded by the 2026-10-25 cut of /about): "Full variant (/about): a node expands to its paragraph on click or Enter (layout animation); the portrait sits at the right end and stays sticky beside the three sections. Teaser: no portrait, `Read the full story →`."
