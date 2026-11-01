# Page transition letter wipe: director prompt v1

> TYPE: both  ·  SCOPE (web): effect  ·  GENRE (video): short-animation
> MODULES (web): transition
> STATUS: saved  ·  MODE: AUTONOMOUS  ·  Updated 2026-11-01
> PROJECT: alikhver-com  ·  THIS FILE: gallery/2026-11-01-page-transition-letter-wipe/prompt.md  ·  GALLERY: gallery/2026-11-01-page-transition-letter-wipe
> Gleb edits Part A. Part B is direction: the builder may tune it and reports every change in Part C.
> Builder: the motion-design skill. It never adds copy, facts, scenes or components that this file does not name.
> Provenance: back-saved from alikhver-com `MOTION_SCRIPT.md` section 7 "Global chrome", PAGE TRANSITION, L683 to L692, and from the shipped code (`src/components/chrome/PageTransition.tsx`, 2026-10-24 to 2026-10-26). Part B follows the code where the script is stale (the display face, the Motion overlay, one exhibit's gray letter).

## Revisions (newest first)
- v1 2026-11-01: back-saved from MOTION_SCRIPT section 7 and the shipped code; the route table replaced with sample routes, the store and the lazy GSAP refresh removed, a standalone demo with a film cut added.

# Part A. Decide

## A1. What Gleb asked for
> "the homepage takes an absolute eternity to load. scrolling through the first bit takes so long" (text, 2026-10-26, MOTION_SCRIPT SPEED UPDATE L19)
Brief (CLAUDE_DESIGN_PROMPT L218): Gleb chose the full ceiling, page transitions included; sound off everywhere.
In one line: a route change that never shows a blank frame, carries the destination's name, stays alive only while the route loads, and costs 1.0 s at most. Full words: Receipts.

## A2. Goal
A visitor who clicks a work link sees a navy curtain carry the destination's letter across the cut and lands on the page within 1.0 s on a warm route.
First 3 s of motion are about: the destination's letter (film: the same, on a 1.5 s hold).
Success test: audit holds the contract; H02 shows the outgoing page unmoved under the wipe; H07 shows one letter landing on the header letter; the warm route (`&hold=0`) settles 0.9 s after the click.

## A3. Output
| Key | Value |
|---|---|
| Placement | `app/layout.tsx` around the routes: `<PageTransition>{children}</PageTransition>`; fixed panel z 90 over every route; hands off to the destination's `[data-vt="exhibit-letter"]` |
| Trigger and repeat | route: plain clicks on same-origin page links (capture phase), `navigate()`, browser back and forward; every route change |
| Stack | Fixed: Next.js 15.5.28 App Router, React 19.3.1, Tailwind 4.3.3, Web Animations, View Transitions API; no animation library, no store. Suggested: Lenis 1.3.27 through `scroll.ts` where a site already runs it |
| Tokens | `src/lib/motion.ts` (EASE, DUR, STAGGER); `TL`, `FIELD`, `READY` in PageTransition.tsx; the `.theater` tokens |
| Devices | desk1536@1.25 · desk1920@1 · phone390@3 · WebKit smoke no |
| Prototype → integration | prototype `index.html`; integration `src/` (this entry) |
| Speed caps | warm route 1.0 s at most (0.9 s plus two paint frames); the wipe is the first thing a click commits; a route that never commits gets a full page load at 8 s |
| Lab mode | yes: `renderAt(t)` is the site's `__ptSeek(tc)` on the click clock, tc = t minus 0.25 (site cut) or 1.0 (film) |

| Key | Value |
|---|---|
| Canvas | 1920 x 1080 (16:9); `&aspect=portrait` gives 1080 x 1920 |
| fps | 30 |
| Duration | 5 s = 150 frames (0 to 149) |
| Loop | no |
| Clock | no beat clock: cuts on the click (f 30) and the reveal (f 87) |
| Engine | one self-contained HTML file, plain DOM and SVG, no libraries |
| Template / start | the shipped alikhver.com PageTransition (this entry's `src/`) |
| Variants | `?cut=site` (default, 60 fps, 2.1 s), `?cut=film`, `&hold=<s>`, `&route=label`, `&morph=0`, `&aspect=portrait`, `&reduced=1` |
| Deliverables | none rendered: the HTML is the master |

Primary deliverable: site.

## A4. Copy
| ID | Text (verbatim) | Status | Source | Where |
|---|---|---|---|---|
| D1 | Sample Studio · Work · Writing · About | DRAFT | sample (back-save) | top bars, `ROUTES.nav` (site cut) |
| D2 | Index | DRAFT | sample | index headline |
| D3 | Selected work | DRAFT | sample | index eyebrow (site cut) |
| D4 | A Harbor ledger · B Field notes · C Signal room · D Night index | DRAFT | sample | index rows, `ROUTES.exhibits` (site cut; bars in the film) |
| D5 | Exhibit B · Field notes | DRAFT | `exhibitCaption()` over `ROUTES` | panel caption, destination eyebrow |
| D6 | Field notes | DRAFT | `ROUTES` | destination headline |
| D7 | A sample destination. Its header letter is where the panel letter lands. | DRAFT | sample | destination lead (site cut) |
| D8 | Essays / Writing / Sample essay one to three | DRAFT | sample | label-route destination |
Copy rules in force: alikhver-com CLAUDE.md (no U+2013/U+2014, no "X, not Y", no hedges); captions uppercase mono; letters, captions and labels come from the route table.

## A5. Facts and disclosure
| ID | Claim | Source | Status | Used in |
|---|---|---|---|---|
| X1 | the shipped exhibit names, letters and captions ([client] projects) | `src/content/site.ts` | EXCLUDED | never |
Data-bound counts: none. The letter, caption and label read from `ROUTES` in `transition.ts`.
Disclosure: Named nothing real · Anonymized the exhibits as sample letters A to D · Withheld the shipped route table and the lab destination's copy · Never shown [client] names.

## A6. Assets
| Asset | Path | License / owner | Use | Status |
|---|---|---|---|---|
| Geist 400 to 700 | Google Fonts | OFL | the letter and the page stand-ins (the site's display face has no license file) | OK |
| JetBrains Mono 500 | Google Fonts | OFL | captions, route label | OK |

## A7. Open questions
| Q | Question | Blocks | Default if unanswered |
|---|---|---|---|
| Q1 | A sound on the film's reveal? | nothing | none: silent, as the site |

## A8. Decisions the director made
| # | Decision | Why (quote, rule or evidence) | To change it, edit |
|---|---|---|---|
| 1 | The route table is sample data | the gallery is public (rule 11) | `ROUTES` in index.html and transition.ts |
| 2 | Readiness is modeled in the demo | a standalone page loads nothing | `READY`, `readinessAt` in index.html |
| 3 | The demo flies the letter itself | View Transitions cannot be seeked frame by frame | `.fly` and `renderAt` |
| 4 | One letter tone for every route | the site's one gray letter matched one exhibit's header | `fillPanel` |
| 5 | Film: lead 1.0 s, hold 1.5 s, rest 1.6 s; stand-ins keep only D2, D5, D6; captions 22/30 px | 7 words per shot; D5 needs 1.7 s on screen; 12 px is unreadable on a phone | `LEAD`, `HOLD`, `TAIL`, CSS `[data-cut="film"]` |
PARKED: the label route as a 9:16 chapter card (a word on the curtain in place of a letter).

# Part B. Direct

## B1. Concept
CONCEPT: a theater curtain that carries the destination's name across the cut. CENTRAL RULE: the transition is honest: it covers before it navigates, stays alive only while the route is not ready, and its hairline never runs ahead of the network.
OBJECTS: the panel with its scan edge, the letter (or the route label), the ring field, the readiness hairline. CARRIER: the letter, which flies into the destination's header letter.

## B2. Look
Palette (repo tokens, `.theater` zone): ground #0B1B2E, ink #E8EEF4 (route label), neutral #9FB3C8 (captions), accent #2E86C1 (only on: scan edges, the letter's outline and 7 percent fill, rings, hairline fill), line #1F3A5A (horizon, hairline track; decorative, carries no text). No other hues on the panel.
Page stand-ins (the site's light tokens): snow #F7F9FB, page-ink #16283B, page-muted #46607A, page-line #D8E0E8, primary #1B4F7E (hovered row), cursor #B45309, active nav #0F766E.
Contrast (computed): neutral #9FB3C8 on ground #0B1B2E: 8.06:1; ink #E8EEF4 on ground #0B1B2E: 14.84:1; accent #2E86C1 on ground #0B1B2E: 4.38:1 (graphic); page-ink #16283B on snow #F7F9FB: 14.2:1; page-muted #46607A on snow #F7F9FB: 6.19:1; primary #1B4F7E on snow #F7F9FB: 8.07:1; cursor #B45309 on snow #F7F9FB: 4.76:1 (graphic); active nav #0F766E on snow #F7F9FB: 5.19:1 (graphic).
Type: letter Geist 700 at min(64 vh, 96 vw), leading 1; route label JetBrains Mono 500 clamp(48px, 10 vw, 144px) caps, tracking 0.06 em; captions JetBrains Mono 500 12/18 caps, tracking 0.12 em, the path in its own case (film 22/30); destination header letter Geist 700 56 vh, transparent fill, 1 px outline in the accent at 55 percent.
Shape and texture: radius none; shadow none; grain none; gradients none.
RING FIELD: 8 seeded contour rings (seeds 4021 + 97 i, 6 percent amplitude over 5 harmonics, 120 steps) spaced evenly from radius 16 to 72 vmin; 1 px strokes at every scale; opacity 0.34 inside to 0 at the edge.

## B3. Motion tokens
| Token | Value | Used for |
|---|---|---|
| enter | cubic-bezier(0.2, 0.8, 0.2, 1) | the incoming page's 12 px rise, 0.5 s |
| expo | cubic-bezier(0.16, 1, 0.3, 1) | letter 0.4 s from 0.10 s, horizon 0.4 s, hairline track 0.5 s |
| move | cubic-bezier(0.76, 0, 0.24, 1) | wipe in 0.4 s, wipe out 0.4 s from +0.05 s, ring draw 0.5 s, letter flight 0.45 s |
| push | 1.00 to 1.02 over 1.2 s (move), from the cover | the hold |
| flow | one ring spacing per 0.45 s after a 0.4 s accelerating ramp | the hold |
| follow | first order, lag 0.08 s, never ahead of its target | the readiness hairline |
| type | one character per frame (16.7 ms) from 0.14 s | the route label |
| stagger | rings 30 ms, innermost first | siblings |
| crossfade | linear, 0.1 s | reduced motion |
| press | scale 1.00 to 0.85 to 1.00, linear, 0.06 s each way around the click | the cursor |
Rules: one hero per shot (the panel, then the letter); the letter starts 100 ms behind the panel; opacity and color never spring; text never overshoots.

## B4. Timeline

## C1. PageTransition (owner: src/components/chrome/PageTransition.tsx)
TRIGGER.  route: a plain left click on a same-origin page link (capture phase), `navigate()`, browser back and forward;
          every route change. Modified clicks, other targets, files, hash jumps and same-page links stand down.
FRAME.    app/layout.tsx around the routes; fixed panel z 90 over the viewport: an outer mask and a counter-translated
          inner layer; the outgoing page underneath, untouched; hands off to `[data-vt="exhibit-letter"]` when present.
STATES / SHOTS. click clock tc:
          0.00 to 0.40 the panel wipes in from the left (move) with a 1 px glow scan edge; the outgoing page holds still.
          0.06 to 0.77 rings draw innermost first (move, stagger).
          0.10 to 0.50 the letter enters from translateX -12 vw, rotateY 24 degrees, blur 8 px, opacity 0 (expo); label
          routes type their label (type); horizon and track scale in (expo).
          0.40 the cover: the route is pushed (prefetched on hover or focus). Hold: flow, push, and the hairline moving
          toward 0.9 by 30 percent per finished resource fetch, 0.1 at the push, 1 at the commit (follow).
          commit plus two frames: the page rises 12 px (enter); the panel wipes out to the right from +0.05 s (move) with
          its trailing edge; the letter flies into the header letter (move, 0.45 s) through View Transitions; without a
          header letter the DOM reveal keeps the field flowing.
INPUT.    a second navigation retargets (the newest wins; before the cover it waits for the cover); scroll locked and
          pointer events blocked while the panel is up.
MOBILE.   the letter capped at 96 vw so a portrait phone shows the whole glyph; captions 20 px from the sides and 32 px from
          the bottom under 768 px (80 and 48 above).
REDUCED.  the route is pushed at once and the incoming page fades in over 100 ms at its commit; no View Transition.
FALLBACK. every failure falls through to router.push; no commit by 8 s (30 s in dev): a full page load; no View
          Transitions: the DOM reveal; no JS: plain links.
A11Y.     the panel is aria-hidden; Next's route announcer reads the new title; focus moves to `#main h1` (or `#main`)
          after the reveal; hash targets keep their scroll.
PERF.     transform, opacity and filter only; one rAF loop while the panel is up (8 ring paths and one transform per
          frame); the ring markup (about 12 KB) renders after hydration only.
NEVER.    fades the outgoing page; pushes before the cover; shows a blank frame; runs the hairline ahead of readiness.
LAB.      `renderAt(t)` = `__ptSeek(t - T)`: every element is written from tc; T = 0.25 (site cut) or 1.0 (film);
          the commit at tc = 0.40 + hold.
QA.       H01 to H08, F01.

#### CUES
| cue | site clock (tc) | film clock (5.0 s, no beat clock) | note |
|---|---|---|---|
| click | 0.00 | 1.00 s (f 30) | cursor press |
| wipe in | 0.00 to 0.40 | 1.00 to 1.40 s | |
| rings draw | 0.06 to 0.77 | 1.06 to 1.77 s | |
| letter | 0.10 to 0.50 | 1.10 to 1.50 s | |
| hold | 0.40 to 0.40 + hold (demo 0.6) | 1.40 to 2.90 s (hold 1.5) | flow, push, hairline |
| rise | commit to +0.50 | 2.90 to 3.40 s | |
| wipe out | +0.05 to +0.45 | 2.95 to 3.35 s | |
| letter flight | +0.00 to +0.45 | 2.90 to 3.35 s | View Transitions on the site |
| rest | (empty) | 3.40 to 5.00 s | film only |
The cue data is `TL`, `HOLD`, `LEAD` and `TAIL` in index.html and `TL` in PageTransition.tsx: one edit retimes both cuts.

#### FILM SHOTS
Clock: no beat clock. Frames are derived: frame = round(t x 30).
| # | Seconds | Frames | Hero move (tokens) | On screen (IDs) | Hands off by | Sound |
|---|---|---|---|---|---|---|
| S1 INDEX | 0.00 to 1.00 | 0 to 29 | the index holds; the cursor presses on the hovered row (press) | D2 | the click | none |
| S2 COVER | 1.00 to 1.40 | 30 to 41 | the panel wipes in (move); the letter enters (expo); rings draw (move, stagger) | D5 | the letter | none |
| S3 HOLD | 1.40 to 2.90 | 42 to 86 | rings flow (flow); push (push); the hairline fills (follow) | D5 | the letter | none |
| S4 REVEAL | 2.90 to 3.40 | 87 to 101 | the page rises (enter); the panel wipes out (move); the letter flies to the header (move) | D5, D6 | the letter | none |
| S5 REST | 3.40 to 5.00 | 102 to 149 | the exhibit page holds | D5, D6 | end | none |
Hold check (0.3 s/word + 0.5 s): D2 (1 word) needs 0.8 s, gets 1.0 s · D5 (4 words) needs 1.7 s, gets 1.8 s on the panel (1.10 to 2.90) and 2.1 s on the page · D6 (2 words) needs 1.1 s, gets 2.1 s.

```
FILM
OUTPUT.   16:9 1920x1080 (9:16 1080x1920 with &aspect=portrait); fps 30
TIME.     5 s, no beat clock: cuts on the click (f 30) and the reveal (f 87)
ARC.      scene transition: outgoing scene 0 to 1.0 s, cover 1.0 to 1.4, the destination's name held 1.4 to 2.9,
          reveal 2.9 to 3.4, rest 3.4 to 5.0
CURSOR.   scripted; one press on the target at 1.00 s (press); no travel
CAPTIONS. D5 burned in at 22/30 px, 48 px from the bottom (16:9) and 64 px (9:16); a social 9:16 post moves `.foot`
          up into the platform's safe area
SOUND.    none
EXPORT.   MP4 H.264 High yuv420p faststart: render.mjs index.html --query cut=film
ORDER.    site first (shipped 2026-10-24 to 2026-10-26); first QA gate: H01 to H08
```

## B5. Sound
Site: none. Film: none (Q1).

## B6. Versions, devices and fallbacks
Web: desk1536, desk1920, phone390 (C1 MOBILE); one tier; poster = the hold at tc 0.85 (t 1.10 in the site cut); reduced twin = the 100 ms crossfade; a11y floor = $LIB/prompts/always-web.md.
Film: 16:9 master; 9:16 by `&aspect=portrait`; the label route by `&route=label`; no cutdowns; no GIF pass needed.

## B7. Budget
Performance (web): $LIB/prompts/always-web.md budgets, overrides: a warm route settles within 1.0 s; the wipe starts in the click's task and the prefetch waits one frame behind it.
Render (video): 150 frames ÷ (3 to 9 frames per s) = under 1 min, light (2D, 5 s).
Machine:
```
BUDGET (16 GB RAM shared with Iris Xe, small SSD)
Deliverables now: the HTML (site and film cuts) and the src files; no MP4
Render: streamed MP4 only; previews = sheets + named stills + crops
Engine/site: standalone HTML piece (no dev server)
Heavy steps: none (2D); one lab browser at a time; never --force
Check: node "$LIB/lab/status.mjs" --class heavy before each heavy step (exit 0 green, 1 amber, 2 red)
Stop and ask if: before a heavy step disk < 12 GB, RAM < 2 GB free, commit headroom < 5 GB or pagefile > 14 GB;
                 at any time disk < 8 GB or RAM < 1 GB; a step would keep > 2 GB of frames
Cleanup: the staging folder; keep the gallery entry
```

## B8. Banned
Everything in $LIB/prompts/ban-list.md, plus:
- (hard) [client] names, the shipped route table and X1 in the code, the prompt or the stills
- (hard) a blank frame between routes, or a route pushed before the panel covers
- (hard) a readiness hairline that runs ahead of real loading; a spinner
- (default) fading the outgoing page: a frame showed a blank page on the site (round 1)
- (default) a page crossfade through gray (ban-list Learned, 2026-10-26/27)
- (default) a warm route over 1.0 s
- (default) glow orbs, bloom or blur on the rings

## B9. QA
Gate (MODE GATED): none (AUTONOMOUS back-save of shipped work).
| ID | When (f, t, u, vh or state) | Device or aspect | The viewer should see |
|---|---|---|---|
| H01 | t 0.20 s | site 1920x1080 | the index at rest, Field notes hovered with the cursor ring on it |
| H02 | t 0.45 s | site | the panel half across with its scan edge, the index unmoved under the rest, the letter entering blurred |
| H03 | t 0.65 s | site | full cover: the letter sharp, rings drawing innermost first, track and caption in |
| H04 | t 1.05 s | site | the hold: rings flowing outward, the letter pushed, the hairline about two thirds |
| H05 | t 1.33 s | site | commit: the panel still covers, the trailing edge on its left side |
| H06 | t 1.45 s | site | reveal: panel wiping right, the letter starting its flight, the header rising on navy |
| H07 | t 1.55 s | site | the letter landing on the header letter, the panel's last sixth |
| H08 | t 1.90 s | site | the exhibit page at rest, its header letter in place |
| F01 | f 63 (t 2.10 s) | film 1920x1080 | the hold: letter, flowing rings and the caption at 22 px |
Checks: `audit.mjs --copy --reduced --overflow --flashes`; one site sheet; `stills.mjs --named stills.json`; a film sheet; a label route sheet in portrait; crops of H04, H05 and H07. Acceptance: the A2 success test.

## B10. Start
Use the motion-design skill with this file and this entry's PROCESS.md. Start from `index.html` for stills and films, `src/` for a Next.js site. Tokens live in `src/lib/motion.ts` and `TL` (both files).

# Part C. Build log
Builder: motion-design, 2026-11-01 (back-save of the alikhver.com page transition, built 2026-10-24 to 2026-10-26). Files: `index.html` (standalone demo), `src/components/chrome/{PageTransition.tsx, transition.ts, contours.ts, chrome.css, lock.ts, zone.ts, scroll.ts}`, `src/lib/motion.ts`, `src/hooks/useMedia.ts`. Started from: the shipped site code. Engine: plain DOM and SVG written from t (demo); Web Animations and View Transitions (site).

## C1. Status
built on the site (2026-10-24; round 2 latency pass; ring markup after hydration 2026-10-26) → back-saved 2026-11-01 (demo with site and film cuts, cleaned components) → saved gallery/2026-11-01-page-transition-letter-wipe (local; the lead pushes). No gate: AUTONOMOUS back-save of shipped work.

## C2. Decisions added (not in this file)
| # | Decision | Why | Where (file:line or token) |
|---|---|---|---|
| 1 | `renderAt` writes every element from t, with no WAAPI | the letter flight replaces View Transitions, which cannot be paused | index.html `renderAt` |
| 2 | The readiness follower in closed form between events | any frame renders alone, in any order | `readinessAt` |
| 3 | The destination paints navy under its header and snow only in its body block | a snow page under the navy header showed a 1 px light line while it rose by a fraction of a pixel (C4) | `#pageB`, `.xbody-ground` |
| 4 | The field keeps flowing under the letter flight | the site's View Transition snapshot holds it still for 0.45 s; the demo runs the DOM reveal's field | `paintField` |
| 5 | `scroll.ts` (optional Lenis) and a `pt:done` event | the site's SmoothScroll and its lazy GSAP refresh are app-specific | `scroll.ts`, `refreshScroll` |
| 6 | A cursor ring with a 15 percent press dip on the target | the film needs a cause for the cut | `.cursor` |

## C3. Deviations from Part B (any Part A conflict is listed here and needs Gleb)
| Ref (section or ID) | Prompt said | Built | Why | Needs Gleb? |
|---|---|---|---|---|
| MOTION_SCRIPT L685 | the letter in the site's display face at 64 vh | Geist 700 at min(64 vh, 96 vw) | no license file; the 96 vw cap is in the code | no |
| MOTION_SCRIPT L686 | one exhibit's letter in theater gray | one tone | that gray matched one [client] exhibit's header | no |
| MOTION_SCRIPT L691 | View Transitions where supported, a Motion overlay otherwise | View Transitions for the letter handoff only; the DOM reveal (WAAPI) otherwise | the code is current; the chrome loads no Motion | no |
| PageTransition.tsx seek hook | readiness as a linear trickle (0.35 per s) | resource events through the 0.08 s follower | closer to the live hairline | no |

## C4. Review rounds
- Round 1 (2026-11-01): site sheet, 12 stills at t 0.20 to 1.90, and the named sheet H01 to H08: cover, hold and reveal read as the CUES describe. Crop of H07 (t 1.55): a 1 px light line along the destination's top edge while the page rose by 0.3 px (a snow page under the navy header); fixed (C2 3) and re-cropped clean. Crop of H05 (t 1.33): the 6 px of destination at the left edge are the wipe-out's first frames, as timed. Crop of H04: the hairline at about 0.6.
- Round 2 (2026-11-01): label route in portrait, 9 stills at t 0.2 to 1.9: the label typed by tc 0.26, the field and caption inside 1080 px. Film sheet, 8 stills at t 0.3 to 3.5 (the 4 s cut of v1): the hold read with the 22 px caption.
- Round 3 (2026-11-01): `lint-director.mjs` failed V4 (S1 put 14 words on screen for 0.5 s; the rest held 1.1 s) and V6 (no named accent; the decorative track listed as a text pair). Fixed: the film's stand-ins keep only D2, D5 and D6 (rows read as bars, bars and eyebrows hidden), the lead is 1.0 s and the rest 1.6 s (5 s, 150 frames), the scripted cursor grows to 22 px; B2 names the accent and lists text pairs only. Re-lint: 0 FAIL. Film sheet, 8 stills at t 0.5 to 4.5: the headline alone at f 15 and f 29, the hold at f 63, the reveal from f 87, the rest at f 135.
- Site rounds (code comments): round 1 P1, a frame showed a blank page while the outgoing page faded, so it now holds still under the panel; round 2 (live latency), the compositor wipe is the first thing a click commits and the prefetch waits one frame; 2026-10-26, the field's path data renders after hydration.

## C5. QA results
lint-director: 0 FAIL, 2 WARN (S5 is a still rest with no token; no beat clock).
audit: contract holds; determinism 4 probe frames identical across seek order and reload; console clean; network: fonts only (WARN, allowed); copy clean; flashes at most 1 per second; no overflow at 1920 px; reduced renders a composition with `__ready` true. The film cut shares `renderAt` (constants only); `audit.mjs --query` reaches only the reduced pass, so its determinism probe ran on the site cut.
Web (always-web.md): 1 static scan PASS (audit --copy; no repo files changed, so no `rg` scan) · 2 named stills: H01 to H08 at 1920x1080; desk1536 and phone390 not run (a portrait sheet at 1080x1920 instead) · 3 frame-exact seek PASS · 4 swipe landings n/a (no scroll) · 5 perf not run (heavy; the machine was RED for heavy jobs, commit headroom 4.8 GB) · 6 vitals and weight not run (no build) · 7 reduced motion PASS · 8 keyboard: code read, focus moves to `#main h1` after the reveal, the panel holds nothing focusable · 9 contrast and flashes PASS (B2 pairs; audit --flashes) · 10 touch: code read, a tap runs the same path as a click, hover only prefetches · 11 WebKit: not run · 12 interrupts: code read, a second navigation retargets and never commits uncovered, back and forward reveal from full cover, the 8 s fallback · 13 console and overflow PASS · 14 gallery: saved locally without --push (the lead pushes); PII scan clean (0 hits); Part C filled.

## C6. Deliverables
| File | Spec | Size |
|---|---|---|
| index.html | standalone 1920x1080; site cut 60 fps 2.1 s; film cut 30 fps 5.0 s | about 39 KB |
| src/ | 9 Next.js files (transition, route table, contours, styles, lock, zone, scroll seam, tokens, media hook) | about 57 KB |
| stills-sheet.jpg | H01 to H08 | about 110 KB |
| poster.png, contact.png | rendered by save-piece from the site cut | |

## C7. Resources
status before: disk 24.9 GB free, RAM 3.3 GB free, commit headroom 4.8 GB (light AMBER, heavy RED). Light jobs only, one at a time under the lab lock: 4 audits, 5 sheets, 2 named-stills runs, 2 lint passes, the save-piece render; RAM fell to 1.7 GB free during the first audit (other agents' jobs alongside). After: disk 23.6 GB free, RAM 2.7 GB free, commit headroom 1.8 GB (other agents' jobs alongside). Heaviest step: one headless Chrome. No servers started. Cleanup: the staging folder `out/backsave/page-transition-letter-wipe` deleted.

## C8. For Gleb
Nothing blocks. The one obvious next note: render the film cut when an MP4 is wanted (`render.mjs index.html --query cut=film`, light, 150 frames) and decide Q1.

# Receipts
- "the homepage takes an absolute eternity to load. scrolling through the first bit takes so long" (Gleb, text, 2026-10-26; MOTION_SCRIPT L19, SPEED UPDATE)
- Brief, CLAUDE_DESIGN_PROMPT L218 (written before the build of 2026-10-24): Gleb chose the full ceiling, page transitions included; sound off everywhere.
- Code decision (Gleb, 2026-10-26; recorded in PageTransition.tsx): the panel's ring field is drawn only after hydration, so the server HTML of every page skips its path data.

# Archive (superseded; never build from this)
- The brief's row 28 (CLAUDE_DESIGN_PROMPT L211, superseded by MOTION_SCRIPT section 7): the outgoing page fades 150 ms, the exhibit letter wipes in from the left over 400 ms, the incoming page rises 12 px, on Framer AnimatePresence.
