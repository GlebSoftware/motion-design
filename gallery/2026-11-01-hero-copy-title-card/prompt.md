# Hero copy title card: director prompt v1

> TYPE: both  ·  SCOPE (web): effect  ·  GENRE (video): kinetic-type
> MODULES (web): load-intro, text-reveal, micro
> STATUS: saved  ·  MODE: AUTONOMOUS  ·  Updated 2026-11-01
> PROJECT: alikhver-com  ·  THIS FILE: gallery/2026-11-01-hero-copy-title-card/prompt.md  ·  GALLERY: gallery/2026-11-01-hero-copy-title-card
> Gleb edits Part A. Part B is direction: the builder may tune it and reports every change in Part C.
> Builder: the motion-design skill. It never adds copy, facts, scenes or components that this file does not name.
> Provenance: back-saved from alikhver-com `MOTION_SCRIPT.md` "HOME FACETS" INTRO, L292 to L301 (the copy keeps the CSS intro from first paint, L297 to L300), with its numbers from section 2 "Hero" DOM copy bullet, L444 to L450 (the section is superseded for Home; this bullet is what the code still runs), the SPEED UPDATE L19 to L24, the LCP line L105 and the loader failsafe L184 to L186; and from the shipped code (`HeroCopy.tsx`, `hero/hero.module.css`, `hero/springCss.ts`). Part B follows the code where the script is stale.

## Revisions (newest first)
- v1 2026-11-01: back-saved from the code shipped 2026-10-26 (round 3 clock); copy replaced with sample props, the loader gate and the Facets layout dropped, the display face swapped to Geist, a film cut added.

# Part A. Decide

## A1. What Gleb asked for
> "the homepage takes an absolute eternity to load. scrolling through the first bit takes so long" (text, 2026-10-26, MOTION_SCRIPT L19 to L20, SPEED UPDATE)
> Home "should be more just an emphasis on Gleb and who Gleb is and what he can do" (text, 2026-10-26, MOTION_SCRIPT L30 to L31, FACETS UPDATE)
In one line: the hero's copy reads by about 0.65 s from the first painted frame and never waits for the hero visual; the same keyframes, seeked, make a title card for films. Full words: Receipts.

## A2. Goal
A first-time visitor reads the hero's title and lead within 0.65 s of first paint, before hydration, and a film opens on the same card frame-exact.
First 3 s of motion are about: the title standing up out of its mask.
Success test: H04 shows the title and the lead readable at 0.65 s; audit finds the seek deterministic; the LCP element is the H1 text.

## A3. Output
| Key | Value |
|---|---|
| Placement | the home hero's copy layer, above the fold, in columns 1 to 5 of 12 (phones: from the top); the hero visual sits to its right |
| Trigger and repeat | load: CSS keyframes from the first paint; once per page load; hover and focus on the buttons |
| Stack | Fixed: Next.js 15.5 App Router, React 19.3, CSS Modules; no animation library |
| Tokens | `heroCopy.module.css` (tones), `springCss.ts` (SPRING), `--ease-expo`, `--ease-enter` |
| Devices | desk1536@1.25 · desk1920@1 · phone390@3 · WebKit smoke no |
| Prototype → integration | prototype `index.html`; integration `src/components/hero-copy/` (this entry) |
| Speed caps | title and lead readable by 0.65 s; everything settled by 1.45 s |
| Lab mode | yes: `renderAt(t)` is the site's dev hook `__heroSeek(t)` (and `?stageT=` on the site); film t = site s x 1.5 |

| Key | Value |
|---|---|
| Canvas | 1920 x 1080 (16:9); `&aspect=portrait` gives 1080 x 1920 |
| fps | 30 |
| Duration | 5 s = 150 frames (0 to 149) |
| Loop | no |
| Clock | no beat clock: a title card under a cut |
| Engine | one self-contained HTML file: CSS keyframes seeked through `document.getAnimations()`, no libraries |
| Template / start | the shipped alikhver.com hero copy (this entry's `src/`) |
| Variants | `?cut=site` (1.6 s at 60 fps, the default; `&size=WxH` for devices), `?cut=film`, `&aspect=portrait`, `&tone=light`, `&reduced=1` |
| Deliverables | none rendered: the HTML is the master |

Primary deliverable: site.

## A4. Copy
| ID | Text (verbatim) | Status | Source | Where |
|---|---|---|---|---|
| D1 | Motion design · Interface engineering | DRAFT | sample (back-save) | eyebrow (shown in caps) |
| D2 | Sample Studio | DRAFT | sample | H1 |
| D3 | Every line arrives on its own clock, from the first painted frame. | DRAFT | sample | lead |
| D4 | See the work | DRAFT | sample | primary button |
| D5 | Download the brief | DRAFT | sample | secondary button |
Copy rules in force: alikhver-com copy rules (MOTION_SCRIPT L120: no U+2013/U+2014, no "X, not Y", no hedges); eyebrow uppercase by CSS; copy enters as props. The shipped personal copy stays in the project.

## A5. Facts and disclosure
| ID | Claim | Source | Status | Used in |
|---|---|---|---|---|
| X1 | the earlier eyebrow's [client] coverage [figure] | `src/content/site.ts` comment | EXCLUDED | never |
Data-bound counts: none.
Disclosure: Named nothing · Anonymized as sample copy · Withheld the shipped name, eyebrow, lead and resume link · Never shown [client] data.

## A6. Assets
| Asset | Path | License / owner | Use | Status |
|---|---|---|---|---|
| Geist 700 | Google Fonts | OFL | H1 (the site's display face has no license file) | OK |
| Inter 400, 500 | Google Fonts | OFL | lead, buttons | OK |
| JetBrains Mono 500 | Google Fonts | OFL | eyebrow | OK |
| Arrow and download glyphs | inline SVG in the component | the site's own | button icons | OK |

## A7. Open questions
| Q | Question | Blocks | Default if unanswered |
|---|---|---|---|
| Q1 | A sound cue on the film's title? | nothing | none: a silent card |

## A8. Decisions the director made
| # | Decision | Why (quote, rule or evidence) | To change it, edit |
|---|---|---|---|
| 1 | Copy as props, sample strings in the demo | the gallery is public (rule 11) | `COPY` in index.html; HeroCopy props |
| 2 | The loader gate, its 1.6 s failsafe and the latch dropped from the component | 5.1 prep; without a loader the keyframes run from first paint and no-JS works as is | PROCESS.md "If a loader covers the hero" |
| 3 | The Facets coupling dropped (copy exit with the break, the lock box, the store clock) | the sculpture is its own piece | `onIntroStart` replaces the store; `onPrimary` replaces the glide |
| 4 | Geist 700 for the H1 | the site's display face has no license file | `--font-display` |
| 5 | Film cut: clock K 1.5, the column centered at 1.6x (portrait 480 px at 1.9x), push 1.00 to 1.02 | the site clock is tuned for speed; a film needs reading time and a breathing hold | `K`, `S`, `PUSH` in index.html |
| 6 | `tone` prop: theater (default), light, inherit | the site ran the copy in both zones | `.theater`, `.light` in the CSS |
PARKED: a scripted hover roll on the primary for a UI-demo film; a top bar that enters on `onIntroStart`.

# Part B. Direct

## B1. Concept
CONCEPT: a title card that writes itself. CENTRAL RULE: each line arrives by its own writing mechanism: the eyebrow types, the title stands up out of its type case, the lead prints, the buttons press into place.
OBJECTS: eyebrow, title, lead, two buttons. CARRIER: the clock from the first painted frame (a cascade by role, one hero beat: the title, 0.15 to 0.9 s).

## B2. Look
Palette (repo tokens, theater zone): ground #0B1B2E, ink #E8EEF4, muted #9FB3C8, accent #5AA3D6 (only on: typed letters while they print, the caret, the primary button, focus rings), hover #7DB8E1 (the primary's hover fill). No other hues.
Contrast (computed): ink on ground 14.84:1 · ink on #10243E 13.37:1 · muted on ground 8.06:1 · muted on #10243E 7.26:1 · accent on ground 6.32:1 · accent on #10243E 5.69:1 · ground on accent 6.32:1 (the primary's label) · ground on hover 8.11:1.
Light tone (`&tone=light`, the site's light root): text #16283B on page #F7F9FB 14.20:1 · slate #46607A on page #F7F9FB 6.19:1 · teal #0F766E on page #F7F9FB 5.19:1 (typed letters, caret) · white #FFFFFF on navy #1B4F7E 8.51:1 (primary) · white #FFFFFF on deep-navy #163F63 10.91:1 (primary hover).
Type: eyebrow JetBrains Mono 500 12/16 caps, tracking 0.12 em (phones 11); title Geist 700 clamp(44, 5vw, 72)/1.1111, tracking -0.012 em (phones 44/48); lead Inter 400 clamp(18, 1.53vw, 22)/1.4545, max 30 em, `text-wrap: pretty` (phones 17/26); buttons Inter 500 15/20, 48 px tall, radius 10, padding 0 20 (phones 14 px, padding 0 14).
Shape and texture: radius 10 for buttons; shadow none (the secondary is a 1 px inset outline, ink at 42 percent); grain none; gradients: the ground's radial to the surface token 10243E at 68 percent across (film: centered).

## B3. Motion tokens
| Token | Value | Used for |
|---|---|---|
| enter | cubic-bezier(0.16, 1, 0.3, 1) (expo) | type settle 0.2 s, title rise 0.75 s, lead print 0.6 s, button fade 0.35 s, hover roll 0.4 s |
| ui | cubic-bezier(0.2, 0.8, 0.2, 1), 0.15 s | button colors, outline, press scale |
| premium | zeta 0.8, 2 Hz (overshoot 1.5 percent, settles 0.687 s), as CSS `linear()` with 40 samples | button scale 0.96 to 1 only |
| type | 8.333 ms per character (two per frame at 60 fps), from 0.10 s | eyebrow |
| stagger | title 25 ms per letter across words; buttons 60 ms | siblings |
| travel | title 112 percent of its line from rotateX 70 degrees (perspective 720 px, origin bottom), blur 6 to 0 px; lead 18 px (30 percent of the title's travel) | arrivals |
| press | scale 0.98 on `:active` | buttons |
| push | 1.00 to 1.02 over the whole cut, sine in-out | film only |
| clock | K = 1 site, 1.5 film | multiplies every delay and duration |
Rules: one hero per viewport (the title); the lead starts 250 ms after the title with 30 percent of its travel; opacity and color never spring; text never overshoots (the spring rides the buttons' scale only).

## B4. Timeline

## C1. HeroCopy (owner: src/components/hero-copy/HeroCopy.tsx)
TRIGGER.  load: CSS keyframes start on the first painted frame (server HTML), no JS needed; once per load.
FRAME.    hero copy layer, columns 1 to 5 of 12 inside a 1440 px container with 80 px gutters, vertically centered,
          24 px top pad; phones (under 768 px): one column from 92 px (under a 72 px bar), 20 px gutters;
          short landscape (768 px wide or more, 560 px tall or less): six columns from 84 px, smaller type.
STATES / SHOTS. the CUES rows: each eyebrow character prints in the accent and settles to muted (enter), a 1 ch
          accent caret rides the leading edge and leaves 0.4 s after the line; title letters rise (travel, enter,
          stagger); the lead prints behind a soft edge (`--hc-reveal` 0 to 125 percent over a 25 percent ramp) and
          settles 18 px (enter); buttons fade (enter) and scale (premium), 60 ms apart.
INPUT.    hover (fine pointer) and focus-visible: the label rolls up 100 percent and its twin rises in (0.4 s,
          enter); the primary's arrow rolls down while a twin drops in from above; the download arrow drops 2 px
          into its tray; colors 0.15 s (ui); press 0.98. Modified clicks keep the browser's default.
MOBILE.   phones: the FRAME phone layout; buttons stay on one row down to 320 px (tighter insets under 375 and 344 px).
REDUCED.  every keyframe off; the settled card; no caret; no hover travel.
FALLBACK. no JS: the keyframes run as is (the caret is JS and simply never shows); late hydration: the clock is read
          from the running keyframe, else first contentful paint.
A11Y.     the H1 carries `aria-label` with the title, letters are `aria-hidden`; the eyebrow's typed letters are
          `aria-hidden` beside an `sr-only` copy; the roll twin is CSS content with empty alt text, so names never double;
          focus ring 2 px accent, offset 3 px.
PERF.     CSS only on the main path; JS runs the caret for under 1 s, then stops; animated properties: transform,
          opacity, filter (title blur), color (typed letters), `--hc-reveal` (registered, drives a mask).
NEVER.    the copy waits for hydration, fonts or the hero visual; the title moves after it lands.
LAB.      `renderAt(t)` = `__heroSeek(t)`: restart every `[data-pre]` keyframe, pause all, `currentTime = t`, place
          the caret for t. Site: `?stageT=1.2` freezes at 1.2 s. Film: t = s x K (`?cut=film`).
QA.       H01 to H07, P01, F01, F02, R01.

#### CUES
| cue | site clock | film clock (5.0 s, K 1.5) | note |
|---|---|---|---|
| eyebrow types | 0.10 to 0.41 s (37 characters) | 0.15 to 0.61 s | letters settle to muted by 0.60 / 0.90 s |
| caret | 0.10 to 0.81 s | 0.15 to 1.21 s | leaves 0.4 s (film 0.6 s) after the line |
| title rises | 0.15 to 1.18 s (12 letters) | 0.23 to 1.76 s | the hero beat |
| lead prints | 0.40 to 1.00 s | 0.60 to 1.50 s | |
| buttons | 0.70 to 1.45 s | 1.05 to 2.17 s | the spring settles last |
| readable | title and lead by 0.65 s | by 0.98 s | |
| hold and push | (empty) | 0.00 to 5.00 s push; hold 2.17 to 5.00 s | film only |
The cue data is the CSS delays and durations (each `x var(--k)`) plus `TYPE`: one edit to K retimes the whole film.

#### FILM SHOTS
Clock: no beat clock (one title card). Frames are derived: frame = round(t x 30).
| # | Seconds | Frames | Hero move (tokens) | On screen (IDs) | Hands off by | Sound |
|---|---|---|---|---|---|---|
| S1 WRITE | 0.00 to 2.17 | 0 to 64 | the title stands up (travel, enter, stagger) inside the cascade; push starts (push) | D1 to D5 | the settled card | none |
| S2 HOLD | 2.17 to 5.00 | 65 to 149 | push continues to 1.02 (push) | D1 to D5 | cut | none |
Hold check (0.3 s/word + 0.5 s): D3 (12 words) needs 4.1 s, gets 4.4 s from its first printed line (0.60 s); D2 needs 1.1 s, gets 3.2 s from its landing (1.76 s); D1 (4 words) needs 1.7 s, gets 4.4 s.

```
FILM
OUTPUT.   16:9 1920x1080 (9:16 1080x1920 with &aspect=portrait); fps 30
TIME.     5 s, no beat clock; every site time x K (1.5)
ARC.      title card: write 0 to 2.17 s (43 percent), hold and push 2.17 to 5.00 s
CURSOR.   none
CAPTIONS. none: the card is the copy
SOUND.    none (Q1)
EXPORT.   MP4 H.264 High yuv420p faststart: render.mjs index.html --query cut=film
ORDER.    site first (shipped 2026-10-26); first QA gate: F01, F02
```

## B5. Sound
Site: none. Film: none (a silent card, Q1); when scored, one soft hit as the title lands (about 1.2 s, f 36).

## B6. Versions, devices and fallbacks
Web: desk1536, desk1920, phone390 (C1 FRAME and MOBILE); one tier; poster = the settled card at 1.5 s; reduced twin = the settled card; no-JS = the keyframes; a11y floor = $LIB/prompts/always-web.md.
Film: 16:9 master; 9:16 by `&aspect=portrait` (the title stacks on two lines); `&tone=light` for light films; no cutdowns; no GIF pass needed.

## B7. Budget
Performance (web): $LIB/prompts/always-web.md budgets, overrides: title and lead readable by 0.65 s; LCP is the H1 text.
Render (video): 150 frames ÷ (3 to 9 frames per s) = under 1 min, light (2D, 5 s).
Machine:
```
BUDGET (16 GB RAM shared with Iris Xe, small SSD)
Deliverables now: the HTML (site and film cuts) and the src files; no MP4
Render: streamed MP4 only; previews = sheets only; no PNG frame folders
Engine/site: standalone HTML piece (no dev server)
Heavy steps: none (2D); one lab browser at a time; never --force
Check: node "$LIB/lab/status.mjs" --class heavy before each heavy step (exit 0 green, 1 amber, 2 red)
Stop and ask if: before a heavy step disk < 12 GB, RAM < 2 GB free, commit headroom < 5 GB or pagefile > 14 GB;
                 at any time disk < 8 GB or RAM < 1 GB; a step would keep > 2 GB of frames
Cleanup: the staging folder; keep the gallery entry
```

## B8. Banned
Everything in $LIB/prompts/ban-list.md, plus:
- (hard) [client] data, X1 and the shipped personal copy in the code, the prompt or the stills
- (hard) a hover twin that doubles the accessible name
- (hard) copy that waits for hydration, fonts or the hero visual
- (default) typing one character per frame: it ran to 1.6 s and read as everything at once
- (default) a blinking caret loop; the caret leaves
- (default) overshoot on text or opacity; the spring rides the buttons' scale only
- (default) text that moves while it is read, on the site (the film's 2 percent push is film only)

## B9. QA
Gate (MODE GATED): none (AUTONOMOUS back-save of shipped work).
| ID | When (f, t, u, vh or state) | Device or aspect | The viewer should see |
|---|---|---|---|
| H01 | t 0.12 s | site 1920x1080 | the eyebrow's first two letters in the accent with the caret on the leading edge; nothing else |
| H02 | t 0.30 s | site | the eyebrow typed out; the first title letters standing up through blur |
| H03 | t 0.50 s | site | the title nearly standing; the lead's first line printing behind its soft edge |
| H04 | t 0.65 s | site | title and lead readable; no buttons yet |
| H05 | t 0.75 s | site | the primary fading and scaling in; the secondary still hidden |
| H06 | t 1.00 s | site | both buttons in; the caret gone |
| H07 | t 1.50 s (poster) | site | the settled card |
| P01 | t 1.50 s | 390x844 | copy from the top, title on one line, both buttons on one row |
| F01 | f 36 (t 1.20 s) | film 1920x1080 | the title standing, buttons arriving, the caret about to leave |
| F02 | f 120 (t 4.00 s) | film | the settled card under the push; the lead on two lines with no orphan |
| R01 | any t, `&reduced=1` | site | the settled card, no caret |
Checks: `audit.mjs --copy --overflow --reduced --flashes`; one sheet per cut; a 390x844 sheet. Acceptance: the A2 success test.

## B10. Start
Use the motion-design skill with this file and this entry's PROCESS.md. Start from `index.html` for stills and films, `src/` for a Next.js site. Tokens live in the CSS module and `springCss.ts`.

# Part C. Build log
Builder: motion-design, 2026-11-01 (back-save of the alikhver.com hero copy, built 2026-10-24 to 2026-10-26). Files: `index.html` (standalone demo), `src/components/hero-copy/{HeroCopy.tsx, heroCopy.module.css, springCss.ts}`. Started from: the shipped site code. Engine: CSS keyframes, seeked through Web Animations; no libraries.

## C1. Status
built on the site (round 1 with the Terrain hero; round 3 clock on 2026-10-26 under the SPEED UPDATE; kept over Facets on 2026-10-26) → back-saved 2026-11-01 (demo with site and film cuts, cleaned component) → saved gallery/2026-11-01-hero-copy-title-card (local; the lead pushes). No gate: AUTONOMOUS back-save of shipped work.

## C2. Decisions added (not in this file)
| # | Decision | Why | Where (file:line or token) |
|---|---|---|---|
| 1 | The site's media queries became container queries on `#stage` | the demo renders any device size inside one page (`&size=WxH`) | index.html `@container stage` |
| 2 | Caret stops divide by the eyebrow's rendered scale | the preview's fit scale and the film scale would throw the caret off its letter | `caretStops` (demo and component) |
| 3 | Hover moves behind `(hover: hover) and (pointer: fine)`, with a focus-visible twin for each | always-web test 10 and test 8; the site used `(hover: hover)` and relied on a global focus ring | CSS `.btn` rules |
| 4 | The lead uses `text-wrap: pretty` everywhere | the film's 600 px column left "frame." alone on line 2 | `.lead` |
| 5 | The demo waits for the three faces before `__ready` | the caret is placed from rendered letter boxes | `ready` in index.html |

## C3. Deviations from Part B (any Part A conflict is listed here and needs Gleb)
| Ref (section or ID) | Prompt said | Built | Why | Needs Gleb? |
|---|---|---|---|---|
| MOTION_SCRIPT L445 to L446 | two eyebrow items split by a middle dot on desktop, two lines on mobile | one eyebrow item | the code types one string since the eyebrow lost its second item | no |
| MOTION_SCRIPT L448 to L449 | a readout rule from 0.9 s, figures odometer-rolling from 1.0 s | none | left Home with the Terrain hero; the code has none | no |
| MOTION_SCRIPT L185 to L186 | the copy's 1.6 s failsafe under the loader | dropped with the loader gate (A8 2) | 5.1 prep; the pattern is in PROCESS.md | no |
| hero.module.css `.facets .lead` | `text-wrap: wrap` | `pretty` (C2 4) | the Facets lock box measured the lead; nothing measures it here | no |

## C4. Review rounds
- Round 1 (2026-11-01): site sheet, 12 stills at t 0.05 to 1.50: H01 to H07 read as directed (two letters and the caret at 0.12 s, the line typed by 0.30 s, title and lead readable at 0.65 s, the primary arriving at 0.75 s, settled from 1.0 s). Film sheet, 8 stills at t 0.1 to 4.95: the cascade on K 1.5 and the push read; the lead left "frame." alone on line 2 at f 120 (C2 4). Phone sheet, 4 stills at 390x844: matches the site's phone tier, both buttons on one row (P01).
- Round 2 (2026-11-01): film f 120 in the light tone: the lead on two lines, no orphan (F02). Portrait film at t 0.6, 1.2, 4.0: the title stacks on two lines, the column centered.
- Site rounds (MOTION_SCRIPT and code comments): one letter per frame on the eyebrow ran to 1.6 s and read as everything at once, so two per frame; the SPEED UPDATE set "readable by 0.65 s"; on a loader visit the lead waits at opacity 0.01 so it still counts for LCP (opacity 0 never does: LCP was 1.6 to 1.8 s desktop and 7 s on a 4x phone); a latch after the failsafe replayed the copy under the open curtain (Gleb, 2026-10-26), so a late latch holds the copy static.

## C5. QA results
audit: contract holds; determinism 4 probe frames identical across seek order and reload; console clean; network: fonts only (WARN, allowed); CSS transitions (WARN: hover and press feedback only, nothing hovers in render mode); copy clean; flashes 0 per second; no overflow at 1920 px; reduced renders the settled card with `__ready` true.
Web (always-web.md): 1 static scan PASS (audit --copy; no repo files changed, so no `rg` scan) · 2 named stills: sheets at 1920x1080 and 390x844; desk1536 not run · 3 frame-exact seek PASS · 4 swipe landings n/a (no scroll) · 5 perf not run (heavy; the machine was RED for heavy jobs: RAM 2.0 GB, commit headroom 3.0 GB) · 6 vitals and weight not run (no build); by design the H1 is the LCP element · 7 reduced motion PASS · 8 keyboard: code read, two links in DOM order, focus ring and every hover move on focus-visible · 9 contrast and flashes PASS (B2 pairs; audit --flashes) · 10 touch: code read, hover moves behind a fine pointer, press feedback 0.98 · 11 WebKit: not run · 12 interrupts: code read, the intro is not interactive, hover in and out retargets the CSS transitions · 13 console and overflow PASS · 14 gallery: saved locally without --push (the lead pushes); PII scan clean; Part C filled.

## C6. Deliverables
| File | Spec | Size |
|---|---|---|
| index.html | standalone; site cut 1920x1080 60 fps 1.6 s (any size via `&size`), film cut 1920x1080 or 1080x1920 30 fps 5.0 s | about 29 KB |
| src/components/hero-copy/ | 3 Next.js files (component, CSS module, spring easing) | about 26 KB |
| poster.png, contact.png | rendered by save-piece from the site cut | |

## C7. Resources
status before: disk 24.9 GB free, RAM 2.0 GB free, commit headroom 3.0 GB, pagefile 12.3 GB (light AMBER, heavy RED). After: disk 23.6 GB, RAM 1.7 GB, commit headroom 1.4 GB (other agents' jobs ran alongside). Light jobs only, one at a time under the lab lock: 2 audits, 5 small sheets, the save-piece render. Heaviest step: one headless Chrome. No servers started. Cleanup: the staging folder `out/backsave/hero-copy-title-card` deleted.

## C8. For Gleb
Nothing blocks. The one obvious next note: render the film cut when an MP4 is wanted (`render.mjs index.html --query cut=film`, light, 150 frames) and answer Q1.

# Receipts
- "the homepage takes an absolute eternity to load. scrolling through the first bit takes so long" (Gleb, text, 2026-10-26; MOTION_SCRIPT L19 to L20, SPEED UPDATE: "the hero copy reads by about 0.65 s", L24)
- Home "should be more just an emphasis on Gleb and who Gleb is and what he can do" (Gleb, 2026-10-26; MOTION_SCRIPT L30 to L31, FACETS UPDATE; the reason the H1 is the person's name on the site)
- A latch after the failsafe replayed the copy under the open curtain (Gleb, 2026-10-26; recorded in `HeroCopy.tsx`, `failsafeShown`)

# Archive (superseded; never build from this)
- Section 2 "Terrain" hero (MOTION_SCRIPT L413 to L468, superseded for Home 2026-10-26): the copy sat beside a 3D terrain stage; a readout rule drew from 0.9 s and its figures odometer-rolled from 1.0 s, 90 ms apart.
- The two-item eyebrow: the law line, a middle dot, then a [client] role line (two lines on phones).
- The loader gate: `html[data-loader="run"]` held every `[data-pre]` in its pre-state until the curtain latched `data-intro="live"`, with a 1.6 s CSS failsafe (the pattern lives on in PROCESS.md).
