# Motion 14.6.0: vanilla JS reference

Verified against the installed package (`$LIB/lab/node_modules/{motion,motion-dom,motion-utils,framer-motion}`) and the
source snapshot. Citation keys: **[MD]** `motion-dom/dist/index.d.ts`, **[MDes]** `motion-dom/dist/es/…`,
**[FMdom]** `framer-motion/dist/dom.d.ts`, **[FMes]** `framer-motion/dist/es/…`, **[MU]** `motion-utils/dist/index.d.ts`,
**[SRC]** `$LIB/vendor/motion-source/…`, **[CL]** `CHANGELOG.md`. Anything not checked is marked *(unverified)*.
All times in the public API are **seconds**; generator `.next(t)` is **milliseconds**.

## Contents
1. Imports, CDN, bundles
2. `animate()`: elements, values, objects
3. Sequences / timelines
4. Transition options (tween, spring, inertia)
5. `stagger()`
6. Playback controls
7. WAAPI vs JS engine
8. Events: `scroll`, `inView`, `hover`, `press`, `resize`, `drag`
9. Frameloop: `frame`, `cancelFrame`, `frameData`, `processFrame`, `time`
10. Utilities (math, easing, generators, motion values, effects)
11. SVG
12. `motion/mini`
13. Newer APIs (v12 to v14): `animateView`, `animateLayout`, `scopeMotion`, `arc`, effects, `motion/three`, `motion/vgpu`

---

## 1. Imports, CDN, bundles

```js
import { animate, scroll, stagger, spring } from "motion"   // full hybrid engine ("motion" → framer-motion/dom)
import { animate } from "motion/mini"                        // WAAPI-only (see §12); also exports animateSequence
import { threeEffect } from "motion/three"                   // Three.js effect (§13)
import { vgpuEffect } from "motion/vgpu"
```
Exports map: `.`, `./mini`, `./three`, `./vgpu`, `./debug`, `./react`, `./react-client`, `./react-m`, `./react-mini`,
`./react-animate-view` (`motion/package.json`). `"motion"` re-exports all of motion-dom and motion-utils, so
`frame`, `processFrame`, `MotionGlobalConfig`, `interpolate`, easings etc. all come from `"motion"` ([FMdom] l.2 to 5).

CDN (pattern from motion.dev/docs/quick-start; pin the version):
```html
<script type="module">
  import { animate } from "https://cdn.jsdelivr.net/npm/motion@14.6.0/+esm"
</script>
<!-- UMD: dist/motion.js sets the global `Motion` (verified: header of motion/dist/motion.js) -->
<script src="https://cdn.jsdelivr.net/npm/motion@14.6.0/dist/motion.js"></script>
<script> const { animate, processFrame, MotionGlobalConfig } = Motion </script>
```
For offline rendering, serve the local file `$LIB/lab/node_modules/motion/dist/motion.js` (172 KB; `motion.dev.js` keeps
dev warnings). The UMD includes `processFrame`, `MotionGlobalConfig`, `animateView`, `animateLayout`, `scopeMotion`,
`drag` (grep of the bundle). Sub-path ESM via jsDelivr (`…/motion@14.6.0/mini/+esm`) *(unverified)*.

## 2. `animate()`: elements, values, objects

Overloads ([FMdom] l.111 to 127). Every call returns `AnimationPlaybackControlsWithThen` (a `GroupAnimationWithThen`
wrapping one animation per element×value, [FMes] `animation/animate/index.mjs`).
```js
animate(elementOrSelector, keyframes, options?)    // Element | Element[] | NodeList | CSS selector
animate(motionValue | number | string, target, options?)  // single value; use onUpdate for raw numbers
animate(object | object[], { prop: target }, options?)    // plain objects via propEffect, or a registered effect
animate(sequence, sequenceOptions?)                       // §3
```
```js
animate(".box", { x: 100, opacity: [0, 1], rotate: 45 }, { duration: 0.6, ease: "easeOut" })
animate(".box", { backgroundColor: "#f00", "--hue": 120 })        // colours, CSS variables
animate(0, 100, { duration: 1, onUpdate: v => (el.textContent = Math.round(v)) })
animate("#fff", "#000", { onUpdate: c => (el.style.color = c) })  // string value when keyframes aren't DOM keyframes
animate(mesh.position, { x: 2 }, { type: "spring", bounce: 0.3 }) // object props
```
- Keyframe arrays: `[from, to]` or many; `null` as first keyframe = "current value" ([MD] `UnresolvedValueKeyframe`).
- Independent transforms: `x y z translateX/Y/Z rotate rotateX/Y/Z scale scaleX/Y/Z skew skewX/Y originX/Y/Z
  perspective transformPerspective` ([MD] `TransformProperties`). Unitless numbers get default units (px/deg).
- Per-value transition: `{ duration: 1, x: { type: "spring" } }`; `default:` key also accepted ([MD] `AnimationOptions`).
- `transitionEnd` keys are set after completion ([MDes] `animate/effects.mjs`).
- Same value already at target and not animating → no animation is created ([MDes] `animate/effects.mjs`).
- `duration: 0` (no delay) → value is set on the **next frame** (frame.update), no controls entry
  ([MDes] `interfaces/motion-value.mjs`).
- One animation per motion value: a new `animate()` on the same element+property stops the previous one.

**Default transitions when you pass *no* transition options** ([MDes] `animation/utils/default-transitions.mjs`):
transforms `x,y,rotate…` → spring `{stiffness: 500, damping: 25, restSpeed: 10}`; `scale*` → critically-damped spring
(`stiffness 550`); >2 keyframes → tween 0.8 s; everything else → tween 0.3 s `ease: [0.25, 0.1, 0.35, 1]`.
If you pass any non-orchestration option (e.g. `duration`), the default becomes a tween with `ease: "easeOut"`.

## 3. Sequences / timelines

Types: [FMdom] l.13 to 78. Compiler: [FMes] `animation/sequence/create.mjs`, `sequence/utils/calc-time.mjs`.
```js
const seq = [
  "intro",                                                  // label at current time
  [".title", { opacity: [0, 1], y: [20, 0] }, { duration: 0.5 }],
  [".sub",   { opacity: 1 }, { at: "-0.2" }],               // 0.2 s before previous segment's END
  [".dot",   { scale: [0, 1] }, { at: "<", delay: stagger(0.05) }], // same START as previous segment
  { name: "outro", at: 2 },                                  // label at absolute time
  [progressMV, [0, 100], { at: "outro", duration: 1 }],     // motion value segment
  [(p) => draw(p), { at: 1.5, duration: 0.5 }],             // function segment: callback(0→1) (12.31+)
  [(v) => el.textContent = v.toFixed(0), [0, 99], { duration: 1 }],
]
const tl = animate(seq, { defaultTransition: { ease: "easeInOut" }, repeat: 1, repeatType: "reverse" })
```
`at` resolution (`calcNextTime`): number → absolute seconds; `"+0.5"`/`"-0.5"` → relative to the **end** of the previous
segment (clamped ≥0); `"<"` → start of previous segment; `"<0.5"`, `"<-0.2"`, `"<+0.5"` → offset from previous start;
any other string → label time (unknown label → current time). The cursor advances by
`max(delay_i + duration_i)` over the segment's elements, so a staggered segment ends when its last element ends.
- Segment options: any `AnimationOptions` minus lifecycle callbacks (`onUpdate/onPlay/onComplete/onRepeat/onStop`
  are typed out) plus `at`. Per-segment `repeat` (<20), `repeatType`, `repeatDelay` are supported (12.39); docs still
  say they aren't: the compiler handles them ([FMes] create.mjs).
- Segment defaults: `duration` = `defaultTransition.duration || 0.3`, `ease` = `defaultTransition.ease || "easeOut"`.
- Springs in segments are converted to easing curves up front (`createGeneratorEasing`), so `type: "spring"` (2
  keyframes max) works and the segment duration = the spring's settle time.
- `SequenceOptions`: `delay`, `duration` (stretches the whole timeline), `repeat`, `repeatType`, `repeatDelay`,
  `defaultTransition`, `reduceMotion`, `skipAnimations`, `onComplete` ([FMdom] l.70). Any other key (e.g.
  `autoplay: false`) is spread into every value's transition at runtime but is not in the type.
- Compilation result: **one animation per element+value spanning the whole timeline** (`duration = total`,
  `times` = normalised offsets, `ease` = per-segment array). Before a value's first segment it holds its first
  keyframe; after its last segment it holds (null wildcard). This is why seeking a sequence is consistent (see motion-render.md).
- `null`/single-value keyframes are read from the DOM **when `animate(seq)` is called**.

## 4. Transition options

From [MD] l.1996 to 2285 (`ValueTransition`) unless noted.
| option | meaning |
|---|---|
| `duration` | seconds. Tween default 0.3 (0.8 for >2 keyframes) |
| `delay` | seconds; negative starts part-way; `stagger()` fn allowed in `animate()`/segments |
| `ease` | name, `[x1,y1,x2,y2]`, function, or array (one per keyframe gap) |
| `times` | keyframe offsets 0 to 1, same length as keyframes |
| `repeat` / `repeatType` / `repeatDelay` | count (`Infinity` ok) / `"loop" \| "reverse" \| "mirror"` / seconds |
| `type` | `"tween"`=`"keyframes"`, `"spring"`, `"inertia"`=`"decay"`, a generator fn (e.g. `spring`), or `false` (instant) ([MDes] `utils/replace-transition-type.mjs`) |
| `autoplay` | `false` creates the animation paused (JS: `play()` then `pause()`; WAAPI: `animation.pause()`) |
| `velocity`, `restSpeed`, `restDelta` | spring/inertia |
| `path` | `arc()` path for x/y (12.40) |
| `inherit` | shallow-merge with parent transition (12.32) |
| `skipAnimations` | jump to final value |
| `onUpdate/onPlay/onComplete/onRepeat/onStop` | lifecycle ([MD] `AnimationPlaybackLifecycles`) |
| `reduceMotion` | `true` makes positional/transform values instant ([MD] l.2402) |

**Named easings** ([MU] `EasingDefinition`): `linear easeIn easeOut easeInOut circIn circOut circInOut backIn
backOut backInOut anticipate`; functions `steps(n, "end"|"start")`, `cubicBezier(x1,y1,x2,y2)`,
`mirrorEasing`, `reverseEasing`. easeIn/Out/InOut = CSS beziers `(.42,0,1,1)`, `(0,0,.58,1)`, `(.42,0,.58,1)`
([MU es] `easing/ease.mjs`). Unknown names fall back to easeInOut rather than throwing ([CL] 13.4.2).

**Spring** (`type: "spring"`): [SRC] `motion-dom/src/animation/generators/spring.ts` (matches dist):
- Physics: `stiffness` (100), `damping` (10), `mass` (1). Any of these overrides duration/bounce.
- Time-defined: `duration` (s) + `bounce` (0 = no bounce, 1 = very bouncy, negative down to −1 = overdamped, 13.5).
  Source default bounce is **0.3** (`springDefaults`; the .d.ts comment says 0.25).
- `visualDuration` (s): time to visually reach target; overrides `duration`. **Gotcha:** it only takes effect if
  `bounce` or `duration` is also present (`isTimeDefined` requires one): write `{ visualDuration: 0.4, bounce: 0 }`.
- Time-defined springs ignore inherited velocity. Rest: `restDelta`/`restSpeed` default 0.005/0.01 for deltas <5,
  else 0.5/2. Max spring duration 10 s; generator cap 20 s.
- Closed-form (analytic) solution: no integration, so `next(t)` is a pure function of `t`.

**Inertia** (`type: "inertia"`, [MDes] `generators/inertia.mjs`): `velocity`, `power` (0.8), `timeConstant`
(**325** in code; .d.ts comment says 700), `modifyTarget(v)`, `min`, `max`, `bounceStiffness` (500),
`bounceDamping` (10), `restDelta` (0.5). Never runs on WAAPI.

## 5. `stagger()`

`stagger(duration = 0.1, { startDelay = 0, from = 0, ease, grid })` → `(i, total) => delay`
([MD] l.4210 to 4222, [MDes] `utils/stagger.mjs`).
- `from`: `"first" | "last" | "center" | "edges" | "random" | index` (`edges`/`random` 14.3).
- `grid: [columns, rows]` → 2-D distance from origin (14.3).
- `ease` redistributes delays over the total span.
- `from: "random"` uses `Math.random()` (per stagger instance + `total`): **non-deterministic**; avoid for renders.
```js
animate("li", { opacity: [0, 1], y: [8, 0] }, { delay: stagger(0.06, { from: "center", startDelay: 0.2 }) })
animate(".cell", { scale: [0, 1] }, { delay: stagger(0.03, { grid: [8, 6], from: "center" }) })
```

## 6. Playback controls

`AnimationPlaybackControls` ([MD] l.1880 to 1936):
| member | notes |
|---|---|
| `time` | get/set, **seconds**. Setting is consistent across children incl. delay; reading a JS child returns time minus delay after a tick |
| `speed` | get/set; `-1` reverses, `0` holds |
| `duration` | seconds, one iteration, excl. delay (group = max of children) |
| `iterationDuration` | duration + delay |
| `state` | `"idle" \| "running" \| "paused" \| "finished"` (internal-use per comment) |
| `startTime` | ms |
| `play()` / `pause()` | resume / hold |
| `complete()` | jump to end state |
| `cancel()` | revert to initial state |
| `stop()` | freeze at current value (WAAPI styles committed); cannot be restarted |
| `finished` | `Promise`; `then()` also works (deprecated on single animations) |
| `attachTimeline()` | internal (used by `scroll()`) |
`GroupAnimation` forwards setters to every child and reads getters from child 0
([MDes] `animation/GroupAnimation.mjs`).

## 7. WAAPI (hardware-accelerated) vs JS engine

`animate()` is a hybrid ([MDes] `AsyncMotionValueAnimation.mjs`, `waapi/supports/waapi.mjs`):
- **WAAPI (`NativeAnimation`)** when the value is `opacity`, `clipPath`, `filter`, `transform`, `backgroundColor`
  (or a colour prop using a browser-only format like `oklch()`), on an HTML/SVG element in the main window, **and**
  no `onUpdate`, no `repeatDelay`, `repeatType !== "mirror"`, `damping !== 0`, `type !== "inertia"`, no
  `transformTemplate`, and `MotionGlobalConfig.useManualTiming` is off. Springs/custom easings are converted to CSS
  `linear()` (sampled every 10 ms) ([MDes] `waapi/utils/linear.mjs`, `generators/spring.mjs applyToOptions`).
- **Independent transforms on HTML elements** (`x`, `scale`, `rotate`…, 14.2): `TransformAnimation` composes all of an
  element's transform tracks into one WAAPI `transform` animation; it drops to the main thread when it can't
  (onUpdate, inertia, layout projection, frequent seeking "churn") ([MDes] `waapi/transforms/TransformAnimation.mjs`).
- **JS (`JSAnimation`)** for everything else: width/height/layout props, most colours, CSS variables, SVG
  attributes/transforms, motion values, objects, `onUpdate` users: ticking on Motion's frameloop.
- Why it matters: WAAPI keeps animating smoothly while the main thread is blocked but runs on the **browser clock**
  (not seekable via `processFrame`, values only readable via sampling). JS animations are controllable by the
  frameloop (see motion-render.md). For video rendering set `MotionGlobalConfig.useManualTiming = true` so all of
  `animate()` runs in JS ([MD] l.3540 to 3558).

## 8. Events

All return a cleanup `VoidFunction` ([FMdom], [MD]). Since 12.0 gesture start callbacks receive the **element first**.
```js
scroll((progress, info) => {}, { container, target, axis: "y", offset: ["start end", "end start"] })
scroll(animate(".bar", { scaleX: [0, 1] }), { target: section })   // scrub any animation by scroll
scrollInfo((info) => info.y.progress, { trackContentSize: true })  // raw info {time, x, y}
inView(".card", (element, entry) => { animate(element, { opacity: 1 }); return (entry) => {/*leave*/} },
       { root, margin: "0px 0px -20% 0px", amount: "some" | "all" | 0.5 })
hover(".btn", (element, event) => { /*start*/ return (event) => {/*end*/} }, { passive, once })
press(".btn", (element, event) => (event, { success }) => {}, { useGlobalTarget, stopPropagation })
resize(({ width, height }) => {})                 // window
resize(".panel", (element, { width, height }) => {})
const stopDrag = drag("#knob", { axis: "x", constraints: { left: 0, right: 300 }, elastic: 0.35,
  momentum: true, snapToOrigin: false, onStart, onMove, onEnd })   // 14.4
```
- `scroll` callback signature is `(progress, info)`; `info.{x,y}` = `{ current, offset, progress, scrollLength,
  velocity, targetOffset, targetLength, containerLength }`. Offsets: `"start" | "center" | "end" | "<n>px|%|vw|vh" |
  0 to 1` pairs like `"start end"` or `[0, 1]` ([FMdom] l.131 to 179). `trackContentSize` is typed on `scrollInfo`
  (`scroll` forwards it at runtime). Scroll-linked animations may run on native `ScrollTimeline`/`ViewTimeline`.
- `inView` default `amount: "some"`; returning a function from the start callback registers a leave handler.
- `press` makes the element keyboard accessible (Enter) and filters secondary buttons.
- `drag()` options: `axis, constraints (box | Element), elastic (0.35), momentum (true), transition (InertiaOptions),
  snapToOrigin (bool|"x"|"y"), directionLock, propagation, onStart/onMove/onEnd, onDirectionLock, onTransitionEnd,
  onMeasureConstraints` ([MD] l.3576 to 3638).

## 9. Frameloop

```js
import { frame, cancelFrame, frameData, processFrame, time, MotionGlobalConfig } from "motion"
const job = frame.read(() => measure(), /*keepAlive*/ true)   // runs every frame
frame.render(() => paint())
cancelFrame(job)
frameData.timestamp; frameData.delta; frameData.isProcessing
```
Steps, in order: `setup → read → resolveKeyframes → preUpdate → update → preRender → render → postRender`
([MD] `StepId`, [MDes] `frameloop/batcher.mjs`). `frame.<step>(cb, keepAlive = false, immediate = false)`.
Animations tick in `update`; style writes happen in `render`; effects for GPU scenes write in `preRender`.
- `processFrame(timestampMs = time.now())` processes all steps synchronously; ignored if called inside a frame
  (14.6, [MD] l.3540 to 3558).
- `MotionGlobalConfig` ([MU] l.11): `useManualTiming` (time only advances via `processFrame(t)`; WAAPI disabled),
  `skipAnimations`, `instantAnimations`, `mix`.
- `time.now()`: frame-synced clock (returns the manual timestamp under `useManualTiming`).
- `delay(cb, seconds)` (exported as `delayInSeconds`): setTimeout on the frameloop; follows the manual clock.
- `sync`/`cancelSync` are deprecated aliases. `stepFrames` (named in the 14.6 changelog) is a **test helper, not
  exported** (absent from [MD] exports).

## 10. Utilities

Math ([MU], [MD] l.4108 to 4481):
```js
mix(0, 100, 0.5)          // 50; mix(from, to) → (p) => value; mixes colours, complex strings, arrays, objects
interpolate([0, 0.5, 1], ["#f00", "#0f0", "#00f"], { clamp: true, ease: [easeIn, easeOut] })  // → (v) => out
transform(v, [0, 200], [0, 1])  // one-shot; transform([0,200],[0,1]) returns fn. clamp defaults true for both
wrap(0, 360, 370)         // 10
clamp(0, 1, 1.4)          // 1  (min, max, v)
progress(100, 200, 150)   // 0.5 (not clamped)
distance(a, b); distance2D({x,y}, {x,y})
```
Easing fns: `easeIn easeOut easeInOut circIn circOut circInOut backIn backOut backInOut anticipate linear`(via
`easingDefinitionToFunction("linear")`), `cubicBezier(...)`, `steps(n, dir)`, `mirrorEasing`, `reverseEasing`.

Generators (pure; time in **ms**) ([MD] l.3179 to 3203):
```js
const s = spring({ keyframes: [0, 100], stiffness: 300, damping: 20 })  // or spring(0.5, 0.25) = visualDuration, bounce
s.next(250).value; s.next(250).done; calcGeneratorDuration(s)          // ms, 50 ms steps, Infinity if >20 s
const k = keyframes({ keyframes: [0, 100, 40], times: [0, 0.7, 1], duration: 1000, ease: "easeInOut" })
inertia({ keyframes: [0], velocity: 800, power: 0.8, timeConstant: 325 })
createGeneratorEasing({ stiffness: 300, damping: 20 }, 100, spring) // → { ease(p), duration (s) }
```

Motion values ([MD] l.2496 to 2706, 4350 to 4481):
```js
const x = motionValue(0)        // .get() .set(v) .jump(v) .getVelocity() .on("change"|"animationStart"|
                                // "animationComplete"|"animationCancel"|"destroy", cb) .stop() .isAnimating() .destroy()
const half = transformValue(() => x.get() / 2)       // derived
const op = mapValue(x, [0, 100], [1, 0])             // range map (TransformOptions)
const sx = springValue(x, { stiffness: 300 })        // spring follower; attachSpring(value, source, opts)
const fx = followValue(x, { type: "tween", duration: 0.3 })  // any transition (12.28); attachFollow
```

Effects: bind motion values to subjects; writes are batched into `frame.render` ([MD] l.3330 to 3518):
```js
const stop = styleEffect(".box", { opacity: op, x })       // CSS + independent transforms; selector or element
attrEffect("#line", { "data-state": label })               // attributes (auto kebab for data/aria)
svgEffect("circle", { cx, r, pathLength })                  // SVG attrs incl. pathLength/pathOffset/pathSpacing
propEffect(obj, { value: x })                               // plain object props
const fx = createEffect((subject, state, key, value) => state.set(key, value, () => write(subject, key, value.get())),
  { test: s => s.isWidget, read: (s, k) => s[k], step: frame.preRender })
animate.addEffect(fx)   // animate() can now target those subjects (13.2)
```

## 11. SVG

```js
animate("path", { pathLength: [0, 1] }, { duration: 1.2, ease: "easeInOut" })  // line drawing
animate("path", { pathOffset: [0, 1], pathSpacing: 0.5 })
animate("circle", { cx: 120, r: [10, 40], fill: "#0af", strokeWidth: 4 })     // attributes (camelCase)
animate("rect", { attrX: 10, attrY: 20 })        // force the x/y ATTRIBUTE (x/y are transforms)
animate("svg", { viewBox: "0 0 100 50" })        // complex string, same shape required (unverified)
```
`pathLength` sets `pathLength="1"` on the element and drives `stroke-dasharray`/`stroke-dashoffset`
([MDes] `effects/svg/index.mjs`). SVG attributes and SVG transforms run in JS; `opacity`/`filter` etc. on SVG
elements can use WAAPI (12.43).

## 12. `motion/mini` vs full

`motion/mini` exports `animate` (= `animateMini`) and `animateSequence` ([FMes] `dom-mini.mjs`). It is a thin WAAPI
wrapper (`NativeAnimation` via `element.animate`, [FMes] `animators/waapi/animate-elements.mjs`):
- Elements only (no motion values, objects, onUpdate-driven numbers, effects, sequences of motion values).
- Keys are passed straight to `element.animate`, so **no `x`/`y`/`scaleX` shorthands**: use `transform` or the CSS
  `translate` / `scale` / `rotate` properties.
- `type: "spring"` as a string throws; pass the generator: `{ type: spring, bounce: 0.2 }` → `linear()` easing.
- Not affected by `useManualTiming` (always browser clock) but `controls.time = t` seeks synchronously (WAAPI).
Full `"motion"` adds: JS engine, springs/inertia natively, independent transforms, colours/CSS vars/SVG attrs,
sequences with labels/functions/motion values, `scroll/inView/hover/press/resize/drag`, frameloop, effects, layout and
view-transition APIs.

## 13. Newer APIs worth knowing (v12 to v14)

- **`animateView(update, options?)`** (12.41; view transitions, [MD] l.4681 to 4823). Returns a thenable builder:
  `.add(subject, newSubject?)`, `.enter(kf, opts)`, `.exit(kf, opts)`, `.new(kf, opts)`, `.old(kf, opts)`,
  `.layout(opts)`, `.crop(bool)`, `.group(bool)`, `.class(name)`; options `interrupt: "wait" | "immediate"`.
  ```js
  animateView(() => swapContent(), { duration: 0.4 }).add(".card", ".modal").enter({ opacity: [0, 1] })
  ```
  Runs on the browser's view-transition pseudo-elements (never manual-timed). `getViewAnimations()` lists them.
- **`animateLayout(scope?, updateDom, options?)`** (14.1): FLIP for elements tagged `data-layout` / `data-layout-id`;
  `.shared(id, transition)`; resolves to a `GroupAnimation` you can `pause()` and seek ([MD] l.6025 to 6067;
  [SRC] `dev/html/public/animate-layout/basic-position-change.html`).
- **`scopeMotion(root?, setup, { transition, matchMedia })`** (14.5): collects animations/listeners for
  `stop()`/`cancel()`/`refresh()`; `matchMedia: { desktop: ">=800" }` → `scope.media.desktop` ([MD] l.3959 to 4080).
- **`arc({ strength, peak, direction, rotate })`** → `transition: { path: arc() }` curves x/y motion (12.40).
- **Effects + `animate.addEffect`** (13.2): see §10.
- **`motion/three`**: `animate.addEffect(threeEffect)` then `animate(mesh, { x: 1, rotateY: 90, color: "#f0f" })`;
  maps `x/y/z → position`, `rotateX/Y/Z → rotation` (**degrees**, converted to radians), `scale → scale.xyz`, plus
  material props, uniforms (`{ value }`), TSL uniform nodes, vector components like `positionX`. Writes in
  `frame.preRender` so a `frame.render` render loop sees them ([motion/dist/es/three.mjs]).
- **`motion/vgpu`**: `vgpuEffect` for vgpu uniforms/bindings (`"params.time"`), nodes, cameras, lights *(API surface
  only from types)*.
- **`splitText`**: not exported by motion 14.6.0 (absent from [MD]/[FMdom] exports): it is a Motion+ feature
  *(unverified)*.
- Other: `stagger` grid/edges/random (14.3); `scaleZ` (14.3); hardware-accelerated independent transforms (14.2),
  `backgroundColor` and SVG (12.43); oklch/oklab/lab/lch/color-mix/light-dark colours (12.37); negative spring
  bounce (13.5); `processFrame` + manual timing for frame-by-frame rendering (14.6).
