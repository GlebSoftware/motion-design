# Always (web)

The floor every live web effect meets. Web and both director prompts point here from B6 and B7 by path and list only
their overrides (`always-web.md budgets, overrides: phone count 4k`). motion-design builds to the ALWAYS
block, judges the result against the budgets, and runs the acceptance tests before it saves the piece. The format these
prompts follow is [director-prompt.md](director-prompt.md).

## ALWAYS (web)

```
ALWAYS (web)
- Live path animates transform and opacity (clip-path and filter sparingly). Width, height, top and left never tween;
  layout changes go through layout/layoutId (React) or animateLayout (vanilla).
- Numbers come from the tokens file. Springs for things people touch, tweens for things that arrive; enter ease-out,
  exit ease-in at 40 to 50 percent of the entrance; opacity and color never bounce.
- Motion 14 traps: visualDuration needs bounce or duration beside it; children stagger through delayChildren: stagger()
  (staggerChildren is the old API); vanilla animate() takes `ease`; scroll() calls back with (progress, info); stagger
  from "random" is unseeded, so anything rendered uses a seeded order.
- One hero per viewport; one WebGL canvas per viewport; every move has a reason (the subject's mechanism or feedback).
- Reduced motion: every component ships its static twin (no pins, no travel, no loader, counters at their final values,
  route changes as 100 ms crossfades, cursor off). <MotionConfig reducedMotion="user"> or gsap.matchMedia().
- Native scroll. Lenis only when the prompt asks for it (lerp 0.2, smoothWheel, syncTouch false, off under reduced
  motion). No scroll-snap on long content, no preventDefault on wheel or touch, no change to scroll speed or direction;
  anchors, Space, PageDown, arrow keys and find-in-page keep working.
- Off-screen pause: IntersectionObserver stops every loop and canvas out of view; visibilitychange stops everything in a
  hidden tab; canvases render on demand.
- Ambient that starts by itself stops within 5 s, or the page ships a visible pause control (WCAG 2.2.2). With a pause
  control, ambient windows may run until 12 s after the last input, then stop to save battery.
- WCAG 2.2 AA: text >= 4.5:1 (large >= 3:1) on every frame, over moving backgrounds too; focus visible (2 px, offset
  2 px, >= 3:1) and never covered by sticky bars or cursors; targets >= 24x24 px; hover and focus content dismissible,
  hoverable and persistent; every hover effect has a focus-visible twin; <= 3 flashes per second and no saturated red
  flashes (2.3.1); motion is never the only carrier of information.
- Content in the DOM: canvases aria-hidden with the same facts as text; one H1; split text keeps its accessible name;
  loaders aria-hidden with no focus trap; route changes move focus and are announced.
- LCP: the hero's text comes from server HTML and shows at first paint, or rises through masks as CSS keyframes that
  start at first paint and finish by 0.65 s (never at opacity 0 waiting for JS, never behind
  a loader longer than 1.4 s); effect chunks load after first paint; intros cause CLS 0; INP <= 200 ms (state first,
  animation second).
- Frame 0 is a finished composition (poster or still) on every tier; a CSS keyframe reveal that starts at first paint
  counts as frame 0.
- Copy and facts come only from Gleb or the site; placeholders named in A4 or A6 block shipping the site and the gallery
  push, and prototypes may carry them.
- Touch: hover effects sit behind (hover: hover) and (pointer: fine); touch gets tap feedback.
- Safari and iOS: size stages in lvh or svh; ignore resizes that change nothing (URL bar); sticky breaks under an
  overflow: hidden ancestor (use overflow: clip); feature-detect requestIdleCallback, View Transitions and scroll
  timelines; Low Power Mode caps rAF at 30 fps.
- Tiers: no hardware guessing. Tier S (static) is for reduced motion, no WebGL2, or a failed or lost context; slow
  devices step down at runtime (DPR first, then counts, at a calm frame) and never drop to stills.
- Pinned versions: motion 14.6.0, gsap 3.15.0, three 0.186.x (or what the repo pins); a new animation library needs a
  line in A8 or C2.
```

## Budgets per device

| Budget | Desktop (Iris Xe: 1536x864 @1.25, 1920x1080 @1) | Phone (390x844 @3: mid-range 2022 Android, iPhone Safari) | Measured by |
|---|---|---|---|
| Frame rate | 60 fps; p99 interval ≤ max(17.5 ms, control p99 + 1 ms) during a scripted scroll or sweep | 30 fps floor; p75 ≤ 33 ms; step-down before stills | `perf.mjs --scroll`, `--sweep` |
| Effect cost per frame | main thread median ≤ 2 ms, p95 ≤ 4 ms; GPU ≤ 4 ms at a 1920x1080 drawing buffer | the step-down ladder decides; main thread p95 ≤ 8 ms under 4x CPU throttle | `perf.mjs` (`--device phone390 --throttle 4`) |
| DPR | cap 1.5 (canvas) | cap 1.5, rungs to 1.0 and 0.75 | code read; `perf.mjs` |
| Counts (particles, instances) | stated per piece (for example 32k); triangles < 20k for a terrain-class mesh | stated (for example 8k); rungs to 4k | code read |
| JS | first load ≤ 180 KB gz before the effect chunk; effect chunk size stated | same; effect chunk after LCP | production build output |
| Assets | hero scene ≤ 400 KB including geometry; plates ≤ 90 KB WebP each | same, lazy | file sizes |
| Web vitals | LCP ≤ 1.8 s (2.5 s is "good"); CLS ≤ 0.05 page-wide and 0 from the effect; INP ≤ 200 ms | LCP ≤ 1.8 s on a mid-range phone | `perf.mjs <url>` |
| First effect frame | ≤ 600 ms after FCP (warn to 1000 ms), the poster holds the slot until then | same | `perf.mjs <url>` |
| Long tasks | none > 50 ms from the effect after its first frame | same | `perf.mjs` |
| Idle | 0 frames in 5 s of idle after the ambient window; 0 off screen; 0 in a hidden tab | same | `perf.mjs --idle 5` |
| Timing caps | loader ≤ 1.4 s; copy readable ≤ 0.65 s; route transition ≤ 1.0 s; feedback ≤ 150 ms | same | named stills at those times |

**Why the frame rule reads against a control loop.** On this machine an empty requestAnimationFrame loop ran an 18.0 ms
median under the same load, and a fixed 17.5 ms rule failed 214 of 302 frames that the control loop dropped too. So
`perf.mjs` runs the control loop every time and passes p99 ≤ max(17.5 ms, control p99 + 1 ms); main-thread and GPU
milliseconds are the budgets that say whether the effect itself is slow. In steady state no frame exceeds 2x the control
median. GPU timings from a headless run are indicative. Phone intervals under 4x throttle are reported, and judged only
when the throttled control loop is clean.

## Acceptance tests

Commands run as `node "$LIB/lab/<tool>.mjs" ...`. `<proto.html>` is the standalone prototype whose LAB line maps t to
intro, u, r and state; `<url>` is the integrated page served from a production build (the Next.js rules in the
motion-design skill's `references/machine.md`). Light tests run first. Heavy ones run one at a time after
`status.mjs --class heavy` exits 0; every lab browser takes the machine-wide lock, so they queue.

| # | Test | Command | Class | Pass |
|---|---|---|---|---|
| 1 | Static scan | `audit.mjs <proto.html>` for the prototype; the `rg` scan below for changed repo files | light | 0 hits left after reading each one |
| 2 | Named stills | `stills.mjs <proto.html> --named stills.json --sheet --size 1536x864`, again with `--size 1920x1080` and with `--size 390x844 --query tier=phone`; add `--gpu` for WebGL. Hover, focus and pressed states are rows too (the LAB line maps them to t) | light (2D), heavy (WebGL) | every still matches its "should" line; one sentence per still; 1 to 2 fixes per round |
| 3 | Frame-exact seek | `audit.mjs <proto.html>` (`--gpu` for WebGL) | light (2D), heavy (WebGL) | no FAIL (determinism, console errors, network hosts) |
| 4 | Swipe landings | `stills.mjs <proto.html> --named landings.json --sheet`: one row per 311 px desktop swipe and per 750 px phone flick (the phone rows with `--size 390x844 --query tier=phone`), t taken from the SCROLL MAP's px table through the LAB line; `perf.mjs <url> --scroll` runs the real swipes on the integrated page | light (2D), heavy (perf) | each landing sits in a hold, at least 60 px from a move |
| 5 | Perf | `perf.mjs <proto.html> --sweep --device desk1536 --json perf.json`; `perf.mjs <url> --scroll` with `--device desk1536`, `--device desk1920`, and `--device phone390 --throttle 4`; `perf.mjs <url> --idle 5` | heavy | the budget table; exit 0 |
| 6 | Vitals and weight | `heavy.mjs --label build -- npx next build` for chunk sizes (first-load JS and the effect chunk, gz); `perf.mjs <url>` for the LCP element and time, CLS through the intro, and long tasks during input (the INP check) | heavy | the budget table |
| 7 | Reduced motion | `audit.mjs <proto.html> --reduced`; `stills.mjs <proto.html> --named stills.json --sheet --query reduced=1` | light (2D), heavy (WebGL) | static twins only: no pin, loader, cursor or travel; counters final |
| 8 | Keyboard | no lab command yet. Code read: tab order follows the DOM, every `:hover` rule has a `:focus-visible` twin, route changes move focus. C8 lists the expected tab order and Gleb tabs through once on the integrated page | none | everything reachable, focus visible and uncovered |
| 9 | Contrast and flashes | `lint-director.mjs <file>.director.md` computes every B2 text/ground pair (rubric V6); `audit.mjs <proto.html> --flashes`; text over moving grounds is read off the test 2 sheet at the frames where it crosses | light | ≥ 4.5:1 (large ≥ 3:1); ≤ 3 flashes per second |
| 10 | Touch | the phone rows of test 2 (no custom cursor, no hover-only content); code read: hover rules sit behind `(hover: hover) and (pointer: fine)`, every control has tap feedback | light | pass |
| 11 | WebKit | no lab command yet. C5 records "WebKit: not run"; Gleb checks once on an iPhone when the piece pins, sizes in lvh or uses WebGL | none | URL-bar resizes neither restart nor re-measure; sticky works; fallbacks run |
| 12 | Interrupts | no lab command yet. Code read against each component's INPUT line; Gleb tries rapid hover in and out, a double click mid-transition, back and forward mid-transition, a resize mid-scroll, scrolling back up through a scrub, and a deep link to an anchor | none | no stuck or wrong state |
| 13 | Console and overflow | `audit.mjs <proto.html> --overflow` (console errors come with every audit) | light (2D), heavy (WebGL) | 0 errors; 0 Motion, R3F or hydration warnings; no `scrollWidth > clientWidth` |
| 14 | Gallery | `save-piece.mjs <piece or folder> --title "..." --kind web --prompt <file>.director.md --process PROCESS.md --perf perf.json --stills <sheet.jpg>` (`--kind both` for dual-mode pieces), then a feature branch and a pull request | light | PII scan clean; saved; PR open; Part C filled |

**Test 1 scan for changed repo files** (Git Bash; read every hit, then fix it or note why it passes):

```bash
rg -n -e "staggerChildren" -e "from: ?['\"]random" -e "transition: ?all" -e "scroll-snap" -e "preventDefault" \
   -e "visualDuration" -e "box-shadow" -e "[\x{2013}\x{2014}]" -e "TODO|PLACEHOLDER|lorem" <changed files>
rg -n "animate.*\b(width|height|top|left)\b" <changed files>
```

A `visualDuration` hit passes when `bounce` or `duration` sits beside it; `preventDefault` passes when it is off wheel
and touch handlers; `box-shadow` passes when nothing animates it. Inline numbers outside the tokens file and unpinned
versions in `package.json` or CDN URLs are read from the diff.
