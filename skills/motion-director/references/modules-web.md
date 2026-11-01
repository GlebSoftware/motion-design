# Web modules

The effect modules for TYPE web and for the site half of TYPE both. Each module lists the block lines it requires, the
spec lines with their defaults (the numbers the director writes unless the ramble or the repo gives others), the
questions worth asking, and the QA stills. Blocks follow the COMPONENT grammar in `$LIB/prompts/director-prompt.md`
section 6. The floor every block meets is `$LIB/prompts/always-web.md`, cited by path. motion-design builds the
blocks with its `references/web-effects.md`.

Read the repo before any of this (SKILL.md step 2). Tokens, stack, copy rules and existing motion components answer
most of a web prompt, and every question a file answers is one Gleb never hears.

## Contents

1. [Scope: effect, section, site](#1-scope-effect-section-site)
2. [From module to prompt](#2-from-module-to-prompt)
3. [Load hero intro](#3-load-hero-intro)
4. [Scroll scene](#4-scroll-scene)
5. [3D / WebGL hero](#5-3d--webgl-hero)
6. [Page and route transition](#6-page-and-route-transition)
7. [Custom cursor](#7-custom-cursor)
8. [Loader](#8-loader)
9. [Micro-interactions](#9-micro-interactions)
10. [Text reveal and in-view reveal](#10-text-reveal-and-in-view-reveal)
11. [Data viz](#11-data-viz)
12. [Interactive demo](#12-interactive-demo)
13. [Patterns the director names](#13-patterns-the-director-names)
14. [TYPE both: the bridge](#14-type-both-the-bridge)

## 1. Scope: effect, section, site

| SCOPE | Covers | Files | Prose word cap (G10) |
|---|---|---|---|
| effect | one component, or one family of small controls that share tokens (a micro-interaction set, a cursor, the route transition) | one prompt, 1 to 6 C blocks | 2,000 |
| section | one section and the modules inside it (a hero is usually load intro + scroll scene + 3D + text reveal), plus the neighbors it touches (the bar's Buy button, the next section's entrance) | one prompt; C blocks in page order, global chrome last | 3,000 |
| site | a site motion system: shared tokens, rank, bans, chrome, speed caps | one system prompt plus one prompt per set piece, each linked from the system prompt | 3,000 per file; each set piece takes its own scope's cap |

- **A set piece is anything with its own gate:** a scroll scene, a 3D hero, a loader, a centerpiece figure. Each one
  gets its own file, its own numbers and its own named stills. A site brief that named seven centerpieces in passing
  left all seven for the builder to invent.
- **The system prompt** (`<date>-<project>-motion-system.director.md`) holds what every page shares: the tokens file
  (EASE, SPRING, DURATION, STAGGER, FOLLOW), the rank (which set piece owns the hero slot on each route; one hero per
  viewport), the speed caps, the chrome components (cursor, transitions, loader, nav), the project's bans, and a SET
  PIECES table: `| Set piece | Route and section | Prompt | Status |`.
- **Set-piece prompts** cite the system prompt's tokens file by path and never restate a value (contract rule 2).
- A "my site" ramble that names several effects starts with the system prompt. The director then asks which set piece
  comes first (default: the one above the fold on `/`).
- **Growth:** an effect prompt that gains a second module becomes a section prompt; a page that gains a second set
  piece moves its shared tokens into a system prompt.

## 2. From module to prompt

Header values: `TYPE: web`, `SCOPE (web): effect | section | site`, `MODULES (web):` from load-intro, scroll-scene,
3d-hero, transition, cursor, loader, micro, text-reveal, data-viz, demo.

Block lines per module (contract section 4; the linter's W1 row fails a missing line once the block's module is known,
see below):

| Module | TRIGGER, FRAME, STATES, REDUCED, QA | SCROLL MAP | MOBILE, PERF, FALLBACK | INPUT | A11Y | LAB |
|---|---|---|---|---|---|---|
| load-intro | yes | | | | | TYPE both |
| scroll-scene | yes | yes | yes | | yes (keyboard scroll) | TYPE both |
| 3d-hero | yes | | yes | with pointer parallax | yes | TYPE both |
| transition | yes | | | yes | yes | TYPE both |
| cursor | yes | | | yes | yes | TYPE both |
| loader | yes | | yes | | yes | TYPE both |
| micro | yes | | | yes | yes | TYPE both |
| text-reveal | yes | | | | | TYPE both |
| data-viz | yes | | | | when it has tooltips | TYPE both |
| demo | yes | | | yes | yes | TYPE both |

How the linter reads a block: the heading is `## C<n>. <Name> (owner: <file>) (module: <module>[, <module>])`; each
field starts a line (`TRIGGER.`, `STATES.`); continuation lines are indented 2 spaces or more, or are table rows; a blank
line ends the field. Name the modules in the heading (or on a `MODULE.` line) whenever the header lists several: the
linter then fails every missing line those modules need. Without them it infers one module from TRIGGER (scroll, route,
hover or press, load); an inferred scroll or load block under a header that lists `3d-hero`, `scroll-scene` or `loader`
still fails a missing MOBILE, PERF, FALLBACK or A11Y, and other inferred lines only warn. Write curves and
springs as B3 token names in the blocks: an inline `cubic-bezier(` outside B3 fails G5, and zeta or Hz outside B3 warns.

**The floor stays in one file.** B6 and B7 cite `$LIB/prompts/always-web.md` and list only overrides (`always-web.md
budgets, overrides: phone count 4k`). Its ALWAYS block covers the transform-only live path, reduced-motion twins,
native scroll, off-screen pause, the 5 s ambient rule, WCAG 2.2 AA, LCP and INP, frame 0, tiers and pinned versions. A
block repeats a floor rule only to set a stricter number.

Defaults every module starts from:

| Thing | Default |
|---|---|
| Devices | desk1536@1.25 (Gleb's Surface Pro 9, Iris Xe, primary) · desk1920@1 · phone390@3; a WebKit smoke when the piece pins, sizes in lvh or uses WebGL |
| Speed caps | copy readable by 0.65 s; a loader 1.4 s at most; the work within 3 to 4 swipes of 311 px (phones: 750 px flicks); route transitions 1.0 s at most; feedback within 150 ms |
| Stack | the repo's, with versions from `package.json`; standalone: vanilla Motion 14.6.0 in one file (`motion-ui`); a new animation library needs an A8 line |
| Tokens | the repo's tokens file; with none, the `motion-react` `tokens.ts` values and the default paper palette, said in A8 |
| Default paper palette | from `$LIB/templates/three-studio` TOKENS plus two derived tones: ground `#F0EDE8`, ink `#1C1B1A` (14.73:1 on ground), muted `#5E5A53` (5.87:1 on ground, 4.92:1 on corner), corner `#DEDAD3`, accent `#FF5A1F` (only on fills and marks; ink labels on it at 5.52:1; accent on ground is 2.67:1, so it carries no text). `ad-scenes` uses the same paper as its card `#F3F1EC` on a dark stage `#0F0F0E` |
| Prototype | standalone first (the project's `qa/<piece>-proto/` or `$LIB/out/<slug>/`; `clean.mjs` keeps a folder that holds `index.html`) with a lab mode; integration after the gate; QA on a production build |
| Rank | one hero move per viewport; secondaries at 50 to 70 percent of its travel, 100 to 200 ms later; ambient under 5 percent |
| Reduced motion | a static twin per component |
| Phones | the same choreography on tier C with step-down; no hardware guessing |

## 3. Load hero intro

MODULES `load-intro`. Heard as: "when you land", "opens with", "intro". Ask: nothing when the repo holds the copy.

```
TRIGGER.  load; clock from first paint; every visit
FRAME.    frame 0 is the server HTML at first paint: poster, eyebrow and the H1 in its masks; the H1 rise runs as CSS
          keyframes from first paint (no JS), so the LCP element paints with it and never sits at opacity 0
STATES.   0.10 s eyebrow types on at 2 characters per frame
          0.15 s H1 characters rise through masks, 25 ms apart, 0.75 s on EASE.expo (or words 90 ms apart, 0.8 s quint)
          0.40 s lead rises 12 px with opacity, 0.6 s on EASE.enter
          0.70 s CTAs scale in on SPRING.premium, 60 ms apart
          copy readable by 0.65 s; everything settled by 1.6 s
          after the intro, ambient under 5 percent of the hero's travel on 8 to 14 s sines, stopping within 5 s
FALLBACK. CSS keyframes run the copy from first paint (no hydration dependence); a failsafe shows the final state at 1.6 s
REDUCED.  the final state at first paint, no travel
QA.       t 0, 0.3, 0.65, 1.2, 2.0 s; perf.mjs records the LCP element (the H1) and its time, budget 1.8 s
```

The H1 is the LCP element and lives in server HTML. A masked rise is allowed only as CSS keyframes that start at first
paint and finish by 0.65 s; an intro that waits for JS to reveal the H1 delays LCP and fails always-web. Rank: one hero move; everything else is a secondary.

## 4. Scroll scene

MODULES `scroll-scene`. Heard as: "as you scroll it", "scrolls through", "Apple-style" (scrub); "sticks", "pinned"
(pin); "parallax" (speeds 1.0, 0.5 and 0.2; body copy stays out of it). Ask: M-SCRUB when play versus scrub is open; M-PHONES.

### 4.1 The scroll map

- **Pin length in px with a vh term, capped in px:** `P = clamp(minPx, k × 100lvh, maxPx)`. A swipe is measured in
  pixels, so a pin sized in vh alone costs tall screens extra swipes. k is 1.5 or less per scene; the whole pinned run
  before the primary content is about 2 viewports (3 to 4 swipes) at most. Phones may state P in px outright: k × 100lvh
  is at most about 1,400 px there, under the 1,560 to 1,600 px two flick landings need, so the clamp would sit at its floor.
- **Progress:** `u = (scrollY - section top) / P`; release `r = (scrollY - top - P) / (0.5 × 100lvh)` on desktop and
  `/ (1 × 100lvh)` on phones.
- **Segments:** every move and hold with its u range. Holds are the longest segments, and the last hold is the longest.
- **px table** at 1536x864, 1920x1080 and 390x844, each with its own P.
- **Swipe landings:** desktop swipes of 311 px (Gleb's trackpad) land at 311, 622, 933, ... px; phone flicks of 750 px
  (iOS momentum: velocity × 0.998 per ms) land at 750, 1500. Each landing sits inside a hold, at least 60 px from a
  move. Phones get their own split when the desktop split fails there. The landings become `landings.json` for
  always-web test 4.
- **Captions a flick crosses:** the first 750 px flick sweeps through any hold before it in about 0.5 s, too fast for a
  caption that rises on entry and exits on leave. Every captioned hold is either a landing or keeps its caption readable
  after the flick passes (phones stack the captions as rows that stay on screen); W2 checks it.

Procedure:

1. P per viewport: 1536x864 with `clamp(1180px, 140lvh, 1240px)` gives 140 × 8.64 = 1210 px.
2. Segment px = round(u × P).
3. For each landing n × 311 (n × 750 on phones), find its segment and its distance to the nearest move edge.
4. Move a boundary, or change k, until every landing clears 60 px and holds stay longer than moves.
5. Repeat at the clamp floor (the viewport height where k × 100lvh drops under minPx).

Worked map with all three viewports and both flick landings: `examples.md` section 3, C1.

### 4.2 Block lines

```
TRIGGER.  scroll-scrub through FOLLOW; captions in-view per hold (play on entry, reverse on exit)
FRAME.    section height calc(100lvh + P); sticky 100lvh stage; what follows it and at which z
SCROLL MAP. P, u, r, the segment table with px at three viewports, the landings
STATES.   one hero move per segment with its token; holds carry a 2 percent push; the scene scrubs, text is triggered,
          so text never moves while it is read; copy moves only after the user scrolls; DOM labels follow the camera
INPUT.    native scroll; FOLLOW (zeta 1, 3.5 Hz) smooths the scene; keyboard scroll and find-in-page keep working
MOBILE.   own split and P; lvh or svh units; a URL-bar resize neither re-measures nor restarts the scene
REDUCED.  no pin (section 100lvh); still plates stacked with their captions
FALLBACK. no JS: the plates and captions, static
A11Y.     captions are DOM text in reading order; nothing hides behind the pin
PERF.     render on demand while FOLLOW is unsettled; transform and opacity only
NEVER.    scroll-snap, wheel or touch preventDefault, a changed scroll speed or direction, parallax on body copy
QA.       a still at every hold midpoint and move midpoint, a release still, the landings set, phone and reduced sets;
          scrubbing back up shows the same states
```

Engine by repo:
- Motion: `useScroll({ target, offset: ["start start", "end end"] })` with `useTransform` for DOM.
- GSAP ScrollTrigger when the repo already uses GSAP: `pin`, `start: "top top"`, `end: "+=" + P`, `scrub` (0.5 to 1,
  or `true` plus FOLLOW in the scene), `anticipatePin: 1`, `invalidateOnRefresh: true`, `gsap.matchMedia()` for
  breakpoints and reduced motion, `useGSAP()` cleanup in React.
- CSS `animation-timeline: view()` for simple reveals where supported.
- Smooth scrolling is native scroll plus FOLLOW. Lenis only on request: lerp 0.2, smoothWheel, syncTouch false, off
  under reduced motion, `data-lenis-prevent` on nested scrollers; with GSAP, `lenis.on("scroll", ScrollTrigger.update)`,
  Lenis on `gsap.ticker`, `lagSmoothing(0)`.
- Release and handoff: r over 0.5 lvh on desktop, 1 lvh on phones; something carries the eye across the edge (the
  object closing, a line continuing).

## 5. 3D / WebGL hero

MODULES `3d-hero`. Heard as: "3D", "WebGL", "particles that form", "follows the mouse". Ask: M-ASSETS (a GLB, or real
dimensions), M-PHONES. Needs B2 MODEL and B3 CAMERA. Read `$LIB/reference/research/prompts-3d-interactive-skillry.md`.

**Tiers** (no hardware guessing: iOS caps `hardwareConcurrency`, many phones report 4 GB of `deviceMemory`):

| Tier | Who | What |
|---|---|---|
| A | desktop | DPR cap 1.5, full counts |
| C | under 768 px | lighter counts, phone poses, DPR cap 1.5, contact shadow only |
| S | reduced motion, no WebGL2, a failed or lost context | the poster and still plates; slowness never drops here |

Spec lines with defaults:
- **Engine and weight:** R3F with drei (three r186 pinned) when the repo has them; raw WebGL2 for a one-program scene
  (the Facets engine shipped 10.7 KB plus a 7.3 KB worker gzipped, and the home route carried no three.js).
- **Counts per tier:** particles, instances, triangles (Facets: 32,768 desktop and 8,192 phones; a terrain under 20k
  triangles; points instanced; no runtime heightmap displacement).
- **Step-down ladder** in PERF (section 13).
- **Loading:** the chunk through `next/dynamic` with `ssr: false` after first paint, on an idle callback with a 600 ms
  timeout (a plain timeout where `requestIdleCallback` is missing, as in Safari); `renderer.compileAsync` and
  `KHR_parallel_shader_compile`; data built in a worker.
- **Poster:** a WebP of the rest pose in server HTML is frame 0 (`stills.mjs proto.html --t <rest> --gpu --webp 78`;
  SVG only for a 2D mark); the canvas crossfades over it on its first frame,
  0.4 s on a quart ease.
- **Render on demand:** frames only while the intro runs, the follower is unsettled, a fade runs, or an ambient window is
  open (30 fps; it stops within 5 s of the last input unless the page ships a pause control); 0 fps off screen
  (IntersectionObserver) and in a hidden tab; R3F `frameloop="demand"` with `invalidate()`; one canvas per viewport,
  unmounted 50 percent out of view.
- **Camera:** fov 30 to 50; never exactly overhead; every stop at zero velocity; it settles slower than its subject;
  ambient azimuth ±1 to 3 degrees on 14 s and elevation ±0.6 to 1 degree on 11 s; pointer parallax on fine pointers
  only, 0.2 to 0.35 units on a critically damped spring of 1.2 Hz.
- **Look:** materials and lights as numbers; bloom only as a stated budget on named elements (threshold and intensity)
  or none; the background pixel measured to match the page ground; labels live in the DOM and the scene draws no text.
- **Budgets:** GPU 4 ms and main thread 2 ms a frame or less on Iris Xe at a 1920x1080 drawing buffer; no allocations in
  `useFrame`; uniforms only per frame; no layout reads per frame; first 3D frame within 600 ms of FCP; hero scene 400 KB
  or less with geometry.
- **Context loss:** tier S in place; rebuild from CPU copies on restore.
- **three r186 traps:** `PCFSoftShadowMap` is gone (use `PCFShadowMap` with `shadow.radius`); `TextGeometry` takes
  `depth`.
- **A11Y:** the canvas is `aria-hidden`; every figure it shows also exists as DOM text.
- **QA:** named stills per state on desktop, phone and reduced (`--gpu`, a heavy job); always-web tests 5 and 6.

Start: `three-studio` for lights, materials and the contact shadow; `dual-mode` for the two clocks. Worked prompt:
`examples.md` section 3.

## 6. Page and route transition

MODULES `transition`. Heard as: "page transitions", "when you click a project it expands".

```
TRIGGER.  route change (link click, back, forward); every time
FRAME.    the cover's z above the page; what each route shows on its first frame
STATES.   outgoing holds still or fades 150 ms; a cover (if any) wipes in 0.4 s on a quart ease; the route is pushed only
          once covered; incoming rises 12 px, opaque from its first frame, 0.5 s ease-out; total 1.0 s at most; exits at
          40 to 50 percent of the entrance; while the route loads, the cover stays alive (a 1 to 2 percent push and a
          readiness hairline) and never shows a spinner
INPUT.    a second click mid-transition redirects the destination; covers never stack
A11Y.     focus moves to the new main element or H1; the change is announced (Next's announcer or a live region)
REDUCED.  a 100 ms crossfade
QA.       0, 150, 400, 600 and 1000 ms after the click; back and forward
```

- **Engine:** the View Transitions API where supported (same-document `document.startViewTransition`,
  feature-detected), a Motion overlay elsewhere. In the Next.js App Router, `AnimatePresence mode="wait"` keyed by
  pathname gives enters; exits need the old route frozen (a frozen-router wrapper) or the View Transitions path, and the
  block names which.
- **Shared element** (card to detail): `layoutId` on card and title on SPRING.premium (0.4 to 0.5 s, bounce 0.1 to
  0.15); the body fades in 0.15 s after the morph; the radius is set through `style` so it is scale-corrected.
- **Scroll:** reset to the top on push; restore on back and forward, where the cover is skipped or reversed.

## 7. Custom cursor

MODULES `cursor`. Heard as: "custom cursor", "little circle", "magnet".

| State | Look |
|---|---|
| default | 8 px ring (1.5 px stroke) on a spring (zeta 0.9, 6 Hz) and a 3 px dot that tracks exactly |
| links, buttons | 32 px, filled 10 percent, 30 percent magnetic pull toward the element's center |
| named targets (cards) | 72 px solid with a 12 px label that appears 80 ms after the grow |
| drag, disabled | when the site uses them |

- Mounts only on `(hover: hover) and (pointer: fine)` with motion allowed; off on touch, under reduced motion, over text
  inputs (the native I-beam stays) and when the pointer leaves the window.
- The native cursor hides only after the custom one has drawn its first position; `pointer-events: none`,
  `aria-hidden`, transform only, one rAF writer, target rects cached on enter (no layout reads per move).
- `mix-blend-mode: difference` only with a budget: it is costly on large layers, notably in Safari.
- It never covers the focus ring or the hit target; keyboard users get the same states through `:focus-visible`.
- REDUCED: off. QA: a still per target type with hover; touch emulation shows no cursor.

## 8. Loader

MODULES `loader`. Heard as: "loading screen", "preloader", "splash". Ask: nothing; a loader gets the defaults.

```
TRIGGER.  first visit per session (a sessionStorage key); ?loader=1 forces it, ?loader=0 skips it; never under reduced
          motion; a document that reaches the gate later than 1.2 s after navigation skips it
FRAME.    a full-viewport overlay above the page; the content is in the DOM underneath from the start
STATES.   capped at 1.4 s from first paint, then exit no matter what; 0.6 s minimum so it reads; exit as soon as real
          progress reaches 1; progress follows real loading (fonts, the hero's assets, the first WebGL frame) through a
          critically damped 0.125 s lag and never runs ahead; any key, click, touch or wheel jumps to a 0.3 s exit; the
          last shape lands on the hero's pixels, so the curtain opens onto the same image
MOBILE.   the same timing; SVG and CSS only
PERF.     the loader path ships no WebGL and no GSAP; LCP is not delayed
FALLBACK. a no-JS CSS failsafe opens at 1.1 s; the overlay is hidden at the cap in every case
A11Y.     the loader is aria-hidden and traps no focus; the skip link works
REDUCED.  no loader
QA.       frame-exact stills through a seek hook (?loader=1&ldrseek=1 at 0, 170, 340 ms, ...); a skip test, a
          late-document test, a no-JS test
```

The ban list's Learned table holds the reason: a 3.2 s loader that ran ahead of real loading read as "an absolute
eternity".

## 9. Micro-interactions

MODULES `micro`. Heard as: "buttons feel nice", "squishy", "satisfying". SCOPE effect: one block per control family
(Button, Toggle, Nav marker, ...), all on one token set.

| Thing | Default |
|---|---|
| Feedback | starts within 100 to 150 ms |
| Press | scale 0.96 to 0.98 on SPRING.touch (visualDuration 0.25, bounce 0.2) |
| Hover lift | 2 to 4 px |
| Color | tweens over 0.15 s; never springs |
| State | commits first; the animation decorates it (INP 200 ms or less) |
| Magnetic | 8 to 14 px of pull, y at 0.6 of x, spring 0.3 s with bounce 0.3; home 0.45 s with bounce 0.35 |
| Tilt | 7 degrees per axis at most (4 on tall cards), perspective 1200 to 1400 px; only media tilts, text stays flat |
| Toggles, indicators | two edges on two springs, the leading edge faster, drawn with x and scaleX, for a liquid stretch |
| Loading | a spinner only after 150 ms, kept 400 ms or more once shown; a success check draws in 0.45 s on expo |
| Toasts | in on a spring, out 40 percent shorter on ease-in; a `role="status"` region mounted before first use; held 0.3 s per word + 0.5 s; hover or focus pauses the hold |
| Shadows | the opacity of a pseudo-element; box-shadow never animates |
| Parity | hover sits behind `(hover: hover)`; touch gets tap feedback; `:focus-visible` mirrors hover; `press()` and `whileTap` keep Enter and Space working |
| Reduced | no travel or scale; color and opacity changes of 150 ms or less |
| QA | per control: rest, hover, pressed (60 ms into the press), focus-visible, disabled, loading at 200 ms |

Every block carries INPUT and A11Y. Worked prompt: `examples.md` section 4.

## 10. Text reveal and in-view reveal

MODULES `text-reveal`. Heard as: "text comes in letter by letter", "types out", "when it comes into view", "fades in
as you go".

- **Unit and stagger:** characters 25 to 30 ms, words 60 to 120 ms, lines 120 ms; travel 105 percent through a line mask
  (`padding-bottom: .08em; margin-bottom: -.08em`, so descenders survive).
- **Duration:** 0.6 to 0.8 s on expo (type) or quint. Per-glyph motion only on display lines and short labels; body
  paragraphs move as whole lines.
- **Splitting:** after `document.fonts.ready`; lines re-split on resize; the accessible name stays (`aria-label` on the
  parent, pieces `aria-hidden`; GSAP SplitText has an aria option); CLS 0.
- **Typing:** 2 characters per frame for mono labels; the caret blinks only when idle; counts land whole (a count typed
  digit by digit is a (hard) ban).
- **In-view reveals:** rise 16 px, 500 ms, at 20 percent in view, once, 60 ms stagger, 6 children at most; ranked so most
  blocks enter still (fade-and-rise on every element is a (default) ban).
- **REDUCED:** opacity only, 200 ms or less, or the final state. **QA:** mid-reveal and settled stills at phone width.

## 11. Data viz

MODULES `data-viz`. Heard as: "numbers count up", "chart draws".

- **Real data from a file in the repo,** cited by path; nothing implies a count, rate or ratio the source does not give.
  Counts are data-bound (`{NAME from path}` in A5). Client and research data stay in the project; the gallery copy runs
  on synthetic data of the same shape (contract rule 11).
- **Order:** axes, labels and units appear before the data; no figure without its labels; nothing reads "000" first.
- **Counters:** once at 50 to 60 percent in view, 1.2 to 1.4 s ease-out, tabular numerals; the final value is in the
  server HTML (the animation is visual only, with no live-region chatter); a motion value renders it without React
  re-renders.
- **Bars** grow from the baseline (`scaleY` or `scaleX` with the origin on the axis) in 0.5 to 0.6 s with a 40 to 80 ms
  stagger. **Lines** draw by `pathLength` over 1.2 s ease-in-out, optionally with a leading dot; tooltips follow the line.
- **Scale:** SVG under 1 to 2k marks, Canvas above; D3 for scales, Motion or CSS for the animation; hundreds of marks get
  one WAAPI or CSS animation each from one call (805 separate JS tweens froze a phone).
- **REDUCED:** the final state. **QA:** stills at 0, mid and settled; the numbers on screen match the data file.

## 12. Interactive demo

MODULES `demo`. Heard as: "you can play with it", "drag it", "explode button". B5 may carry sound here (and only here).

- **State machine** written out: states, events, guards. Inputs during a transition are queued or ignored by a
  written rule; loops ("shake every few seconds") cancel and reset on a state change.
- **First frame:** a finished idle state; an affordance hint after 3 to 5 s idle, capped.
- **Honest mechanism:** the result is read from the mechanism itself ("every toggle flip must be caused by a
  marble", godsboy7777-150194); synthetic data with asserted invariants (client data stays out).
- **Parity:** keyboard and touch do everything the pointer does; hover labels also show on focus; Explode and Reset
  buttons for anatomy pieces (aichrislee-938609).
- **DEMO path for recording:** scripted inputs from t = 0 (or `renderAt(t)`), a `?t=` jump, a square 1080 framing that
  reads at phone size.
- **Sound** only after the first click, with a mute toggle; 60 fps on Iris Xe; 0 console errors.
- **REDUCED:** states snap with fades of 150 ms or less; no shake. **QA:** a still per state and a recorded DEMO run.

## 13. Patterns the director names

**Step-down ladder** (3D and canvas pieces; written into PERF):
- after 30 frames, each 60-active-frame window reads its p75 frame interval; above 25 ms the next rung applies at a calm
  frame: a hold;
- rungs as DPR cap / count: desktop 1.5/32k, 1.0/32k, 1.0/16k, 1.0/8k; phones 1.5/8k, 1.0/8k, 0.75/8k, 0.75/4k;
- two rungs in a row that each buy under 8 percent mean the cadence is capped outside the page (Low Power Mode, Energy
  Saver): revert that streak and stop stepping;
- slowness never drops to stills; tier S is only for reduced motion, no WebGL2 and context failure;
- R3F equivalents: `<Canvas dpr={[1, 1.5]}>`, drei `PerformanceMonitor` and `AdaptiveDpr`;
- QA freezes the ladder with `?nostep=1`. The lab has no slow-GPU simulator yet: a throttled `perf.mjs <url> --scroll
  --device phone390 --throttle 4` run is the only thing that steps it, otherwise C5 records "ladder: not exercised".

**FOLLOW:** a critically damped spring (zeta 1, 3.5 Hz) between scroll and the scene. It counts as settled when
|Δu| < 1e-4, and the canvas renders only while it is unsettled.

**The 5 s ambient rule:** motion that starts by itself stops within 5 s, or the page ships a visible pause control
(WCAG 2.2.2). With a pause control, an ambient window may run until 12 s after the last input. The simplest compliant
default: ambient opens on input and closes 3.5 s after the last one, then settles over 1.5 s.

**Dual-mode piece:** one `drawFrame(state)`; `renderAt(t)` maps t to state in lab mode, and an on-demand live loop
maps scroll, pointer and time to state on the site (section 14).

**Seek hooks** for live components that are not pieces: `window.__<name>Seek(t)` (a loader's `__ldrSeek`), so QA
stills of a live page are frame-exact.

**Data-bound values:** `{PLAN_COUNT from src/content/plans.ts}` for counts, `{CONTACT_EMAIL from src/content/site.ts}`
for contact data. The prompt names the source; the build reads the value; the public library never holds it.

## 14. TYPE both: the bridge

One piece ships as a site effect and as a film. The director writes the spine once and adds what the film needs.

1. **Spine:** A2 holds one goal sentence per deliverable (Site, Film). CONCEPT, COPY, FACTS, LOOK tokens (one file both
   import), MOTION tokens and BANNED are shared.
2. **A3:** the WEB table, the VIDEO table, and a "Primary deliverable: site" (or film) line.
3. **B4, in this order:** the CUES table, the FILM SHOTS table (each row names its cue or says "film only"), the FILM
   block, then the COMPONENT blocks, each with a LAB line. Keeping CUES and FILM above the blocks keeps them inside B4
   for the linter, which ends a block at the next heading.
4. **B5** covers the film; **B6** covers both (devices and tiers for the site; LAYOUT per aspect and cutdowns for the
   film); **B7** carries performance, render and machine budgets.
5. **B8** adds film-only bans: shake and white flashes stay in the film and never travel back to the site.

**LAB line:**

```
LAB.      renderAt(t) reads cues.ts: inside a cue, t maps linearly onto its site clock (intro seconds, u or r);
          film-only cues set their own state; ?render=1 with ?t= ?u= ?r= ?tier=phone|still ?reduced=1 ?nostep=1
```

**What a component exposes** (motion-design builds it from `references/web-effects.md`):
- `?render=1` (or `?lab=1`) puts it in render mode: `window.MOTION = { width, height, fps, duration, loop }`;
  `window.renderAt(t)` maps film time to intro, u, r or state through the cue table, sets scroll synchronously, sets
  captions without transitions and draws one frame; `window.__ready` after assets.
- Determinism: seeded randomness, ambient phase from t, a scripted cursor path in place of pointer input, no Lenis,
  a fixed DPR (render `--scale 2` for crisp text), `preserveDrawingBuffer: true` only under render.
- `?tier=phone` gives the phone composition, which is the base of a 9:16 film (recomposed from the phone poses: a crop
  of the 16:9 loses the copy column).

**Filling the CUES table:**
1. List every site beat once: the intro, each move and hold with its u range, the release, any input states.
2. Give each a film time on the beat grid: moves start at 10 s per u; holds stretch until their caption gets 0.3 s per
   word + 0.5 s, rounded up to whole beats; cue edges snap to beats (0.5 s at 120 BPM).
3. Add the film-only cues (hook, CTA, end card) with an empty site column.
4. Check the film's copy against the 7-words-per-shot cap: site copy that shares a viewport (H1, lead and CTA) often
   splits or drops a line in the film, logged in A8.
5. The cue table lives in one data file (`cues.ts` in `motion-react`, a JSON block in `dual-mode`), so retiming the
   site retimes the film.

**Build order:** with the site primary (the usual case), build the component with its lab mode from day one, ship the
site, then direct the film on the cue table. With the film primary (an ad with a deadline), build under the render
contract first, then wire the same tokens and cues to the live clock. The FILM block's ORDER line names it, and the
first gate follows the primary deliverable.

The FILM block grammar and the site-to-film translation table live in `$LIB/prompts/director-prompt.md` section 6.
Worked skeleton: `examples.md` section 5.
