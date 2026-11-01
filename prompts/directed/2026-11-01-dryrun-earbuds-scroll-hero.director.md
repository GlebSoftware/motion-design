# Earbuds scroll hero (dry run): director prompt v1

> TYPE: web  ·  SCOPE (web): section
> MODULES (web): scroll-scene, 3d-hero, text-reveal
> STATUS: draft  ·  MODE: AUTONOMOUS  ·  Updated 2026-11-01
> PROJECT: standalone (no earbuds site found on this machine; Q1)  ·  THIS FILE: C:/Users/alikh/Desktop/Vibecoding/motion-design/prompts/directed/2026-11-01-dryrun-earbuds-scroll-hero.director.md  ·  GALLERY: not saved yet
> Gleb edits Part A. Part B is direction: the builder may tune it and reports every change in Part C.
> Builder: the motion-design skill. It never adds copy, facts, scenes or components that this file does not name.

## Revisions (newest first)
- v1 2026-11-01: written from a voice ramble; batches 1 and 2 unanswered (Gleb away), defaults in use. Dry run of the motion-director skill.

# Part A. Decide

## A1. What Gleb asked for
> "ok so the earbuds landing page, the case is sitting there closed and when you start scrolling it opens, the buds float up and turn toward you, then like three things pop up, battery, noise cancelling, fit, then it settles and you scroll into the specs. like Apple but not cheesy. has to work on phones. use our colors. smooth scrolling would be nice. don't make it slow, people need to get to buy fast." (voice, 2026-11-01)
Answers: none (Gleb away; MODE AUTONOMOUS; every open slot carries its default in A7).
In one line: a pinned scroll hero: the case opens under the visitor's scroll, the buds rise and turn, three captions land in three holds, the specs follow, Buy never leaves the screen. Full ramble: Receipts.

## A2. Goal
Within three trackpad swipes a visitor watches the case open, the buds rise and three captions land, with Buy one tap away from first paint to the specs.
First 3 s of motion are about: the closed case catching one studio glint while the camera settles.
Success test: H04, H06 and H08 each show one caption settled in its hold at desk1536; every landing in landings.json
sits in a hold; perf.mjs --scroll --device desk1536 passes the always-web frame rule.

## A3. Output
| Key | Value |
|---|---|
| Placement | the earbuds site, route /, the hero section (repo unknown: Q1); above the fold; the specs section follows |
| Trigger and repeat | scroll-scrub through FOLLOW from the first scroll; the canvas intro plays once per page load; captions trigger on every hold entry, both directions |
| Stack | Fixed: none until Q1. Prototype: one HTML file, three 0.186.1 and motion 14.6.0 from jsDelivr, pinned in an importmap. Suggested at integration: the repo's stack (R3F 9 with drei when the repo has them); no GSAP, no Lenis |
| Tokens | one TOKENS block in the prototype (B2, B3, the SCROLL MAP, the poses); at integration the repo's tokens file plus a stage.ts; no inline numbers |
| Devices | desk1536@1.25 (Gleb's Surface Pro 9, Iris Xe, primary) · desk1920@1 · phone390@3 · WebKit smoke yes (pin, lvh, WebGL) |
| Prototype → integration | Prototype at $LIB/out/dryrun-earbuds-scroll-hero/index.html with poster.webp and plate-a/b/c.webp beside it; integration only after Q1. Works only in that folder |
| Speed caps | copy readable at first paint (no copy intro); no loader; three captions within 3 swipes of 311 px; the specs heading by swipe 5 (phones: flick 3, 750 px each); Buy visible at every scroll position |
| Lab mode | yes: renderAt maps t to the intro, u and r (C1 LAB) for QA stills and a later film |

## A4. Copy
| ID | Text (verbatim) | Status | Source | Where |
|---|---|---|---|---|
| D1 | Earbuds | PLACEHOLDER (the product name, Q2) | Gleb's word in the ramble | C1 H1, C2 wordmark |
| D2 | Buy | DRAFT | ramble: "people need to get to buy fast" | C2 button |
| D3 | Battery | DRAFT | ramble | C1 caption 01 |
| D4 | Noise cancelling | DRAFT | ramble | C1 caption 02 |
| D5 | Fit | DRAFT | ramble | C1 caption 03 |
| D6 | 01 / 03 · 02 / 03 · 03 / 03 | DRAFT (caption eyebrows) | director | C1 captions |
| D7 | Specs | DRAFT (stand-in heading) | ramble: "you scroll into the specs" | C3 |
Copy rules in force: no project CLAUDE.md found (Q1); no U+2013/U+2014; sentence case, no trailing periods; no lead line or tagline until the site's copy arrives.

## A5. Facts and disclosure
| ID | Claim | Source | Status | Used in |
|---|---|---|---|---|
| F1 | battery life in hours, with and without the case | Gleb (Q3) | TO CONFIRM (default: not shown; caption 01 reads D3 only) | C1 caption 01, second line |
| F2 | what the noise cancelling does | Gleb (Q3) | TO CONFIRM (default: not shown) | C1 caption 02, second line |
| F3 | the fit claim (tip sizes) | Gleb (Q3) | TO CONFIRM (default: not shown) | C1 caption 03, second line |
Data-bound counts: none.
Disclosure: Named the product (D1, once Q2 spells it) · Anonymized nothing · Withheld price · Never shown: ratings, reviews, competitor names, Apple's name, marks or product shapes.

## A6. Assets
| Asset | Path | License / owner | Use | Status |
|---|---|---|---|---|
| Case and buds | none: primitives from B2 MODEL, sized from $LIB/reference/opus-5-motion-lab.md (the lab's earbuds brief) | own geometry | the C1 stage | PLACEHOLDER (Q5) |
| Palette | the three-studio template TOKENS plus a muted and a corner tone | own | B2 | PLACEHOLDER ("use our colors": Q1, Q5) |
| Logo | none; D1 set in Geist stands in, nothing is drawn | the brand | C2 | PLACEHOLDER (Q2) |
| Geist, Geist Mono | Google Fonts | OFL | all text | OK |
| poster.webp, plate-a/b/c.webp | --gpu stills of the prototype, converted with the lab's ffmpeg | own | frame 0, reduced, fallback | to make |
Logos are never redrawn. Product UI is rebuilt from tokens; screenshots of it stay out. Fonts without a license file in
the repo are swapped to Geist. Missing assets are PLACEHOLDER.

## A7. Open questions
| Q | Question | Blocks | Default if unanswered |
|---|---|---|---|
| Q1 | Which folder holds the earbuds site? | stack, tokens, the site's H1 and lead, its copy rules, integration | standalone prototype on the B2 placeholder palette; integration waits |
| Q2 | The product name, spelled? | D1; shipping the site | "Earbuds" in Geist |
| Q3 | The three caption lines, with their numbers and a source? | F1 to F3 | labels only: D3, D4, D5 |
| Q4 | Where does Buy point? | the C2 link | the anchor #buy |
| Q5 | A 3D file of the case and buds, or real measurements and colors? | the stage's likeness; B2 | B2 MODEL primitives on the template palette; poster and plates re-render when it arrives |

## A8. Decisions the director made
| # | Decision | Why (quote, rule or evidence) | To change it, edit |
|---|---|---|---|
| 1 | TYPE web, SCOPE section; no promo film now | "landing page"; no ad words in the ramble | header, A3 |
| 2 | scroll scrubs the stage; captions trigger on hold entry | "when you start scrolling it opens", "like Apple" (lexicon: scrub); text never moves while read | C1 TRIGGER, STATES |
| 3 | native scroll with the scene on FOLLOW; no Lenis (batch 1 question 2, unanswered) | "smooth scrolling would be nice" against "don't make it slow" | B3 FOLLOW, C1 INPUT |
| 4 | no copy intro: the H1 is painted at first paint and never moves; one glint and a 1.0 s camera settle are the intro | "don't make it slow"; LCP at first paint | C1 STATES intro |
| 5 | one Buy, in a sticky bar from first paint; no hero CTA | "people need to get to buy fast"; a second Buy competes with the stage | C2 |
| 6 | each hold shows the part its caption names: buds over their wells (battery), the stem's outer face (noise cancelling), the tips (fit) | the subject is the point | C1 STATES |
| 7 | phones: same choreography on tier C, own split, P 1600 px; captions stack as three rows | "has to work on phones"; flick 1 crosses HOLD A in about 0.55 s | C1 SCROLL MAP, STATES |
| 8 | the case closes on release; ambient opens on input and stops 5 s after the last | one object read as a loop; WCAG 2.2.2 with no pause control | C1 STATES, PERF |
| 9 | CALM tokens (B3); turntable, glow, bloom and particles banned | "like Apple but not cheesy" | B3, B8 |
PARKED: a 30 s promo film on the same lab mode (TYPE both), once the site ships.

# Part B. Direct

## B1. Concept
CONCEPT: the case is the stage: one object opens, presents its buds, turns them, and closes again. CENTRAL RULE: every
move is the product's own mechanism (the lid's hinge, the buds lifting from their wells, the buds turning on their
stems); the camera moves only between holds; nothing else enters the frame.
OBJECTS: the case, its lid, two buds. CARRIER: the buds (they rise in M1, hold through three captions, reseat on release).

## B2. Look
Palette (from the three-studio template TOKENS, PLACEHOLDER until Q1 or Q5): ground #F0EDE8, ink #1C1B1A, muted #5E5A53, corner #DEDAD3 (the backdrop's corners, dithered), accent #FF5A1F (only on: the case's inner deck and the Buy button fill). No other hues.
Contrast (computed): ink #1C1B1A on ground #F0EDE8 14.73:1 · muted #5E5A53 on ground #F0EDE8 5.87:1 · ink #1C1B1A on corner #DEDAD3 12.35:1 · muted #5E5A53 on corner #DEDAD3 4.92:1 · ink #1C1B1A on accent #FF5A1F 5.52:1 (the Buy label).
The accent carries no text against the ground (2.67:1), and white against the accent measures 3.12:1, so the Buy label is ink.
Type: H1 Geist 600 clamp(44px, 6vw, 88px), tracking -0.04 em; caption labels Geist 500 32/38 desktop and 24/30
phones; eyebrows Geist Mono 500 12/16 uppercase, +0.16 em, tabular figures; Buy Geist 600 15/20; minimum reading
size 16 px (12 px only for the uppercase mono eyebrows).
Shape and texture: radius 12 px on the Buy button; shadow none on the DOM (the contact shadow lives in 3D); grain none;
gradients: only the backdrop's radial from the ground to the corners, dithered.
MODEL (1 unit = 1 cm; PLACEHOLDER geometry from the lab's earbuds brief and its review rounds 1 to 3): case 6.0 x 4.6 x
2.2, edge radius 1.0, split 3.3 above the base with a 0.06 bevel; lid hinged on the back edge, opening 0 to 100
degrees, hollowed (0.16 rim, 0.62 deep cavity, 0.22 fillet); inside, the accent deck with two elliptical wells, floors
0.5 above the base, edges rounded 0.07. Buds: an ellipsoid head 1.6 x 1.5 x 1.5 with a short nozzle and a flattened
silicone tip; a 1.6 oval stem on the outer side ending in a chrome cap; the grille is a slim slot on the stem (a round
grille read as an eye). Faces: the outer face carries the stem and grille slot, the inner face the tip. Seated heads
sit flush with the deck. Never change: proportions, the hinge axis, the deck as the only accent surface.
Materials: ceramic #F4F1EC (roughness 0.38, clearcoat 0.35, clearcoat roughness 0.08); chrome (metalness 1, roughness
0.05); the deck in the accent (roughness 0.7, specular 0.3); tips #E4E0DA.
Lights: key #FFF4E8 3.0 at (-7, 12, 8); fill #E8EEF5 0.6 low right; rim #FFFFFF 4.0 at (2, 8, -12); PMREM
RoomEnvironment 0.04; contact shadow 0.55; NeutralToneMapping, exposure 0.9; the backdrop pixel matched to the ground
by measurement.

## B3. Motion tokens
| Token | Value | Used for |
|---|---|---|
| EASE.enter | cubic-bezier(0.22, 1, 0.36, 1), 0.5 s | the specs heading |
| EASE.expo | cubic-bezier(0.16, 1, 0.3, 1), 0.5 s | caption reveals |
| EASE.move | cubic-bezier(0.76, 0, 0.24, 1) | camera, scrubbed moves, the canvas crossfade (0.4 s) |
| EASE.exit | cubic-bezier(0.7, 0, 0.84, 0), 0.24 s | captions out |
| EASE.seat | cubic-bezier(0.65, 0, 0.35, 1) | the buds descending on release |
| EASE.shut | cubic-bezier(0.32, 0, 0.67, 0) | the lid shutting on release |
| STAGGER.caption | 0.12 s | eyebrow, then label |
| FEEDBACK | 0.15 s opacity tween | the Buy hover and focus underline |
| SPRING.touch | visualDuration 0.25, bounce 0.2 | the Buy press (scale 0.97) |
| FOLLOW | critically damped, zeta 1, 3.5 Hz; settled when abs(Δu) is under 1e-4 | the scene reads scroll through it |
| PARALLAX | critically damped, zeta 1, 1.2 Hz; offset up to (0.2, 0.1) units | the camera target, fine pointers only |
| PUSH | camera distance 2 percent closer across each hold | holds |
| FLOAT | 0.05 units on a 4 s sine | ambient, while AMBIENT is open |
| AMBIENT | opens on scroll or pointer input, closes 3.5 s after the last, settles over 1.5 s | the 5 s rule |
Rules: one hero per viewport; secondaries at 50 to 70 percent of its travel, 100 to 200 ms later; ambient under 5
percent; opacity and color never spring; text never overshoots; the camera settles slower than its subject; a scrubbed
value never springs (its overshoot lives in keyframes).
CAMERA: fov 30; elevation 12 degrees, 12 to 19 on M2, never overhead; azimuth 34 to 28 degrees on the intro and 28 to
-20 on M2; distance 21 to 20.2 on the intro and 20.2 to 16 on M1; target height 2.3 to 4.2 on M1; every stop at zero
velocity; never parked (PUSH in holds, a 1 degree azimuth drift on a 14 s sine while AMBIENT is open).

## B4. Timeline
Components in page order: C1 ScrollHero, C2 Buy bar, C3 Specs entrance. Every number comes from B2, B3 and the C1
SCROLL MAP, kept in the prototype's TOKENS block.

## C1. ScrollHero (owner: #hero in the prototype's index.html; the repo's hero files after Q1)
TRIGGER.  load (the canvas intro, once per page load), then scroll-scrub through FOLLOW; captions trigger on hold entry.
FRAME.    Section height calc(100lvh + P); a sticky 100lvh stage; the C2 bar overlays its top and the canvas starts
  below the bar. Desktop: the copy column on the left 40 percent (from 8vw), the H1 at 15lvh, the caption slot at 50
  percent; the canvas on the right 60 percent. Phones: the H1 and the caption rows on top (to 38lvh), the canvas below
  (lens shift 0, -0.36). C3 follows directly below at z 1, with no overlap.
SCROLL MAP. Desktop P = clamp(1180px, 140lvh, 1240px); phones P = clamp(1600px, 150lvh, 1640px), which rests at 1600 px
  because flicks are measured in px. u = (scrollY - top) / P; release r over 0.5 × 100lvh desktop, 1 × 100lvh phones.
  | u desktop | u phone | segment | px @1536x864 (P 1210) | px @1920x1080 (P 1240) | px @390x844 (P 1600) |
  |---|---|---|---|---|---|
  | 0.00 to 0.03 | 0.00 to 0.03 | anticipation | 0 to 36 | 0 to 37 | 0 to 48 |
  | 0.03 to 0.17 | 0.03 to 0.14 | M1: the lid opens, the buds rise | 36 to 206 | 37 to 211 | 48 to 224 |
  | 0.17 to 0.36 | 0.14 to 0.36 | HOLD A, caption 01 | 206 to 436 | 211 to 446 | 224 to 576 |
  | 0.36 to 0.45 | 0.36 to 0.42 | M2: the camera orbits to the outer face | 436 to 545 | 446 to 558 | 576 to 672 |
  | 0.45 to 0.62 | 0.42 to 0.62 | HOLD B, caption 02 | 545 to 750 | 558 to 769 | 672 to 992 |
  | 0.62 to 0.70 | 0.62 to 0.68 | M3: the buds turn to show the tips | 750 to 847 | 769 to 868 | 992 to 1088 |
  | 0.70 to 1.00 | 0.68 to 1.00 | HOLD C, caption 03 (the longest) | 847 to 1210 | 868 to 1240 | 1088 to 1600 |
  | r 0 to 1 | r 0 to 1 | release: the buds reseat, the lid shuts | 1210 to 1642 | 1240 to 1780 | 1600 to 2444 |
  Desktop landings (311, 622, 933 px) fall in HOLD A, B, C: @1536 u 0.257, 0.514, 0.771 (105, 78, 86 px past the
  previous move); @1920 u 0.251, 0.502, 0.752 (100, 64, 65 px); at the 1180 px floor (842 px tall or less) 91 px or more.
  Phone landings (750, 1500 px): u 0.469 in HOLD B (78 px past M2); u 0.938 in HOLD C (184 px before the release moves
  at r 0.10). Flick 1 crosses HOLD A in about 0.55 s (iOS momentum, velocity × 0.998 per ms), so phone captions stack.
  The specs heading is in view by the 5th desktop swipe (1555 px, r 0.80 at 1536x864) and the 3rd phone flick.
STATES.   Intro (s from the first canvas frame): the canvas crossfades over poster.webp in 0.4 s on EASE.move (the
  poster, the closed case at rest behind the DOM H1, is frame 0 and holds the slot until then); 0.15 to 0.75 s one studio
  glint sweeps the lid (environment rotation 0.15 turn); the camera settles from 0 to 1.0 s on EASE.move (CAMERA).
  The H1 is painted at first paint and never moves.
  Anticipation: the lid presses 1.5 degrees shut; the case squashes to scaleY 0.98 (xz 1/sqrt(sy)).
  M1: the lid opens 0 to 100 degrees on keyframes 0, 103, 100 at 0, 0.8, 1; the buds rise 4.0 units from their wells,
  the right first, the left 0.02 u later; from 40 percent of the rise each tilts 14 degrees outward and turns its outer
  face 35 degrees to the camera; camera distance and target height on EASE.move (CAMERA).
  HOLD A (battery): the buds hover above their open wells; PUSH; FLOAT while AMBIENT is open.
  M2: the camera orbits on EASE.move (CAMERA) and lands at zero velocity square to the outer faces.
  HOLD B (noise cancelling): PUSH; one glint crosses the stems' chrome caps per hold entry.
  M3: the buds turn 180 degrees about their stems on EASE.move, the right first, the left 0.02 u later; the inner faces
  come round to the camera.
  HOLD C (fit): the tips face the camera; PUSH; the longest hold.
  Release (the stage unpins at u 1 and scrolls up natively; C3 enters from the bottom at r 0): r 0.10 to 0.55 the buds
  descend into their wells on EASE.seat with a 0.05-unit magnetic dip; r 0.55 to 0.80 the lid shuts on EASE.shut with
  a 3 degree bounce in its keyframes and the case recoils 1.5 percent; the closed case leaves last; the canvas parks
  once 50 percent out of view.
  Captions, desktop: one DOM slot in the copy column, top 50 percent, 380 px wide. On hold entry (+0.01 u) the D6
  eyebrow and the label rise through line masks on EASE.expo, STAGGER.caption apart; on hold exit they leave on
  EASE.exit. A caption names the hold on screen.
  Captions, phones: three fixed rows under the H1, eyebrow and label on one line. A row rises in on its hold's entry
  and stays; the current row is ink, passed rows muted; rows ahead stay hidden (no empty boxes); scrolling back up
  hides them in reverse.
INPUT.    Native scroll; FOLLOW eases the scene behind it. Fine pointers only: the camera target shifts on PARALLAX. No
  orbit controls and no drag: scroll owns the camera. No Lenis, no scroll-snap, no preventDefault on wheel or touch;
  keyboard scroll, anchors and find-in-page keep working.
MOBILE.   Tier C (under 768 px): the phone split and P, DPR cap 1.5, phone poses (distance × 1.5), the contact shadow
  only (no shadow map). The stage is sized in lvh; a resize that changes neither the canvas size, the DPR nor the
  section height is ignored (URL bar).
REDUCED.  No pin (section 100lvh), no canvas, no intro: poster.webp with the H1, then plate-a/b/c.webp (stills at u
  0.265, 0.535 and 0.85; 1200x750 CSS px at 2x, WebP q78, 90 KB or less each, lazy) stacked with their captions;
  100 ms crossfades only.
FALLBACK. No WebGL2, a failed or a lost context: the reduced layout in place; on restore, rebuild and resume. No JS:
  the poster, the H1 and the three captions as static text.
A11Y.     The canvas is aria-hidden; the H1 and all three captions are DOM text in reading order from first paint (the
  reveal is visual only); the copy column sits on the ground (B2 pairs).
PERF.     Primitives (0 KB of geometry); the stage chunk loads after first paint on idle (600 ms timeout; a plain
  timeout where requestIdleCallback is missing); shaders through renderer.compileAsync; frames only while the intro
  runs, FOLLOW is unsettled, a fade runs or AMBIENT is open (30 fps); 0 fps off screen and in a hidden tab. DPR
  [1, 1.5]; step-down after 30 frames when p75 over 60 active frames passes 25 ms, applied at a hold: desktop DPR 1.5,
  1.25, 1.0, then the environment map 256 to 128; phones 1.5, 1.0, 0.75. No allocations per frame; scroll read into a ref.
NEVER.    The H1 never moves; no turntable spin; no text in 3D; the camera never exactly overhead; captions never scrubbed.
LAB.      renderAt(t): t 0 to 1.0 s plays the intro; t 2.0 to 12.0 s sets u = (t - 2.0) / 10; t 12.0 to 15.0 s sets
  r = (t - 12.0) / 3; ?u= and ?r= jump; ?tier=phone, ?reduced=1 and ?nostep=1 for QA; captions set without transitions.
QA.       H01 to H13 (B9).

## C2. Buy bar (owner: the prototype's header; the site's header after Q1)
TRIGGER.  none for position (static from first paint); hover, focus-visible and press on the button.
FRAME.    A sticky bar, 64 px tall on desktop and 56 px on phones, above the stage; the D1 wordmark on the left, the D2
  button on the right (44 px tall, the accent fill, an ink label).
STATES.   Rest. Hover and focus-visible: a 2 px ink underline under the label on FEEDBACK. Press: scale on
  SPRING.touch; feedback starts within 150 ms.
INPUT.    Pointer, Enter and Space; hover sits behind (hover: hover) and (pointer: fine); touch gets the press only.
REDUCED.  No scale; the underline only.
A11Y.     A link named "Buy" to the Q4 destination; focus ring 2 px ink, offset 2 px; target 44x44 px or larger.
NEVER.    The bar and the button never move or hide; PUSH and FOLLOW never reach them.
QA.       H01, H10 (in place); hover, focus-visible and pressed stills at desk1536.

## C3. Specs entrance (owner: the prototype's #specs stand-in; the site's specs section after Q1)
TRIGGER.  in view at 20 percent, once.
FRAME.    The section after the hero, 100lvh on the ground in the prototype, directly below the C1 section at z 1.
STATES.   The D7 heading rises 16 px on EASE.enter; the site's spec rows enter still.
REDUCED.  Static.
QA.       H11.

## B5. Sound
none.

## B6. Versions, devices and fallbacks
Devices: desk1536@1.25 (primary), desk1920@1, phone390@3; one WebKit smoke (pin, lvh, WebGL). Tiers: A on desktop; C
under 768 px (C1 MOBILE); S for reduced motion, no WebGL2, a failed or lost context (C1 REDUCED, FALLBACK). Frame 0 on
every tier: poster.webp with the DOM H1. Reduced twins: C1 REDUCED; C2 and C3 REDUCED. The a11y floor:
$LIB/prompts/always-web.md.

## B7. Budget
Performance (web): $LIB/prompts/always-web.md budgets, overrides: geometry 0 KB (primitives); the stage chunk size is
reported in C5.
Machine at writing (status.mjs, 2026-11-01): disk 15.2 GB free, RAM 1.4 GB free, commit headroom 2.0 GB, pagefile 15.3
GB: heavy RED. Every still, the poster and the plates of this piece need --gpu, so the builder writes the code and the
JSON files, then asks Gleb before the first heavy step.
```
BUDGET (16 GB RAM shared with Iris Xe, small SSD)
Deliverables now: the standalone prototype with its lab mode, poster.webp and plates a/b/c; integration after Q1
Render: no MP4; previews = named stills on one labeled sheet per device; no PNG frame folders
Engine/site: site effect: prototype standalone (no dev server); dev server only for integration; QA on a production build
Light steps: stills.json and landings.json from this file (no browser)
Heavy steps: every still, audit and plate (--gpu), perf.mjs, next build, the dev server; one at a time under the lab lock; never --force
Check: node "$LIB/lab/status.mjs" --class heavy before each heavy step (exit 0 green, 1 amber, 2 red)
Stop and ask if: before a heavy step disk < 12 GB, RAM < 2 GB free, commit headroom < 5 GB or pagefile > 14 GB;
                 at any time disk < 8 GB or RAM < 1 GB; a step would keep > 2 GB of frames
Cleanup: superseded stills and sheets; keep poster, plates, perf.json, final sheets. out/ is disposable: the prototype
         moves to the gallery at save, and the lab's out/ sweep (--yes) waits until then
```

## B8. Banned
Everything in $LIB/prompts/ban-list.md, plus:
- (hard) copy beyond A4; any number beyond F1 to F3; a lead line or tagline from the director
- (hard) Apple's name, marks, product shapes or page layouts ("like Apple" borrows the method: one object, studio light, scroll-driven holds)
- (hard) an empty box or bar where a missing fact line would go
- (default) turntable spins, glow, bloom, particles, lens flares, a dark-space ground, floating 3D text
- (default) scroll-snap, Lenis, preventDefault on wheel or touch
- (default) captions that change before their hold; a hero CTA beside the bar's Buy

## B9. QA
Gate (MODE AUTONOMOUS: no stop; the builder reviews this set first): the C1 scroll map + H01, H02, H04, H06, H08 and
H10 on one labeled sheet per device, from the prototype, before any integration.
| ID | When (f, t, u, vh or state) | Device or aspect | The viewer should see |
|---|---|---|---|
| H01 | t 0 | desk1536, phone390 | the poster: the closed case at rest, the H1 painted, Buy in the bar, no blank canvas |
| H02 | t 0.45 s | desk1536 | the glint mid-lid; the H1 unchanged |
| H03 | u 0.10 | desk1536 | the lid about 60 degrees open, the right bud ahead of the left |
| H04 | u 0.265 | desk1536, desk1920 | the buds above the open wells facing the camera, caption 01 settled |
| H05 | u 0.405 | desk1536 | the camera mid-orbit, no caption |
| H06 | u 0.535 | desk1536, desk1920 | the stems' outer face with the grille slots, caption 02 |
| H07 | u 0.66 | desk1536 | the buds mid-turn |
| H08 | u 0.85 | desk1536, desk1920 | the tips facing the camera, caption 03 |
| H09 | r 0.45 | desk1536 | the buds seating as the stage rises, the specs' top in the lower third |
| H10 | r 1.0 | desk1536, phone390 | the closed case leaving the top half, the specs heading in view, Buy in the bar |
| H11 | state: specs 30 percent in view | desk1536 | the D7 heading settled |
| H12 | u 0.469 | phone390 | flick 1: the outer face; row 01 muted, row 02 ink |
| H13 | u 0.938 | phone390 | flick 2: the tips; rows 01 and 02 muted, row 03 ink |
Reduced set: H01, H04, H06 and H08 with ?reduced=1 show the poster and the plates.
Checks: always-web.md acceptance tests 1 to 14 at desk1536, desk1920, phone390 and reduced; stills.json from this table
(u becomes t = 2.0 + 10u and r becomes t = 12.0 + 3r through C1 LAB); landings.json from the C1 landings (test 4).
Acceptance: the always-web budgets with no overrides: p99 ≤ max(17.5 ms, control p99 + 1 ms) over the scripted 311 px
swipe run on Iris Xe; 0 frames in 5 s of idle after AMBIENT closes; LCP = the H1; the first 3D frame within 600 ms of
FCP; every B2 pair holds 4.5:1 on every still.

## B10. Start
Use the motion-design skill with this file. Read $LIB/CATALOG.md, motion-design's references/web-effects.md, engines.md
(three r186 traps), numbers.md and machine.md, and $LIB/reference/opus-5-motion-lab.md (the earbuds brief and its four
review rounds). Start from $LIB/templates/dual-mode (drawFrame, renderAt, the live loop, FOLLOW, the poster as frame 0,
the reduced twin) with $LIB/templates/three-studio's renderer, lights, PMREM, contact shadow and three 0.186.1
importmap. Build in $LIB/out/dryrun-earbuds-scroll-hero/; integrate into the repo Q1 names after the gate set is
reviewed. Tokens live in the prototype's TOKENS block; no inline numbers. Then review 2 to 4 rounds. The PLACEHOLDER
rows (D1, the palette, MODEL) block shipping the site; the gallery save (--kind web, this file as prompt.md, pushed
once the PII scan reports no hits) waits for Gleb's answers to Q1 to Q5.

# Part C. Build log
Empty until motion-design builds from this file (director-prompt.md section 8).

# Receipts
- 2026-11-01, voice, the ramble: "ok so the earbuds landing page, the case is sitting there closed and when you start scrolling it opens, the buds float up and turn toward you, then like three things pop up, battery, noise cancelling, fit, then it settles and you scroll into the specs. like Apple but not cheesy. has to work on phones. use our colors. smooth scrolling would be nice. don't make it slow, people need to get to buy fast."
- 2026-11-01, read-back as it would be spoken: "A scroll hero for your earbuds landing page. The case sits closed, and your scrolling opens it. The buds rise and turn to you, then battery, noise cancelling and fit land one at a time, and you scroll on into the specs. Calm studio light, no spinning, no glow. Phones get the same moves on a lighter setting, Buy stays on screen the whole way, and there's no sound."
- 2026-11-01, batch 1 as it would be spoken: "Two quick ones. One: where does the earbuds site live, a folder on this machine? Or I build it standalone first, on placeholder colors. Two: smooth scrolling as native scroll with the case easing behind it, or the Lenis library? Or I go native, which keeps it fast."
- 2026-11-01, batch 2 as it would be spoken (after re-reading the repo Q1 names): "Three more, about content. One: the three captions, word for word, with their numbers and where they come from? Or I show just Battery, Noise cancelling and Fit, with no numbers. Two: the product name, spelled, and where Buy points? Or I set Earbuds as a placeholder and point Buy at the page's buy section. Three: a 3D file of the case, or its real size and colors? Or I build it from simple shapes at the lab's earbuds measurements."
- 2026-11-01, batch 3: not asked; the ramble carries the hero idea (the case opening under the scroll).
- 2026-11-01: no answers. Gleb away (dry run): MODE AUTONOMOUS, every default in use.

# Archive (superseded; never build from this)
Nothing superseded yet.
