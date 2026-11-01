# Facets particle morph: director prompt v1

> TYPE: both  ·  SCOPE (web): section  ·  GENRE (video): short-animation
> MODULES (web): 3d-hero, scroll-scene, load-intro
> STATUS: saved  ·  MODE: AUTONOMOUS  ·  Updated 2026-11-01
> PROJECT: alikhver-com  ·  THIS FILE: gallery/2026-11-01-facets-particle-morph/prompt.md  ·  GALLERY: gallery/2026-11-01-facets-particle-morph
> Gleb edits Part A. Part B is direction: the builder may tune it and reports every change in Part C.
> Builder: the motion-design skill. It never adds copy, facts, scenes or components that this file does not name.
> Provenance: back-saved from alikhver-com `MOTION_SCRIPT.md` "HOME FACETS" L190 to L411 (structure L190 to L210, scroll map L212 to L228, forms L230 to L239, MATH rev 2 L241 to L268, morph L270 to L274, camera L276 to L290, intro L292 to L301, captions L339 to L346, release L348 to L357, tiers L359 to L364, performance L397 to L411) and the FACETS UPDATE (L30 to L39), from the approved prototype `qa/facets-proto/` (BRIEF.md rev 1, index.html, forms.mjs) and from the shipped engine `src/components/facets/`. Part B follows the code where the script is stale.

## Revisions (newest first)
- v1 2026-11-01: back-saved from HOME FACETS and the prototype of 2026-10-26; the map and value-surface forms (project data) replaced by one synthetic field, the site copy by sample copy, Michelangelus by Geist; three forms on a re-cut scroll map.

# Part A. Decide

## A1. What Gleb asked for
> Home "should be more just an emphasis on Gleb and who Gleb is and what he can do", with a 3D motion graphic that makes a visitor say "whoa ... as soon as they start scrolling" (text, 2026-10-26; BRIEF.md L16 to L19, MOTION_SCRIPT L30 to L31)
Follow-ups (2026-10-27, MOTION_SCRIPT): "a little longer, the MATH hold longest" (L200) · "phones get the animation" (L359) · "a bit cooler, more definite" (L241).
In one line: one sculpture of points writes a mark, re-forms into each side of the subject on native scroll, then pours into the work below. Full words: Receipts.

## A2. Goal
A visitor watches one sculpture of 32,768 points write a monogram, re-form into a colonnade and a field within three 311 px swipes, then pour into the card index.
First 3 s of motion are about: the monogram writing itself in 3D and locking flat at 1.45 s.
Success test: H03 is the exact flat monogram; swipes at 311, 622 and 933 px land in holds, each at least 60 px from a move (B4 table); audit determinism PASS.

## A3. Output
| Key | Value |
|---|---|
| Placement | a full-bleed hero section, first on the page; the card index follows it and receives the pour |
| Trigger and repeat | load (intro), then scroll-scrub; every visit; scrolling back reverses at the same thresholds |
| Stack | Fixed (demo): one HTML file, three.js 0.186.1 (importmap, pinned), GLSL ES 3.00. Site (reference): Next.js 15.5, React 19.3, raw WebGL2, a module worker, CSS Modules |
| Tokens | `TOKENS` block of index.html (POSE, WIN, PIN, ROLES, LAB); site: `nextjs/facets/engine.ts` |
| Devices | desk1536@1.25 · desk1920@1 · phone390@3 · WebKit smoke no |
| Prototype → integration | prototype `index.html` (this entry); integration reference `nextjs/facets/` |
| Speed caps | copy readable by 0.65 s; the field held by swipe 2 (622 px); the index in view by swipe 4 |
| Lab mode | yes: `renderAt(t)` maps t to intro, u or r (LAB line); `?lab=1` is the player preview |

| Key | Value |
|---|---|
| Canvas | 1536 x 864 (16:9); `--size 1920x1080` lays out the same scene larger |
| fps | 60 |
| Duration | 14.1 s = 846 frames (0 to 845) |
| Loop | no |
| Clock | no beat clock: LAB = 1.6 s intro, 8 s per u, 3 s release, 1.5 s end card |
| Engine | one self-contained HTML file, three.js 0.186.1; started from the approved prototype `qa/facets-proto/index.html` |
| Variants | `?cut=film` (no hero copy, bar, tags or card text; the form centered), `&tier=phone` (9:16), `?reduced=1` (the still) |
| Deliverables | none rendered: the HTML is the master. Primary deliverable: site |

## A4. Copy
| ID | Text (verbatim) | Status | Source | Where |
|---|---|---|---|---|
| D1 | Sample studio, portfolio 2026 · Sample Studio | DRAFT | sample (back-save) | eyebrow (caps in CSS) · H1 and top bar |
| D2 | One sculpture of points writes the mark, re-forms into each side of the work as you scroll, and then pours into the index below. | DRAFT | sample | lead |
| D3 | See the work · Get in touch | DRAFT | sample | buttons |
| D4 | 01 Form · Columns drawn as an engraving. | DRAFT | sample | caption 01 |
| D5 | 02 Field · A field with a crease. | DRAFT | sample | caption 02 |
| D6 | X 0 · X 0.5 · X 1 · T 0 · Crease, T 0.5 · T 1 · Trace | DRAFT | sample | field tags (site only) |
| D7 | Index · Exhibit A to F · sample titles and summaries | DRAFT | sample | card index (site only) |
Copy rules in force: alikhver-com CLAUDE.md (no U+2013/U+2014, no "X, not Y", no hedges); 7 words or fewer per film shot. The shipped hero copy stays in the project.

## A5. Facts and disclosure
| ID | Claim | Source | Status | Used in |
|---|---|---|---|---|
| X1 | the site's map form: [client] points, counts and coverage | `public/terrain/points.json` (project) | EXCLUDED | never |
| X2 | the site's value surface, its axis values and tags | `public/paper/*.json` (project) | EXCLUDED | never |
| X3 | the shipped hero copy (name, school, links) | `src/content/site.ts` (project) | EXCLUDED | never |
Data-bound counts: none (every form is procedural and seeded).
Disclosure: Named the GA monogram (Gleb's own public mark) · Anonymized as sample studio copy · Withheld X1 to X3 · Never shown [client] data, [figure].

## A6. Assets
| Asset | Path | License / owner | Use | Status |
|---|---|---|---|---|
| GA monogram | `buildMark` and the poster SVG in index.html | Gleb's own public mark | the first form | OK as the sample; swap for any mark |
| Geist 600, 700 · Inter 400 to 600 · JetBrains Mono 400, 500 | Google Fonts | OFL | display (the site's Michelangelus has no license file) · body · labels | OK |
| three.js 0.186.1 | jsDelivr | MIT | the demo's GL host | OK |

## A7. Open questions
| Q | Question | Blocks | Default if unanswered |
|---|---|---|---|
| Q1 | A score for the film? | nothing | none: a silent film |

## A8. Decisions the director made
| # | Decision | Why (quote, rule or evidence) | To change it, edit |
|---|---|---|---|
| 1 | Three forms: MARK, FORM (the colonnade), FIELD (a synthetic surface) | X1 and X2 are project data; the colonnade is procedural | `buildAll` in index.html |
| 2 | Forms built in the page from seeded builders, no data file | the prototype's 3.8 MB data file held X1 and X2; the build takes 0.22 s | FORMS block |
| 3 | Pin P = min(1.15 vh, 1000 px), split re-cut for two morphs | 311 px swipes land in holds with three forms | `PIN`, `WIN`, `cameraPose` |
| 4 | The field takes the site's rev 2 palette | "a bit cooler, more definite" (2026-10-27) | `ROLES` 8 to 12, `FIELD_MID` |
| 5 | Live ambient stops 5 s after the last input | always-web 2.2.2: no pause control here | `AMBIENT` |
| 6 | A film cut: the hero copy, bar, tags and card text hidden, the form centered, a 1.5 s end card | 7 words per film shot; the copy column had 34 words | `?cut=film` CSS, `FILM`, `MOTION.duration` |
PARKED: a third generic form (a network of points); the idle spin, the hold sweep, the step-down ladder and MATH rev 2's mesh and contours (in `nextjs/facets/`); a 9:16 render.

# Part B. Direct

## B1. Concept
CONCEPT: one sculpture of points is the subject: it writes the mark, becomes each side of the work, then becomes the work's index. CENTRAL RULE: every move is a re-forming of the same points; nothing appears that belongs to no form.
OBJECTS: the points (32,768; phones 8,192), the forms they make, the card index. CARRIER: the points (they carry every handoff; no cuts).

## B2. Look
Palette (the site's theater tokens): ground #0B1B2E, ink #E8EEF4, accent #5AA3D6 (only on: caption labels, the primary button, the field's mid ramp), neutral #9FB3C8. No other hues.
Ground radial: #10243E to the ground, 60vmax at 68 percent across, 52 percent down; construction #1F3A5A.
Index zone (the site's snow tokens): snow #F7F9FB, page-ink #16283B, page-muted #46607A, summit #1B4F7E.
Point inks by role (theater low to high, snow, size px): mark #E8EEF4 1.7; construction #1B4B70 1.1; colonnade stipple #1F3A5A to #E8EEF4 1.6, lines #E8EEF4 1.4; field fill #1B4F7E to #5AA3D6 to #CFE3FF by value, times a baked Lambert tone 0.35 to 1.0, 1.6; trace #E8EEF4 2.4; crease #7DB8E1 2.8 (the brightest, thickest line); floor #4E5F73 1.1; front edge #9FB3C8 1.4; below the stage edge every point takes its snow ink.
Contrast (computed): ink #E8EEF4 on #0B1B2E 14.84:1, on #10243E 13.37:1; muted #9FB3C8 on #0B1B2E 8.06:1, on #10243E 7.26:1; accent #5AA3D6 on #0B1B2E 6.32:1, on #10243E 5.69:1; button label #0B1B2E on #5AA3D6 6.32:1; page-ink #16283B on #F7F9FB 14.2:1; page-muted #46607A on #F7F9FB 6.19:1; summit #1B4F7E on #FFFFFF 8.51:1.
Type: eyebrow JetBrains Mono 500 12/16 caps, tracking 0.12 em; H1 Geist 700 72/80 (phones 44/48), tracking -0.03 em; lead Inter 400 22/32 (17/26); caption label Mono 500 12/16 caps; caption line Inter 400 15/22 (14/20); tags Mono 400 11/16 caps; minimum reading size 11 px (tags).
Shape and texture: radius 8 px buttons, 10 px cards, 6 px covers; shadow none; grain none; gradients: the stage ground only.
MODEL: world units, fov 30. MARK: hexagon R 2.0, stroke width 0.18, written as a cube seen down its body diagonal so the lock camera (r 16 on +z) sees the flat mark exactly. FORM: a hexastyle Doric colonnade 5.7 x 3.8 x 2.1 (12 fluted columns with entasis, three steps, entablature, pediment at 13.5 degrees), stippled by a raking key 70 degrees off the hold camera (lit faces dense, shadow faces 3 percent). FIELD: 5.44 x 1.87 x 3.74; V(s, t) = 0.10 + 0.42 (1 - s)^2 + two Gaussian hills (0.42 at s 0.28, t 0.22; 0.62 at s 0.70, t 0.74) + 0.20 (1 - 0.55 s) behind the crease at t 0.5. Counts: lattice 24,108 (196 x 123, jitter 0.35 cell), crease stems 3,932, trace 2,106, floor 1,311, front edge 1,311.

## B3. Motion tokens
| Token | Value | Used for |
|---|---|---|
| enter | cubic-bezier(0.2, 0.8, 0.2, 1) | facet break, card face fill 0.30 s |
| exit | cubic-bezier(0.4, 0, 1, 1) | poster fade 0.24 s, particle fade 0.36 s |
| move | cubic-bezier(0.76, 0, 0.24, 1) (quart) | camera between poses |
| flight | ease-in-out-quart, closed form | each particle's morph |
| hold | cubic-bezier(0.37, 0, 0.63, 1) (sine) | hold push and orbit, ambient ramp |
| expo / inExpo | cubic-bezier(0.16, 1, 0.3, 1) / (0.7, 0, 0.84, 0) | copy rise 0.75 s, captions in 0.50 s, out 0.24 s |
| drop | spring zeta 0.8, 2 Hz (closed form) | each intro stroke point falls 0.6 units |
| stagger | spread 0.65 against a flight of 0.35 (d = min(0.65, 0.60 order + 0.05 seed)) | every morph and the pour |
| arc | quadratic bow toward the camera and its right, min(0.6, (0.06 + 0.10 seed) L), 2 percent at 1.5x; curl 0.12 (0 for points bound for a line) | morph paths |
| follow | critically damped, zeta 1, 3.5 Hz | the scene reads scroll |
| ambient | camera az 1.2 degrees on 14 s, el 0.6 on 11 s; each point drifts 0.005 units on 6 to 10 s | holds and the lock |
Rules: one hero per viewport (the points); opacity and color never spring; text never moves while read; the camera settles 0.02 u after its points.
CAMERA: fov 30, near 0.5, far 60, never above el 38. Lens shift (+0.36, 0) desktop, (0, -0.36) phones. Poses (az, el, r): intro start (-28, 14, 18.5); lock (0, 0, 16); FORM (-24 to -20, 12, 15.5 to 15.0); FIELD (28 to 34, 26, 16.2 to 15.8, target x -0.25); release az +6. Phones: r 28, 24, 29, 32.

## B4. Timeline

## C1. FacetsStage (owner: index.html; site: nextjs/facets/engine.ts)
TRIGGER.  load (intro clock from the first GL frame), then native scroll; every visit.
FRAME.    a section 100vh + P tall; two sticky 100vh layers (ground z 0, copy z 3) with a fixed full-viewport canvas between (z 2, pointer-events none); the index above the ground (z 1), so the pour crosses the stage edge onto the snow; the form centered at 68 percent of the width (phones: 68 percent of the height).
SCROLL MAP. P = min(1.15 vh, 1000 px); u = scrollY / P; release r = (scrollY - P) / 0.5 vh.
          | u desktop | segment | px @1536x864 (P 994) | px @1920x1080 (P 1000) |
          | 0 to 0.04 | facet break (camera only) | 0 to 40 | 0 to 40 |
          | 0.04 to 0.17 | M1 MARK to FORM | 40 to 169 | 40 to 170 |
          | 0.17 to 0.42 | hold FORM | 169 to 417 | 170 to 420 |
          | 0.42 to 0.55 | M2 FORM to FIELD | 417 to 547 | 420 to 550 |
          | 0.55 to 1 | hold FIELD (the longest) | 547 to 994 | 550 to 1,000 |
          | r 0.04 to 0.75 | release: the pour | 1,011 to 1,318 | 1,022 to 1,405 |
          | r 0.78 | handoff | 1,331 | 1,421 |
          Swipe landings at 1536 x 864: 311 px u 0.313 (FORM, 142 px after M1), 622 px u 0.626 (FIELD, 75 px after M2), 933 px u 0.939 (FIELD, 78 px before the pour). Phone 390 x 844 (P 971): a 750 px flick rests at u 0.773 (FIELD).
STATES / SHOTS. intro 0 to 1.6 s: the construction circle draws 0.05 to 0.70 s, the G 0.10 to 0.80 s, the A 0.55 to 1.00 s, the bar 0.90 to 1.15 s (expo), each point dropping on `drop`; the camera reaches the lock 0.20 to 1.45 s (move), breath r 16 to 15.7 over 1.45 to 2.60 s. Morphs: order by destination height (M1) and by destination -z (M2, front first), `stagger`, `flight`, `arc`; color crosses on smoothstep(0.35, 0.65, e); size x(1 + 0.3 sin pi e). Captions swap at m 0.60 behind line masks; tags in with caption 02, out as the pour starts. Release: the field's projected points mix to targets measured from the DOM (card A and B outlines 36 percent, cover lattices 50 percent at a pitch of 6 px or more, the rule 7, the six tabs 7), paired in 128 columns, order 0.80 x + 0.20 y, bow at most 64 px, curl 5 px. Handoff at r 0.78: faces fill (enter 0.30 s, B 80 ms later), points fade 0.12 s later (exit 0.36 s).
INPUT.    native scroll only (no scroll library, no snap, no preventDefault); buttons are real links.
MOBILE.   under 768 px: 8,192 points (a prefix of the same buffers), phone poses and lens shift, copy in the top 46 percent, release onto card A and the rule.
REDUCED.  no pin (100 vh), no canvas; the poster shows the complete mark at the lock.
FALLBACK. first paint is the construction poster at the lock position; no WebGL2: the reduced layout.
A11Y.     canvas aria-hidden with an sr-only text alternative; captions in an aria-live region; the H1 keeps its aria-label while its characters rise.
PERF.     one THREE.Points, one draw call, the morph in the vertex shader, uniforms only per frame; DPR cap 1.5; render on demand (intro, unsettled follower, handoff fade, ambient window); no layout reads per frame.
NEVER.    a point that belongs to no form; all points leaving together; text moving while read; the camera overhead.
LAB.      t 0 to 1.6 → intro, u 0; t 1.6 to 9.6 → u = (t - 1.6) / 8; t 9.6 to 12.6 → r = (t - 9.6) / 3; `?u=` and `?r=` freeze a scroll position.
QA.       H01 to H09, P01, R01.

#### CUES
| cue | site clock | film clock (12.6 s, no beat clock) | note |
|---|---|---|---|
| intro | 0 to 1.6 s from the first GL frame | 0.00 to 1.60 s | copy settled by 1.20 s |
| facet break | u 0 to 0.04 | 1.60 to 1.92 s | |
| M1 | u 0.04 to 0.17 | 1.92 to 2.96 s | caption 01 at m 0.60 |
| hold FORM | u 0.17 to 0.42 | 2.96 to 4.96 s | |
| M2 | u 0.42 to 0.55 | 4.96 to 6.00 s | caption 02 and tags at m 0.60 |
| hold FIELD | u 0.55 to 1 | 6.00 to 9.60 s | |
| pour | r 0.04 to 0.75 | 9.72 to 11.85 s | |
| handoff | r 0.78 | 11.94 to 12.42 s | |
| end card | (empty) | 12.60 to 14.10 s | film only: the landed index held |
The cue data is `LAB`, `WIN` and `HAND_AT` in index.html: one edit retimes the site and the film.

#### FILM SHOTS
Clock: no beat clock. Frames are derived: frame = round(t x 60).
| # | Seconds | Frames | Hero move (tokens) | On screen (IDs) | Hands off by | Sound |
|---|---|---|---|---|---|---|
| S1 WRITE | 0.00 to 1.45 | 0 to 86 | the mark writes in 3D (drop), the camera swings onto the lock (move) | none | locks flat | none |
| S2 BREAK | 1.45 to 1.92 | 87 to 114 | breath, then the facet break opens the crystal (enter) | none | the lower strokes let go | none |
| S3 BUILD | 1.92 to 2.96 | 115 to 177 | M1: the colonnade rises from its steps (flight, stagger) | D4 | the points | none |
| S4 FORM | 2.96 to 4.96 | 178 to 297 | hold: push 3 percent, orbit 4 degrees (hold) | D4 | the top leaves first | none |
| S5 SOLVE | 4.96 to 6.00 | 298 to 359 | M2: the field forms front first; the camera swings 48 degrees (move) | D5 | the points | none |
| S6 FIELD | 6.00 to 9.60 | 360 to 575 | hold: orbit 6 degrees, push 2.5 percent (hold) | D5 | the stage edge | none |
| S7 POUR | 9.60 to 11.94 | 576 to 715 | the field pours slice by slice into the index (flight, stagger) | none | lands on the outlines | none |
| S8 HANDOFF | 11.94 to 12.42 | 716 to 744 | faces fill (enter), points fade (exit) | none | the index | none |
| S9 END | 12.42 to 14.10 | 745 to 845 | the landed index held (hold), the end card | none | end | none |
Hold check (0.3 s/word + 0.5 s): D4 needs 2.6 s, gets 2.8 s · D5 needs 2.6 s, gets 3.8 s. The film cut (`?cut=film`) keeps the captions and hides D1 to D3, D6 and D7.

```
FILM
OUTPUT.   16:9 1536x864 with ?cut=film (or --size 1920x1080); 9:16 with ?cut=film&tier=phone at --size 540x960 --scale 2; fps 60
TIME.     14.1 s, no beat clock; the scroll at 8 s per u, the pour at 3 s per r, the end card 1.5 s
ARC.      write and lock 0 to 1.6 s, two re-formings 1.9 to 6.0 s, the longest hold 6.0 to 9.6 s, the pour and handoff to 12.4 s, the end card to 14.1 s
CURSOR.   none
CAPTIONS. the site captions, on screen 2.8 s and 3.8 s
SOUND.    none (Q1)
EXPORT.   MP4 H.264 High yuv420p faststart: render.mjs index.html --gpu --query cut=film (heavy)
ORDER.    site first (shipped 2026-10-26); first QA gate: H03
```

## B5. Sound
Site: none. Film: none (Q1); when scored, a low swell under S3 and S5 and one soft hit at the handoff, through `score.mjs`.

## B6. Versions, devices and fallbacks
Web: desk1536, desk1920, phone390 (C1 MOBILE); tiers A (desktop, 32,768) and C (phone, 8,192); poster = the construction drawing as first paint, the gallery poster = t 1.6; reduced twin = the still mark; a11y floor = $LIB/prompts/always-web.md.
Film: 16:9 master from `?cut=film`; 9:16 from `?cut=film&tier=phone`; no cutdowns; no GIF pass (32,768 points dither badly at 256 colors).

## B7. Budget
Performance (web): $LIB/prompts/always-web.md budgets, overrides: the site measured main thread 0.1 ms a frame (at most 0.8) on Iris Xe at 1536 x 864, DPR 1.25.
Render (video): 846 frames ÷ (3 to 9 frames per s) = 1.6 to 4.7 min, heavy (WebGL).
Machine:
```
BUDGET (16 GB RAM shared with Iris Xe, small SSD)
Deliverables now: the HTML and the Next.js reference files; no MP4
Render: streamed MP4 only; previews = one audit + one sheet; no PNG frame folders
Engine/site: standalone HTML piece (no dev server)
Heavy steps: every browser step (WebGL, --gpu): audit, sheet, the save-piece poster; one at a time under the lab lock; never --force
Check: node "$LIB/lab/status.mjs" --class heavy before each heavy step (exit 0 green, 1 amber, 2 red)
Stop and ask if: before a heavy step disk < 12 GB, RAM < 2 GB free, commit headroom < 5 GB or pagefile > 14 GB;
                 at any time disk < 8 GB or RAM < 1 GB; a step would keep > 2 GB of frames
Cleanup: the staging folder; keep the gallery entry
```

## B8. Banned
Everything in $LIB/prompts/ban-list.md, plus:
- (hard) X1 to X3 in the code, the prompt, the stills or the poster; the site's still plates (they show X1 and X2)
- (hard) scroll-jacking: smooth-scroll libraries, scroll-snap, wheel or touch preventDefault
- (hard) a blank first frame (the construction poster is frame 0)
- (default) bloom, glow haze, flares, grain, vignette; the stipple is the texture
- (default) any point that belongs to no form: dust, starfields, bursts
- (default) all points leaving together, straight-line blob morphs, a crossfade between forms
- (default) turntable spins in the film, camera shake, an overhead camera, points over the copy column
- (default) 3D chart chrome: axis boxes, walls, grid planes, arrows, rainbow colormaps, an unlabeled surface

## B9. QA
Gate (MODE GATED): none (AUTONOMOUS back-save of shipped work).
| ID | When (f, t, u, vh or state) | Device or aspect | The viewer should see |
|---|---|---|---|
| H01 | t 0.30 | desk1536 | the poster gone; the construction circle about a third drawn, the G's head starting, the camera off axis |
| H02 | t 1.00 | desk1536 | the G and the A written in 3D, the bar not yet; the copy rising |
| H03 | t 1.60 | desk1536 | the flat monogram, exact, at 68 percent across; the copy complete |
| H04 | t 2.44 (u 0.105) | desk1536 | mid M1: the colonnade rising from its steps while the upper strokes still hold the mark |
| H05 | t 4.00 (u 0.30) | desk1536 | the colonnade standing, lit from the upper left; caption 01 |
| H06 | t 5.48 (u 0.485) | desk1536 | mid M2: the field forming front first while the pediment still stands |
| H07 | t 8.00 (u 0.80) | desk1536 | the field: crease, trace, floor frame, front edge; seven tags; caption 02 |
| H08 | t 10.80 (r 0.40) | desk1536 | the pour: columns of points crossing the stage edge, snow ink below it |
| H09 | t 12.30 (r 0.90) | desk1536 | landed: card faces and covers filled, the points fading |
| P01 | t 8.00, `?tier=phone` | phone390 | the field under the copy at 68 percent down, three tags |
| R01 | `?reduced=1` | desk1536 | the still mark at the lock, no canvas |
| F01 | t 8.00, `?cut=film` | film 1536x864 | the field centered, caption 02 centered under it, no copy column or tags |
| F02 | t 13.50, `?cut=film` | film 1536x864 | the end card: the landed index, faces and covers filled, no card text |
Checks: `audit.mjs index.html --gpu --copy`; one `sheet.mjs --gpu` of H01 to H09. Acceptance: the A2 success test.

## B10. Start
Use the motion-design skill with this file and this entry's PROCESS.md. Start from `index.html` for stills and films (swap `buildMark`, `buildColonnade` or `fieldValue` for new forms), `nextjs/facets/` for a Next.js site. Tokens live in the TOKENS block.

# Part C. Build log
Builder: motion-design, 2026-11-01 (back-save of the alikhver.com Home hero; prototype approved 2026-10-26, engine shipped 2026-10-27). Files: `index.html` (standalone demo), `nextjs/facets/*` (14 files, cleaned). Started from: `qa/facets-proto/index.html` and `forms.mjs`. Engine: three.js 0.186.1 (demo), raw WebGL2 (site reference).

## C1. Status
built on the site (prototype 2026-10-26, rev 1 the same day; engine and MATH rev 2 2026-10-27) → back-saved 2026-11-01 (generic forms, sample copy, Geist) → saved gallery/2026-11-01-facets-particle-morph (local; the lead pushes). No gate: AUTONOMOUS back-save of shipped work.

## C2. Decisions added (not in this file)
| # | Decision | Why | Where (file:line or token) |
|---|---|---|---|
| 1 | Roles keep the site's numbers (4 to 7 reserved) | the demo and `nextjs/facets/shaders.ts` read the same role table | `ROLES` |
| 2 | Release jitter is a Float32 per point (`SEC.jit`) | the prototype packed kind and p beside it, which only its data file used | `buildAll` |
| 3 | `?lab=1` plays the lab clock with the player HUD | the dual-mode template's convention | the mode script |
| 4 | No WebGL2 falls back to the reduced layout | the site's tier S | boot |
| 5 | The engine reference keeps its four forms; `data.ts` holds sample figures, `progress.ts` replaces the store, copy is a prop | the files are the shipped engine, cleaned (rule 11) | `nextjs/facets/` |

## C3. Deviations from Part B (any Part A conflict is listed here and needs Gleb)
| Ref (section or ID) | Prompt said | Built | Why | Needs Gleb? |
|---|---|---|---|---|
| MOTION_SCRIPT L197 to L201 | P = clamp(1290 px, 1.55 vh, 1340 px) for four forms | P = min(1.15 vh, 1000 px) for three | two morphs need less travel; swipes still land in holds | no |
| MOTION_SCRIPT L303 to L337 | idle spin at the lock, hold sweep on MATH | neither in the demo | live-only features of the engine; the lab and the plates run without them on the site too | no |
| MOTION_SCRIPT L241 to L268 | MATH rev 2 mesh and floor contours | the field has neither | they need the shader's sub-ink decode; parked (A8) | no |
| BRIEF 6.4 | ambient until 12 s after the last input | 5 s (3.5 s + 1.5 s settle) | always-web 2.2.2 without a pause control | no |
| BRIEF 13.12 | no three.js on the Facets path | the demo keeps the prototype's three.js host | the rule binds the site path, which is raw WebGL2 (`nextjs/facets/engine.ts`) | no |

## C4. Review rounds
- Round 1 (2026-11-01), without a lab browser: the guard refused every heavy (WebGL) job this session (commit headroom 1.6 to 4.7 GB against a 5 GB floor, then the pagefile at 15.3 GB against a 14 GB ceiling), so no sheet was shot. Checked instead: the FORMS block run in Node (32,768 points per form, role counts as authored, the phone prefix uniform, two builds byte-identical, 0.22 s); the vertex shader diffed against the shipped prototype's (attribute names, the segment index and the map-only branches change; the fragment shader is identical); both page scripts parse; the page booted in the app's browser pane with no console errors and its release targets measured; the poster read back (the mark alone, at 68 percent across).
- Fixes from `lint-director.mjs`: captions cut to 7 words, the film cut (`?cut=film`) added for the words-per-shot rule, a 1.5 s end card for the final-hold rule, shot frames recomputed, the palette line held to 4 hues.

## C5. QA results
audit static rules (run by hand from audit.mjs's table, the browser half refused by the guard): no wall clock, timers or Math.random; three.js pinned; window.MOTION and renderAt present; no U+2013/U+2014 in markup, scripts or styles; WARN performance.now and requestAnimationFrame (both in the live loop and the perf sweep, never in lab mode). Runtime audit (determinism, console, network, loop seam): not run. lint-director: 0 FAIL, 1 WARN (no beat clock).
Web (always-web.md): 1 static scan PASS (by hand, as above; no repo files changed) · 2 named stills: not run (heavy refused) · 3 frame-exact seek: not run; code read: `renderAt` sets scroll synchronously and every input is seeded · 4 swipe landings: computed (C1 SCROLL MAP), not shot · 5 perf: not run (heavy); the site measured 0.1 ms main thread a frame · 6 vitals and weight: not run (no build) · 7 reduced motion: code read, the still layout · 8 keyboard: code read, two real links, focus-visible outline · 9 contrast PASS (B2 pairs), flashes: none by construction (no flash, fades 0.24 s and longer) · 10 touch: code read, native scroll, no hover content · 11 WebKit: not run · 12 interrupts: code read, scrolling back reverses at the same thresholds, the handoff re-arms below r 0.70 · 13 console: the pane boot showed none; overflow not run · 14 gallery: saved locally without --push (the lead pushes); PII scan clean (0 hits); Part C filled.

## C6. Deliverables
| File | Spec | Size |
|---|---|---|
| index.html | standalone, 1536x864, 60 fps, 14.1 s lab clock, live and lab modes, `?cut=film` | 80 KB |
| nextjs/facets/ | 14 files: engine, shaders, worker, pack, forms, handoff, lockbox, glide, client, server markup, CSS, data, progress | 186 KB |
| poster.jpg | 1536x864: the site's own still of this MARK form at lab t 1.60 (`public/facets/plates/mark.webp`), placed at the demo's lock position on the ground color; no contact sheet (heavy refused) | 44 KB |

## C7. Resources
status at the start: disk 24.9 GB free, RAM 3.2 GB free, commit headroom 4.7 GB (light AMBER, heavy RED). At the save: disk 15.4 GB, RAM 2.0 GB, commit headroom 3.5 GB, pagefile 15.3 GB (heavy RED until a reboot; other agents' jobs ran alongside). Lab browser jobs run: none (one GPU audit refused by the guard, logged in out/guard.log). Node-only steps: the forms test, lint-director, inline-kit, save-piece without a render; one ffmpeg still for the poster. No servers. save-piece: PII scan clean (0 hits), 0.29 MB of code and data, no warnings. Cleanup: the staging folder `out/backsave/facets-particle-morph` deleted.

## C8. For Gleb
Nothing blocks the save. After a reboot (the pagefile is over the heavy ceiling), run the heavy checks once: `audit.mjs index.html --gpu --copy` and `sheet.mjs index.html --gpu --t 0.3,1,1.6,2.44,4,5.48,8,10.8,12.3`, then save again with `--update` so the entry gets a rendered poster and contact sheet. Then render the film (`render.mjs index.html --gpu --query cut=film`, 846 frames) when an MP4 is wanted, and decide Q1.

# Receipts
- Home is "a general 'look at me'"; Home "should be more just an emphasis on Gleb and who Gleb is and what he can do", with a 3D motion graphic that makes a visitor say "whoa ... as soon as they start scrolling" (Gleb, 2026-10-26; BRIEF.md L16 to L19). His work in view after 3 to 4 trackpad swipes (BRIEF.md L20).
- "a little longer, the MATH hold longest" (Gleb, 2026-10-27; MOTION_SCRIPT L200)
- "a bit cooler, more definite" (Gleb, 2026-10-27; MOTION_SCRIPT L241, MATH rev 2)
- "phones get the animation" (Gleb, 2026-10-27; MOTION_SCRIPT L359)
- "the MATH hold must never look frozen" and "a page left open on the mark keeps it alive" (Gleb, 2026-10-27; MOTION_SCRIPT L324, L303; parked here)
- He approved the Facets brief and its prototype on 2026-10-26 (MOTION_SCRIPT L30 to L31).

# Archive (superseded; never build from this)
- The four-form sequence of the site (MARK, LAW, SYSTEMS, MATH) on P = min(1.25 vh, 1080 px) with u 0.04 to 0.18, 0.34 to 0.48 and 0.64 to 0.78 morphs (BRIEF rev 1), then clamp(1290, 1.55 vh, 1340) (2026-10-27). Its SYSTEMS and MATH forms drew X1 and X2.
