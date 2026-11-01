# Frame-exact Motion (rendering Motion animations to video)

Motion (motion.dev) normally runs on the browser clock and hands many animations to WAAPI. A render needs the opposite: time you set, a synchronous paint, the same pixels every time. Motion 14.6 makes that possible with **manual timing** and `processFrame()`.

**Verified in Chrome with motion 14.6.0** (lab test on `$LIB/templates/motion-sequence`): under `MotionGlobalConfig.useManualTiming = true`, a whole sequence created **zero** WAAPI animations (`document.getAnimations().length === 0`); `tl.time = t; processFrame(t * 1000)` gave identical computed values for opacity, `x`/`y`/`scale`/`scaleX`/`scaleY` transforms, SVG `pathLength`, per-value spring/tween transitions and a function segment (counter), seeking forward, backward (5.9 → 1.35 → 7 → 0.4) and past the end, with no extra animation frame; `lab/audit.mjs` passed (pixel-identical across seek order and reload, apart from 1-level anti-aliasing noise).

The recipe:
```js
import { animate, stagger, processFrame, MotionGlobalConfig } from 'https://cdn.jsdelivr.net/npm/motion@14.6.0/+esm';
MotionGlobalConfig.useManualTiming = true;   // 1. before ANY animation exists
processFrame(0);                             //    pin the clock to 0
const tl = animate([ /* segments */ ], { defaultTransition: { autoplay: false } });
tl.pause();                                  // 2. one paused timeline for the whole piece
window.renderAt = (t) => {                   // 3. seconds in, synchronous paint out
  tl.time = Math.max(0, t);
  processFrame(t * 1000);
};
```
Rules: no `stagger({ from: "random" })` (Math.random); no `oklch()`/`color-mix()` keyframes (they jump to the end under manual timing); no `motion/mini` or `animateView` in rendered scenes (browser clock); no `scroll()`/`inView()` triggers (drive those from the timeline); never let a second `animate()` touch a value the timeline owns (it stops that child); measure layout (fonts loaded) **before** building the timeline if keyframes depend on it.

Source citations below: **[MD]** `motion-dom/dist/index.d.ts`, **[MDes]** `motion-dom/dist/es/…`, **[FMes]** `framer-motion/dist/es/…`, **[MU]** `motion-utils/dist/index.d.ts` (all under `$LIB/lab/node_modules/`), **[SRC]** `$LIB/vendor/motion-source/…` (commit fa2079f).

## Contents
- A.1 Answers in one table · A.2 The clock · A.3 What animate() creates · A.4 Seeking per child type · A.5 Springs and determinism · A.6 getAnimations() and double-seeking · A.7 Frame lag and flushing · A.8 stagger and `at` in sequences · A.9 scroll/inView/gestures while rendering · A.10 Recommended renderAt · A.11 Pure-function alternatives · A.12 React scenes · Still unverified · Legacy Motion/Framer patterns to fix

## A.1 Answers

| question | answer (source) |
|---|---|
| Build without autoplay / pause immediately? | Single `animate()`: `{ autoplay: false }` (typed, [MD] `ValueTransition.autoplay`). Sequence: `animate(seq, { defaultTransition: { autoplay: false } })`: `defaultTransition` (minus `type`) is spread into every compiled child ([FMes] `animation/sequence/create.mjs`, end of function), so this is typed and works; a top-level `autoplay` also passes through at runtime but isn't in `SequenceOptions`. Per-segment `autoplay` is **dropped** by the compiler. Or `const tl = animate(seq); tl.pause()` in the same task: `pause()` on an unresolved child calls `flushKeyframeResolvers()` and pauses it before any frame ([MDes] `AsyncMotionValueAnimation.mjs` `get animation()`). |
| Is `controls.time` in seconds? | Yes. Getter/setter convert with `secondsToMilliseconds` in `JSAnimation`, `NativeAnimation`, `AsyncMotionValueAnimation` ([MD] l.1882 "in seconds"; [MDes] `JSAnimation.mjs`, `NativeAnimation.mjs`). |
| Does setting `time` on a paused group seek every child consistently? | Yes for the **value**: `GroupAnimation.set time` assigns every child ([MDes] `GroupAnimation.mjs`). JS: sets `holdTime` (delay included; `tick` subtracts delay). WAAPI: sets `animation.currentTime` (WAAPI delay included). A compiled sequence has every child spanning the full timeline with the same duration and `delay: 0`, so one `t` means the same instant for all. **Not for timing of the paint**: WAAPI children apply at the next style recalc; JS children apply only when the frameloop next ticks (A.7). Getter reads child 0 only. |
| Springs deterministic when seeked? | JS springs: closed-form analytic solution, `next(t)` is a pure function of `t` ([SRC] `motion-dom/src/animation/generators/spring.ts` `resolveSpring`). WAAPI springs: pre-generated: `spring.applyToOptions` → `createGeneratorEasing` → CSS `linear()` sampled every 10 ms over a duration found in 50 ms steps (cap 20 s) ([MDes] `generators/spring.mjs`, `utils/create-generator-easing.mjs`, `waapi/utils/linear.mjs`). Deterministic, but a piecewise-linear approximation of the JS curve. In sequences springs become easing functions before either engine sees them. |
| Does `document.getAnimations()` expose Motion's WAAPI animations? | Yes whenever Motion uses WAAPI: `NativeAnimation` and `TransformAnimation` groups call `element.animate()` ([MDes] `waapi/start-waapi-animation.mjs`, `waapi/transforms/TransformAnimation.mjs`), as do `motion/mini` and `animateView`. With `MotionGlobalConfig.useManualTiming = true`, `animate()`/`<motion>` create **no** WAAPI animations: the official Playwright spec asserts `el.getAnimations().length === 0` ([SRC] `tests/animate/manual-timing.spec.ts`). |
| Anything still on the frameloop that renders a tick late? | Yes: JS seeks schedule a tick (`driver.start(false)` → `frame.update`), motion-value writes are batched into `frame.render` ([MDes] `effects/MotionValueState.mjs`), keyframe reads into `read`/`resolveKeyframes`, `pathLength` attribute and `transitionEnd` in later steps. Flush synchronously with `processFrame()` (14.6). |
| How do `stagger`/`at` resolve? | At compile time into absolute keyframe times (A.8). |
| Disable `scroll()`/`inView()` when rendering? | Yes: replace with timeline-driven values (A.9). |

## A.2 The clock

- One frameloop (`frame`) driven by `requestAnimationFrame`; steps `setup, read, resolveKeyframes, preUpdate, update,
  preRender, render, postRender` ([MDes] `frameloop/batcher.mjs`).
- `time.now()` returns `frameData.timestamp` inside a frame, else `performance.now()`, cached until the next microtask
  ([MDes] `frameloop/sync-time.mjs`).
- **`MotionGlobalConfig.useManualTiming = true`** (14.6 semantics):
  - the rAF batcher stops reading `performance.now()` and reuses `frameData.timestamp` (rAF frames still run but don't
    advance time) ([MDes] `batcher.mjs`);
  - `time.now()` returns `frameData.timestamp` ([MDes] `sync-time.mjs`);
  - `supportsWaapi()` returns false, so `NativeAnimation` and `TransformAnimation` are never chosen
    ([MDes] `waapi/supports/waapi.mjs`): everything runs in `JSAnimation`;
  - start-time lag correction (`MAX_START_DELAY` 40 ms) is disabled ([MDes] `utils/resolve-start-time.mjs`).
  - Exceptions (still browser clock): `motion/mini`, `animateView`, optimised-appear handoff, and colours only the
    browser can mix (`oklch()` etc.), which **jump to their end** ([MD] l.3540 to 3558 doc comment).
  - Set it **before** creating animations; running WAAPI animations stay on the browser clock.
- `processFrame(ms = time.now())`: sets `frameData.timestamp`/`delta` (unclamped under manual timing), runs every step
  synchronously; no-op if already inside a frame ([MDes] `frameloop/process-frame.mjs`).
- Call `processFrame(0)` **first**: if rAF frames ran before you switched to manual timing, `frameData.timestamp` holds a
  real `performance.now()` value and new animations would start there (the official test page does
  `useManualTiming = true; processFrame(0)` before `animate()`, [SRC] `dev/html/public/playwright/animate/manual-timing-frames.html`).
- Under manual timing, don't `await frame.postRender(...)`: code reading of `batcher.mjs` shows that work scheduled
  while `processFrame` is processing sets `runNextFrame` without requesting a rAF, so a later `frame.x()` call may never
  get a rAF. Always flush with `processFrame()` instead. *(code reading: verify)*

## A.3 What `animate()` creates

`animate()` → `GroupAnimationWithThen` of per-value `AsyncMotionValueAnimation`s ([FMes] `animation/animate/index.mjs`).
Each resolves its keyframes (DOM reads batched in the frameloop, or synchronously when nothing needs reading/measuring,
or forced by touching `.time/.pause()` etc.) and then becomes one of ([MDes] `AsyncMotionValueAnimation.mjs`):
1. `NativeAnimationExtended` (WAAPI): opacity/clipPath/filter/transform/backgroundColor without onUpdate etc.;
2. `TransformAnimation`: independent transforms on an HTMLElement composed into one WAAPI transform per element,
   which moves itself to the main thread on "churn" (repeated seeks/outside writes within 100 ms);
3. `JSAnimation`: everything else, and **everything** under `useManualTiming`.
Instant cases (`duration: 0`, `type: false`, `skipAnimations`) create no controls and set the value via `frame.update`.

Sequences: `createAnimationsFromSequence` compiles all segments into **one animation per subject+value** with
`duration = total`, `times` = normalised offsets, `ease` = per-segment array, then animates each subject
([FMes] `animation/sequence/create.mjs`, `animate/sequence.mjs`). Function segments become a `motionValue(0)` with an
`on("change")` subscriber, animated in JS: the callback runs synchronously inside `processFrame`.

## A.4 Seeking semantics per child

- **JSAnimation** ([MDes] `JSAnimation.mjs`): `set time(s)` → `currentTime = holdTime = ms` when paused/not started;
  with a driver it calls `driver.start(false)` (schedules one `frame.update` tick). If the animation already
  finished (driver torn down) it ticks synchronously instead. A paused animation **never finishes** (`isAnimationFinished`
  requires `holdTime === null`), so seeking beyond the end holds the end value and seeking back works. A *playing*
  animation that reaches its end is torn down (`finish()` → `teardown()`); with manual timing, `processFrame` to an
  earlier time then won't revive it: only `controls.time = …` does.
- Playing on the manual clock: elapsed = `Math.round(timestamp - startTime)` → **integer ms** (30 fps frames at 33.33 ms
  round to 33/67/100). Seeking via `time` uses the exact value (no rounding).
- `tick()` clamps `startTime = Math.min(startTime, timestamp)` for forward speed, so stepping the clock to before an
  animation's start rebases it (avoid going below the creation timestamp; another reason for `processFrame(0)` first).
- **NativeAnimation** ([MDes] `NativeAnimation.mjs`): `set time` writes `animation.currentTime`; keyframes use
  `fill: "both"` ([MDes] `waapi/start-waapi-animation.mjs`), so a paused WAAPI animation holds its end past the end. When
  a *playing* one finishes, `onfinish` commits the final style and **cancels** the WAAPI animation; setting `time`
  afterwards revives it paused.
- **TransformAnimation** (non-manual only): `set time` = JSAnimation setter + `sync()` of the motion value; the WAAPI
  rebuild is scheduled via the group (next frame). Repeated scrubbing may demote it to the main thread. Complex: the
  main reason to use manual timing for renders.
- **GroupAnimation**: setters fan out; `duration` = max child; `time`/`state` read child 0.

## A.5 Springs and easings: determinism

- JS path: spring = analytic (under/critical/over-damped closed forms); keyframes = `interpolate` with eased segments;
  all pure functions of `t`. The only randomness in the library surface is `stagger({ from: "random" })`
  (`Math.random`, [MDes] `utils/stagger.mjs`).
- WAAPI path differences (only matter without manual timing): springs and `anticipate/backInOut/circInOut` or custom
  functions → `linear()` with 10 ms samples rounded to 4 decimals; `circIn/circOut/backIn` are mapped to cubic-bezier
  approximations ([MDes] `waapi/easing/supported.mjs`, `waapi/utils/unsupported-easing.mjs`); easeIn/Out/InOut/backOut
  are exact (same beziers as JS, [MU es] `easing/ease.mjs`, `easing/back.mjs`).
- Duration-less springs report `duration` = settle time (50 ms steps). In sequences the segment length is that settle
  time; `visualDuration` + `bounce` gives a designer-controlled length.
- `visualDuration` alone is ignored (needs `bounce` or `duration`, `getSpringOptions` in spring.ts).

## A.6 `document.getAnimations()` and double-seeking

- Risk: a harness that seeks every `document.getAnimations()` entry **and** Motion's controls double-seeks Motion's
  WAAPI animations. Harmless only when both write the same composition time; it breaks for `TransformAnimation`
  segments (their `startTime` is offset from "now", and Motion tracks their timing internally) and for any
  animation not started at composition t=0.
- Fix 1 (preferred): `MotionGlobalConfig.useManualTiming = true` → Motion's `animate()` contributes nothing to
  `getAnimations()`.
- Fix 2: seek only CSS-originated animations: `document.getAnimations().filter(a => a instanceof CSSAnimation ||
  a instanceof CSSTransition)`: Motion's are plain `Animation` objects from `element.animate()`. *(verify in browser)*
- `motion/mini` and `animateView` animations are WAAPI regardless; seek them through their controls (mini) or leave
  view transitions out of rendered scenes.

## A.7 Frame lag and flushing

What runs after a seek before pixels change: JS tick (`update`) → `value.set()` (synchronous notify, [MDes]
`value/index.mjs`) → `MotionValueState` schedules the DOM write in `frame.render` → render step writes styles.
Inside one `processFrame` all of that happens (a step scheduled before its turn runs in the same frame : 
[MDes] `frameloop/render-step.mjs` swaps queues at the start of each step). The official Playwright spec calls
`renderFrame(t)` and reads `getComputedStyle` in the same `evaluate` and gets exact values, i.e. no extra frame is
needed. Without manual timing, Motion's own animateLayout test waits one frame after `pause(); time = …`
(`await new Promise(r => frame.postRender(r))`, [SRC] `dev/html/public/animate-layout/basic-position-change.html`).

## A.8 `stagger` and `at` in sequences ([FMes] `sequence/create.mjs`, `sequence/utils/calc-time.mjs`)

- Cursor model: `prevTime` = start of the previous segment, `currentTime` = end of it. `at`: number → absolute;
  `"+x"/"-x"` → `currentTime ± x` (≥0); `"<"` → `prevTime`; `"<x"` → `prevTime + x`; label → stored time (unknown
  label → `currentTime`). String labels store `currentTime`; `{ name, at }` stores a resolved time.
- Elements of a segment resolve in selector (document) order. `delay` (number or `stagger()`), evaluated as
  `delay(i, total)`, is added to each element's start; the cursor advances by `max(delay_i + duration_i)`.
- After compilation every keyframe is an absolute time → normalised offset over the total; a value holds its first
  keyframe before its first segment and the last value after its last (null wildcard).
- Segment `repeat` (<20) expands into keyframes; sequence-level `repeat/repeatType/repeatDelay/delay/duration` are
  spread into every child (same for all → consistent seeking). Don't put `delay` in `defaultTransition`: it is spread
  into every compiled child too and shifts the whole timeline *(code reading)*.
- `null` keyframes and single-value targets read the DOM when `animate(seq)` runs: set up the frame-0 DOM first.

## A.9 `scroll()` / `inView()` / gestures while rendering

- `scroll()` listens to `scroll`/`resize` events and measures in `frame.read` ([FMes] `render/dom/scroll/track.mjs`);
  without manual timing, scroll-linked WAAPI animations may run on native `ScrollTimeline`/`ViewTimeline`. Scroll
  events arrive asynchronously, so a scrolled frame isn't reflected until an event + frame. Rendering: don't scroll;
  drive the same animation from your timeline: `anim.pause(); anim.time = progress * anim.duration`.
- `inView()`/`whileInView`/`useInView` use IntersectionObserver (async): replace with explicit `at` times.
- `hover/press/drag` need real input: not part of renders.
- If Playwright emulates `reducedMotion: "reduce"`, `<MotionConfig reducedMotion="user">` makes transforms instant
  (`positionalKeys`, [MDes] `render/utils/keys-position.mjs`); vanilla `animate()` only reduces with `reduceMotion: true`.

## A.10 Recommended `window.renderAt(t)`

Vanilla page loaded with the local UMD (`<script src=".../motion/dist/motion.js">`) or ESM:
```js
const { animate, stagger, processFrame, MotionGlobalConfig } = Motion

// 1. Manual clock BEFORE any animation exists; pin the clock to 0.
MotionGlobalConfig.useManualTiming = true
processFrame(0)

// 2. One timeline for the whole scene (one animation per element+value => consistent seeks).
const tl = animate([
  [".title", { opacity: [0, 1], y: [24, 0] }, { duration: 0.6, ease: [0.22, 1, 0.36, 1] }],
  [".card", { opacity: [0, 1], scale: [0.92, 1] }, { at: "-0.2", delay: stagger(0.08), type: "spring", visualDuration: 0.5, bounce: 0.2 }],
  ["path", { pathLength: [0, 1] }, { at: "<", duration: 1.2, ease: "easeInOut" }],
  [(p) => drawCanvas(p), { at: 0.4, duration: 2 }],          // canvas/WebGL hook, runs inside processFrame
], { defaultTransition: { autoplay: false } })               // typed way to create every child paused
tl.pause()                                                   // belt and braces; also forces keyframe resolution now

window.sceneDuration = tl.duration                           // seconds (one iteration)

// 3. Random-access seek + synchronous flush. Works forwards, backwards and past the end (paused children never finish).
window.renderAt = (t) => {
  tl.time = Math.max(0, t)
  processFrame(t * 1000)        // runs update -> render synchronously; timestamp keeps frameData/useTime sane
}
window.ready = true
```
Playwright side: `await page.waitForFunction(() => window.ready)`, then per frame
`await page.evaluate(t => window.renderAt(t), i / fps)` → `page.screenshot()`. Optionally assert
`document.getAnimations().length === 0` once to prove nothing escaped to WAAPI.

Forward-only alternative (exactly what Motion's own spec tests): leave the timeline playing on the manual clock and
call `processFrame(t * 1000)` per frame. Scrubbing back works only while no animation has finished; elapsed is
rounded to integer ms. Use for scenes where animations are started *during* playback (e.g. `delay(() => animate(...),
1.5)`: Motion's `delay` follows the manual clock).

Rules: no `from: "random"` staggers (or seed `Math.random`); avoid `oklch()`/`color-mix()` keyframes under manual
timing (they jump); don't mix in `motion/mini` or `animateView`; never let another `animate()` touch a value owned
by the timeline (it would stop that child); no `scroll()`/`inView()` triggers.

## A.11 Pure-function alternatives (no frameloop at all)

Deterministic by construction; write styles yourself in `renderAt`:
```js
const { interpolate, mix, clamp, cubicBezier, spring, keyframes, stagger, calcGeneratorDuration } = Motion
const outQuint = cubicBezier(0.22, 1, 0.36, 1)
const seg = (t, start, dur, ease = outQuint) => ease(clamp(0, 1, (t - start) / dur))     // 0..1 eased progress

const sp = spring({ keyframes: [0, 1], visualDuration: 0.5, bounce: 0.25 })              // generator, ms time
const springAt = (t, start) => (t < start ? 0 : sp.next((t - start) * 1000).value)       // read .value immediately
const springLen = calcGeneratorDuration(sp) / 1000                                        // seconds (50 ms steps)

const bg = interpolate([0, 0.5, 1], ["#0b1020", "#2a1460", "#ff4d6d"])                    // colours/units/complex strings
const kf = keyframes({ keyframes: [0, 120, 80], times: [0, 0.7, 1], duration: 1000, ease: ["easeOut", "easeInOut"] })
const delays = Array.from({ length: n }, (_, i) => stagger(0.06, { from: "center" })(i, n))

window.renderAt = (t) => {
  title.style.opacity = seg(t, 0, 0.6)
  title.style.transform = `translateY(${mix(24, 0, seg(t, 0, 0.6))}px)`
  cards.forEach((c, i) => (c.style.transform = `scale(${mix(0.92, 1, springAt(t, 0.4 + delays[i]))})`))
  document.body.style.background = bg(clamp(0, 1, t / 4))
  marker.style.transform = `translateX(${kf.next(clamp(0, 1000, (t - 1) * 1000)).value}px)`
}
```
Notes: generator `next()` returns a shared mutable `{ value, done }`; `progress()` does not clamp; `interpolate` and
`transform` clamp by default ([MDes] `utils/interpolate.mjs`).

## A.12 React scenes

`<motion>` components use the same `animateMotionValue` → `AsyncMotionValueAnimation` path, so
`MotionGlobalConfig.useManualTiming = true` (set before mounting) + `processFrame(0)` + `processFrame(t*1000)` per
frame should drive mount/variant/exit/layout animations, `useTime`, `useAnimationFrame`, `useSpring` on one clock.
This is forward-only (declarative animations start when React commits, at the current manual timestamp), so trigger
state changes from the clock (`delay()` or a function segment), not `setTimeout`. For random access prefer a
`useAnimate` timeline (`tl.pause(); tl.time = t; processFrame()`), or `MotionConfig skipAnimations` + pure functions.
*(Not tested by Motion's suite: see "Still unverified" below.)*

## Still unverified in a browser (test before relying on them)

- Without manual timing: whether WAAPI children update at once and JS children only after a frame; how grouped independent transforms behave when scrubbed.
- `frame.postRender` hanging under manual timing (code reading says it can; always flush with `processFrame()`).
- Forward-only playback (timeline playing on the manual clock) matching seek mode frame for frame.
- React under manual timing: mount, `AnimatePresence` exit, `layout`/`layoutId`, `useSpring` pixel-identical across runs.
- `animateLayout()` seeking under manual timing; `motion/mini` seeking; `delay()` callbacks on the manual clock.
- `oklch()` keyframes jumping (documented in the types; not yet observed here).

## Legacy Motion / Framer Motion patterns to fix

Old tutorials, older skills and pre-v12 code use APIs that are wrong for 14.6. When you see these in a project, fix them:

1. **Vanilla options use Motion One (v10) names.** `easing: [0.22, 1, 0.36, 1]` (examples/hero-fade-up.md),
   `easing: "ease-out"` (examples/scroll-reveal.md): v11+ uses `ease`, with camelCase names (`"easeOut"`); an
   `easing` key is silently ignored and the default curve plays ([MU] `EasingDefinition`; [MDes]
   `interfaces/motion-value.mjs` reads `ease`).
2. **`animate((progress) => …, { duration, easing: spring({...}) })`** (examples/magnetic-button.md, vanilla) : 
   Motion One API. In 14.6 a function is only valid as a *sequence* segment; `spring()` is a keyframe **generator**
   (`spring(optionsWithKeyframes)` or `spring(visualDuration, bounce)`): called without `keyframes` it throws on
   `options.keyframes[0]` ([MDes] `generators/spring.mjs`). Use `animate(el, { x }, { type: "spring", … })` or
   `animate(0, 1, { onUpdate })`.
3. **`scroll(({ y }) => …)`** (api-reference.md, examples/parallax-layers.md): callback is `(progress, info)`; the
   first argument is a number ([FMes] `render/dom/scroll/index.mjs`: `callback(info[axis].progress, info)`). Fix:
   `scroll((p, { y }) => …)`. Also, starting `animate()` inside a scroll callback every event is an anti-pattern: pass
   the animation: `scroll(animate(el, { opacity: [0, 1] }))`.
4. **`inView("#el", ({ target }) => …)`** (api-reference.md): since 12.0 the callback is `(element, entry)`
   ([CL] 12.0.0; [FMdom] `inView` type).
5. **"`tween` (default)"**: with no transition, transforms default to springs (`stiffness 500, damping 25`; scale
   critically damped) and other values to a 0.3 s tween ([MDes] `utils/default-transitions.mjs`).
6. **Spring defaults wrong**: "stiffness: 300 // Default", "damping: 20 // Default". Actual `type: "spring"` defaults
   are stiffness 100, damping 10, mass 1 ([MD] `SpringOptions` @default; [SRC] spring.ts `springDefaults`).
7. **"damping: 50 = critically damped / no bounce"**: critical damping is `2·√(stiffness·mass)` (≈34.6 at k=300,
   m=1; ≈44.7 at k=500); the threshold moves with stiffness and mass. For "no overshoot" use `bounce: 0`.
8. **"Springs have no fixed duration; don't use them when timed with audio"**: outdated: `{ type: "spring", duration,
   bounce }` and `{ visualDuration, bounce }` are time-defined; `bounce` may be negative since 13.5; in sequences
   springs become fixed-length easings. Schema says `duration` is "tween only": wrong; it has no `bounce`/
   `visualDuration` and forbids `damping < 5` although `0` is valid (perpetual oscillation, [MD] `damping` doc).
9. **`staggerChildren`** everywhere (scroll-reveal, card-hover, api-reference): deprecated; use
   `delayChildren: stagger(0.1, { from, ease })` ([MD] l.2206 `@deprecated`).
10. **`import { AnimationProps } from "motion/react"`**: not exported by 14.6 types (no match in [FM]/[MD]); use
    `MotionProps`, `TargetAndTransition`, `Transition`, `Variants`.
11. **Next.js template** (`templates/nextjs-page.tsx`) imports `useScroll`/`useRef` with no `"use client"`: fails as an
    App Router server component. Use `"use client"` or `motion/react-client` for hook-free components.
12. **Drag release example** sets `transition={{ type: "spring" … }}`: the release animation is inertia shaped by
    `dragTransition` (defaults `timeConstant 750, bounceStiffness 200, bounceDamping 40`); `dragElastic` default is
    0.35 ([MDes] `gestures/drag/VisualElementDragControls.mjs`, `utils/constraints.mjs`).
13. **Performance folklore without source**: "max 10 to 15 simultaneous elements", "variants perform better than inline
    props", "bundle < 50 KB", "120 fps GPU-accelerated". Only WAAPI-eligible values (opacity, transform, filter,
    clip-path, background-color) are compositor-driven; JS-driven values aren't.
14. **"Don't use for SVG (GSAP better)"**: Motion animates SVG attributes, `pathLength/pathOffset/pathSpacing`
    line drawing, `attrX/attrY`, and (12.43+) accelerates SVG styles.
15. **Missing v12 to v14 surface**: `useAnimate` sequences, labels/`<` timing, function segments, `animateView`,
    `animateLayout`, `scopeMotion`/`useScopeMotion`, `drag()`, `arc()` paths, `stagger` grid/edges, `useFollowValue`,
    `useTransform` output maps, `MotionConfig skipAnimations`/`isValidProp`, `motion.create`, `motion/react-client`,
    `LazyMotion` + `m`, effects (`styleEffect`, `motion/three`), and (critical for this project) `processFrame` +
    `MotionGlobalConfig.useManualTiming` for frame-exact rendering.
16. Minor: magnetic-button comment "max 20px": `distance * 0.3` is unbounded; prefer `onPointerMove`/`onPointerLeave`
    over mouse events; `whileFocus` should pair with `:focus-visible` styling.

### Ideas worth keeping from older Motion guides

- **Trigger taxonomy** (entrance / gesture / scroll / layout) as the decision tree in SKILL.md: a good first branch for
  an agent. Add a fifth branch: *timeline/video* (sequences + manual clock).
- **Timing numbers** (house style; the library does not fix these): entrance 0.6 to 0.8 s with
  `ease: [0.22, 1, 0.36, 1]`; y offset ~20 px; hover/tap feedback 0.2 to 0.3 s or springs; list stagger 0.1 to 0.2 s
  (tighter 0.03 to 0.08 s for long lists); scroll reveals with `viewport={{ once: true, amount: 0.3 }}`; parallax via
  `useScroll({ target, offset: ["start end", "end start"] })` + `useTransform` to ±10 to 50 %.
- **Spring presets as feel names** (gentle/snappy/bouncy/slow): keep the vocabulary, but re-express them as
  `{ type: "spring", visualDuration, bounce }` (designer-friendly, time-bounded) and correct the defaults (below).
- **React patterns** that are still valid in 14.6: fade-up, hover card, `whileInView` reveal, magnetic button with
  `useMotionValue` + `useSpring` (examples/magnetic-button.md React part), parallax layers, `AnimatePresence` with
  `key`, `layoutId` morph, reduced-motion fallback with `useReducedMotion`.
- **Quality checklist** (transform/opacity first, reduced motion, keyboard access, CLS): fine as a closing checklist.
