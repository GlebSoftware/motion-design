# Engines

Name the engine and its pinned version in the OUTPUT line, or the model picks for you. All engines below can satisfy the render contract; the patterns show how.

## Contents
1. Choosing
2. Plain DOM/SVG with renderAt (seek)
3. CSS @keyframes / WAAPI
4. Canvas 2D
5. three.js (r186)
6. Motion (motion.dev)
7. GSAP
8. Remotion
9. HyperFrames
10. Interactive pieces and games that must become videos
11. Footage, images and bundling
12. Raw WebGL2 (one program, one draw call)
13. three.js in React (R3F) on a live page

---

## 1. Choosing

| If the piece is... | Use | Why |
|---|---|---|
| One idea under ~10 s: type, shapes, UI | Plain HTML/CSS/SVG (`renderAt` or CSS keyframes) | Zero installs; the lab renders it |
| A UI film where one element morphs through states | DOM/SVG with `renderAt` + closed-form springs | Full control of every value; pure function of t |
| Generative, halftone, data art, thousands of marks | Canvas 2D | Fast immediate-mode drawing |
| Anything 3D | three.js (pinned via importmap) | Lights, materials, shaders on the GPU |
| Timeline-heavy titles, many staggers, SVG line drawing | Motion `animate()` sequence under manual timing | Expressive timeline syntax, still seekable |
| A series, templates, data-driven variants, long films (minutes) | Remotion | Frame-exact React compositions, props per variant, CLI render |
| A designer-led film in HTML + GSAP, many scenes | HyperFrames (or GSAP seek in a plain page) | HTML compositions, deterministic CLI render |
| Motion that lives inside a product | Motion (`motion` / `motion/react`) or GSAP | Real-time, interruptible, accessible |
| A live page effect that is one shader program (particles, a field, one surface) under a tight budget | Raw WebGL2 (§12) | One program, one draw call; a 32k-point hero shipped at 18 KB gz with no three.js |
| 3D inside a React codebase that already has R3F | R3F + drei, versions pinned by the repo (§13) | The repo's stack; render on demand; drei's performance tools |
| Hundreds of small live animations (points, ticks, dots) | WAAPI, one animation per point (§3) | The compositor runs them; the timeline stays tiny |
| SVG that already animates with SMIL | Keep SMIL; seek it (§2) | `pauseAnimations()` + `setCurrentTime()` make it frame-exact without a rewrite |

The lab's rule of thumb: one idea under 10 s → plain HTML. A series or data-driven video → Remotion. You think in web pages and GSAP → HyperFrames. Anything 3D → three.js. Motion inside a product → Motion. One shader on a live page → raw WebGL2. 3D in a React repo → R3F.

## 2. Plain DOM/SVG with renderAt

Template: `$LIB/templates/ui-morph-seek`. Structure:
```
window.MOTION = { width, height, fps, duration, loop }
TOKENS        all numbers (palette, shapes, cue times in seconds or beats, spring params)
HELPERS       clamp, seg(t,a,b), tween(t,a,b,from,to,ease), cubicBezier, spring, springTrack, hash
TRACKS        keyframes as data: L_KEYS = [[0, 360], [1.05, 488], ...]
renderAt(t)   wrap t for loops, compute every value from t, write styles/attributes
```
- Timeline as data: a cue table (`T = { click: 2*BEAT, loader: ... }`) means retiming is one edit.
- For offline renders any CSS property may animate (width, radius, filter); each frame is captured after layout. For live playback stick to transforms where you can.
- Content swaps: opacity + blur in/out over ~0.12 s; never cross-fade unrelated content.
- Seeded grain: `hash(pixel, frame)`, frame = `round(t·fps) mod N` so frame N equals frame 0.
- **SMIL** (`<animate>`, `<animateMotion>`) is seekable as it stands. Each outermost `<svg>` is a time container: pause it, then set its clock from `renderAt(t)`. Eases go in `keySplines` with `calcMode="spline"` (quart: `0.76 0 0.24 1`). Live, the same `pauseAnimations()` stops it off screen.
```js
const roots = [...document.querySelectorAll('svg:not(svg svg)')];   // outermost svg elements only
roots.forEach((s) => s.pauseAnimations());
window.renderAt = (t) => { for (const s of roots) s.setCurrentTime(t); };   // seconds
```

## 3. CSS @keyframes / WAAPI

Template: `$LIB/templates/kinetic-type-css`. Every CSS animation is a document animation, so the player and the renderer seek it with `document.getAnimations()`; no `renderAt` needed.
- Make each animation span the whole loop (`animation: name 5s linear both`) and place moves with keyframe percentages; per-element stagger via `animation-delay: calc(var(--i) * 16.667ms)`, delays under ~10% of the loop, first and last keyframes the same pose.
- Per-keyframe easing goes in the keyframe: `40% { transform: ...; animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1); }` and **must be a literal** (Chrome ignores `var()` there).
- No CSS `transition`s: they run on the clock and cannot be seeked.

**WAAPI on a live page: one animation per point.** 805 points as 805 GSAP tweens froze a 4x-throttled phone for 6 to 14 s. Put the rest pose (the final state) in CSS and start one WAAPI animation per point from a single callback: delays carry the stagger, the compositor runs the transforms, and the timeline holds one call.
```js
// d[i]: distance from the source; POP = springLinear(0.5, 3) (numbers.md §2)
function ignite(points, startMs = 0) {
  return points.map((el, i) => el.animate(
    [{ transform: 'scale(0)' }, { transform: 'scale(1)' }],
    { duration: POP.duration * 1000, delay: startMs + 1000 * (d[i] / dMax) ** 0.8, easing: POP.easing, fill: 'backwards' }));
}
tl.call(() => ignite(points), [], 0.9);   // GSAP: one call, zero per-point tweens
// Lab mode: ignite(points, 900).forEach((a) => a.pause()) at load; document.getAnimations() then seeks them with the CSS.
```
- Color keyframes: write both ends in the same color space. A `color-mix(in oklab, ...)` start with an rgb hex end came out saturated green in Chrome; write the target in oklab too.

**CSS recipes for live pieces:**
- Springs in CSS: `linear()` sampled from the closed-form spring over its settle time `ln(1000) / (zeta · 2π f)` (`springLinear`, `numbers.md` §2).
- Mitered stroke draws: `pathLength="1"`, `stroke-dasharray: 1.01 2`, animate `stroke-dashoffset` from 1.01 to 0. The extra 0.01 closes the seam at the last corner.
- A "printed" paragraph: register `@property --p { syntax: '<percentage>'; inherits: false; initial-value: 0% }`, animate `--p`, and let `mask-image: linear-gradient(90deg, #000 var(--p), transparent calc(var(--p) + 8%))` follow it. Registered properties interpolate; unregistered ones jump.
- Path morphs (`clip-path: path()` keyframes) interpolate only between paths with the same command list. Generate every ring from one seed and one step count so the keyframes match, and resample a polygon at the ring's angles so the morph never twists.
- Wipes on the compositor: an outer mask translates one way while an inner layer counter-translates by the same amount. It reads as a clip and never repaints.
- `opacity: 0.001` on a held layer makes Chrome paint it ahead of its entrance; at 0 it skips the paint and the first visible frame hitches.
- CSS failsafe: every element hidden for a JS entrance also carries a CSS animation that reveals it by a cap (1.1 to 1.6 s), so content never stays hidden when hydration fails.

## 4. Canvas 2D

Template: `$LIB/templates/halftone-canvas`.
- `phase = (t mod duration) / duration` is the only clock. Everything periodic does whole cycles per loop: `sin(2π·(k·phase + offset))`.
- Organic drift that returns to start: sample noise along a circle (`loopNoise(phase)` in the tokens).
- Bake expensive things once (sprites, glyph atlases, gradients) into offscreen canvases; save/restore context state around every helper.
- Size the canvas to exactly `MOTION.width x MOTION.height` (devicePixelRatio 1); use `--scale 2` at render time for supersampling.
- **Loop pieces on a live page** share one clock. Each piece exposes `draw(t)`; one rAF advances a shared phase only while a piece is on screen; `freeze(t)` draws any instant for stills and film. Hover speeds the clock (1.0x to 1.6x through a 0.3 s time constant), so the phase never jumps.
```js
let phase = 0, rate = 1, target = 1, last = 0, raf = 0;    // target: 1.6 on hover, 1 on leave
function tick(now) {
  const dt = last ? (now - last) / 1000 : 0; last = now;
  rate += (target - rate) * (1 - Math.exp(-dt / 0.3));
  phase = (phase + (dt * rate) / LOOP) % 1;
  for (const p of visible) p.draw(phase * LOOP);           // visible: a Set kept by IntersectionObserver,
                                                           // which wakes the loop with raf ||= requestAnimationFrame(tick)
  if (visible.size) raf = requestAnimationFrame(tick); else { raf = 0; last = 0; }
}
window.freeze = (t) => pieces.forEach((p) => p.draw(t));
```

## 5. three.js (r186)

Template: `$LIB/templates/three-studio`.
```html
<script type="importmap">{ "imports": {
  "three": "https://cdn.jsdelivr.net/npm/three@0.186.1/build/three.module.js",
  "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.186.1/examples/jsm/" } }</script>
```
- `new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })`, `setPixelRatio(1)`, `NeutralToneMapping`, render synchronously at the end of `renderAt(t)`. Set `__ready` after environment bakes and the first render.
- Environment: `pmrem.fromScene(new RoomEnvironment(), 0.04)`; rotate it with `scene.environmentRotation.y` for glints that sweep and come back (whole turns per loop).
- **r186 traps:** `PCFSoftShadowMap` was removed (use `PCFShadowMap` + `shadow.radius`); `TextGeometry` takes `depth` (r160 took `height`). The article's lab used r160; pin whichever you test against and name parameters for that version.
- Determinism: no `Clock`, no accumulated physics; kinematics as functions of t; seeded noise. Test with `audit.mjs` (renders the same t twice).
- Contact shadows: a radial-gradient plane under the object, opacity and size driven by height; plus real shadow maps on a backdrop-colored floor.
- Pivots at the base for squash and stretch; preserve volume (`sxz = 1/√sy`).
- Labels are HTML positioned from the 3D scene each frame (text in 3D blurs and stays out of the accessibility tree). Match the rendered background pixel to the brand color by measuring.
- Raymarched SDF pieces: one full-screen fragment shader; smooth-min for merges; bake text into an SDF texture; cross-fade to real meshes for crisp faces.
- Render with `--gpu`; add `--blur 4` for filmic motion.
- On a live page the rules in §12 (render on demand, poster at frame 0, compile before the first frame, context loss) apply to three.js too; in React see §13.

## 6. Motion (motion.dev)

For live UI see `motion-js.md` / `motion-react.md` and templates `motion-ui`, `motion-react`. For rendered pieces see `motion-render.md` and template `motion-sequence`. In short:
```js
import { animate, stagger, processFrame, MotionGlobalConfig } from 'https://cdn.jsdelivr.net/npm/motion@14.6.0/+esm';
MotionGlobalConfig.useManualTiming = true; processFrame(0);          // before any animate()
const tl = animate([ /* segments */ ], { defaultTransition: { autoplay: false } }); tl.pause();
window.renderAt = (t) => { tl.time = t; processFrame(t * 1000); };
```
Offline: the UMD build at `$LIB/vendor/motion/motion-14.6.0.umd.js` sets the global `Motion`.

## 7. GSAP

GSAP 3.x is free (including SplitText, MorphSVG, DrawSVG, ScrollTrigger); the license only bars building a no-code tool that competes with Webflow. Pin it from jsDelivr (`https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js`; 3.15.0 was current on npm in October 2026).
```js
gsap.ticker.lagSmoothing(0);
const tl = gsap.timeline({ paused: true });
tl.fromTo('.title', { yPercent: 110 }, { yPercent: 0, duration: 0.8, ease: 'expo.out' }, 0.3);
// ... build everything up front; set every from-state at t = 0 (seek-safe)
window.renderAt = (t) => { tl.time(t, false); };   // or tl.seek(t, false)
```
- Rendered pieces build the whole timeline at load, paused, and never start tweens from callbacks during playback (live components: the shim below).
- Use `fromTo` so seeking backwards restores start states; set every from-state at t = 0 and never cover an exit with a later tween on the same property.
- GSAP eases map: `power2.out` ≈ ease-out-quad, `power3.out` ≈ cubic, `power4.out` ≈ quart, `expo.out` ≈ ease-out-expo; `CustomEase.create('enter', '0.16,1,0.3,1')` for exact beziers.

**Seek shim for live components.** Site components build their own timelines (in view, scrubbed, looping), usually through one hook such as `useFigureTimeline(scope, build, { mode: 'scrub' | 'once' | 'loop' })`. One function called inside that hook makes every figure seekable for stills and film, under the contract name `window.__<name>Seek`:
```js
const LAB = new URLSearchParams(location.search).has('render');
export function registerTimeline(name, tl, mode = 'once') {   // call right after the hook builds tl
  if (!LAB) return tl;
  tl.scrollTrigger?.disable(false);   // scroll stops driving it; false keeps pin spacing and the pose
  tl.pause();
  window[`__${name}Seek`] = mode === 'scrub'
    ? (u) => tl.progress(u, false)    // scrub: the section's scroll progress, without the scroll
    : (t) => tl.totalTime(t, false);  // once and loop: seconds, repeats and repeatDelay included
  return tl;
}
```
- Loops seek with `totalTime()`; `time()` stays inside one iteration.
- Timelines built lazily near the viewport (`whenNear`) build at load in lab mode, or the seek finds nothing.
- Callbacks that start clock-driven work (a `tl.call` that starts WAAPI or a video) create that work paused and up front in lab mode, so the seek covers it.
- A section's `renderAt(t)` calls each figure's `__<name>Seek` at its own offset.

## 8. Remotion

Video as React components; every frame is a function of `useCurrentFrame()`. Free for individuals and companies of up to 3 people; larger companies need a company license.
```bash
npx create-video@latest          # pick a template
npx remotion skills add          # Remotion's own agent skills for Claude Code
npm run dev                      # Remotion Studio
npx remotion render MyComp out/video.mp4
```
- Put the composition in the OUTPUT line: "A Remotion composition, 1920x1080, 30 fps, 450 frames".
- `interpolate(frame, [a, b], [from, to], { easing: Easing.bezier(0.16, 1, 0.3, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })`; `spring({ frame, fps, config: { damping, stiffness, mass } })` (default config ≈ zeta 0.5; convert with `numbers.md` §2).
- `<Sequence from={30}>` for shots; `<Series>` for chained shots; `<Audio>` for sound; `delayRender`/`continueRender` for async assets.
- Never use Motion/CSS animations that run on the clock inside Remotion; drive everything from the frame.
- Best for data-driven variants: one composition, props per variant, `calculateMetadata` for durations.

## 9. HyperFrames

HeyGen's open-source (Apache 2.0) HTML video framework: compositions are HTML + CSS + GSAP timelines with data attributes; its CLI renders deterministic MP4s (Node 22+ and FFmpeg).
```bash
npx hyperframes init my-video && cd my-video
claude plugin marketplace add heygen-com/hyperframes
claude plugin install hyperframes@hyperframes
npx hyperframes preview
npx hyperframes render
```
Seek-safe GSAP rules from §7 apply. Keep content in a data file and motion in the composition; re-render only the scene that changed.

## 10. Interactive pieces and games that must become videos

- Give it a deterministic DEMO path: scripted inputs replayed from t = 0 at a fixed dt in the capture loop, or kinematic motion that is a pure function of t ("you may script motion along paths, but every toggle flip must be caused by a marble arriving at it").
- Expose `?t=` and `renderAt(t)` for the recorded path; keep the live rAF/fixed-timestep loop for play.
- Design for the recording: square 1080, readable at phone size, a first frame that is a finished idle state (never blank).
- Interactive anatomy template (orbit + zoom, Explode button, hover labels, X-ray/section modes) records well and is reusable for any mechanism.

## 11. Footage, images and bundling

- Video inside a piece: re-encode all-intra (`ffmpeg -i in.mp4 -g 1 -c:v libx264 ...`) and load as a blob URL, or extract a 30 fps JPEG sequence and draw frame `floor(t * 30)`; `seek(t)` may be async and await decodes.
- Package fonts and artwork so rendering does not depend on the network when it matters (base64 or local files next to the piece; `save-piece.mjs` copies relative assets).
- Multi-file projects: bundle to one file with esbuild (`$LIB/lab/build-react.mjs` for React entries).
- Never place raw screenshots of a product: rebuild its UI as components from its CSS tokens.

## 12. Raw WebGL2 (one program, one draw call)

Use it when a live effect is one program (particles, a field, one surface) and needs no lights or material system. A 32,768-point hero shipped as a 10.7 KB engine plus a 7.3 KB worker (gz), with no three.js, R3F or GSAP on the page.
```js
const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: LAB });
const par = gl.getExtension('KHR_parallel_shader_compile');
const prog = link(gl, VS, FS);                             // the only program
const vaos = FORMS.map((f) => vao(gl, prog, f, LAYOUT));   // every VAO shares LAYOUT: same attributes, types, stride
const compiled = () => !par || gl.getProgramParameter(prog, par.COMPLETION_STATUS_KHR);
function drawFrame(s) {                                    // s = { t, u, r, form, count }: same s, same pixels
  fitCanvas();                                             // resize here, inside the frame that draws
  gl.useProgram(prog); gl.bindVertexArray(vaos[s.form]);
  gl.uniform1f(U.t, s.t); gl.uniform1f(U.u, s.u); gl.uniformMatrix4fv(U.vp, false, VP);   // VP preallocated
  gl.drawArrays(gl.POINTS, 0, s.count);                    // one draw call
}
window.renderAt = (t) => drawFrame(stateAt(t));            // lab mode (?render=1)
let raf = 0;                                               // live mode: render on demand
const wake = () => { raf ||= requestAnimationFrame(loop); };
function loop(now) { raf = 0; const s = live.step(now); if (compiled()) drawFrame(s); if (!s.settled) wake(); }
```
- **One program, VAOs sharing one vertex layout.** ANGLE on D3D11 (Chrome on Windows) built new pipeline state the first time a new layout appeared and stalled ~50 ms mid-scroll; matching layouts never trigger it.
- **Compile before the first frame:** `KHR_parallel_shader_compile`, polled across frames, while the poster holds the slot (three.js: `renderer.compileAsync`).
- **Per frame:** uniforms only, preallocated `Float32Array` matrices, no allocations, no layout reads (measure on resize, debounced 120 ms).
- **Resize inside the frame that draws;** a resize between frames flashes a blank frame. DPR cap 1.5.
- **Data in a worker,** buffers transferred, the first-needed form built first.
- **Load after first paint:** a lazy chunk (`next/dynamic` with `ssr: false`, or a dynamic `import()`) started from `requestIdleCallback` with a 600 ms timeout (Safari has no `requestIdleCallback`: use a plain timeout).
- **Poster = frame 0:** the server HTML carries an SVG or WebP of the rest pose computed from the same pose math as the shader (one module, e.g. `rig.ts`), so the canvas crossfades in over an identical frame (0.4 s quart).
- **Render on demand:** frames only during the intro, an unsettled follower, fades and ambient windows (30 fps); IntersectionObserver and `visibilitychange` stop the loop. Step-down rungs apply at a calm frame (`numbers.md` §10).
- **Context loss:** on `webglcontextlost`, call `preventDefault()` and show the static tier; on `webglcontextrestored`, rebuild from CPU copies of the buffers.
- `preserveDrawingBuffer: true` only under `?render=1`, where the lab reads pixels; live pages leave it off.
- The live QA contract (`window.__fx`, `?tier=`, `?nostep=1`) and the step-down ladder code: `web-effects.md`.

## 13. three.js in React (R3F) on a live page

```jsx
// Hero.tsx (client): the canvas is the lazy chunk, so three.js loads after first paint over the server poster
const Hero3D = dynamic(() => import('./Hero3D'), { ssr: false });

// Hero3D.tsx
export default function Hero3D() {
  return (
    <Canvas frameloop={LAB ? 'never' : 'demand'} dpr={[1, 1.5]} gl={{ preserveDrawingBuffer: LAB }}
            camera={{ fov: 35, position: [0, 1.2, 6] }}>
      <PerformanceMonitor flipflops={3} onDecline={stepDown} onIncline={stepUp} onFallback={stepDown}>
        <Scene />
      </PerformanceMonitor>
      {LAB && <LabBridge />}
    </Canvas>
  );
}
function LabBridge() {                     // render contract: renderAt(t) draws one frame, synchronously
  const advance = useThree((s) => s.advance);
  useEffect(() => {
    window.renderAt = (t) => { useClock.setState({ t }); advance(t * 1000); };
    window.__ready = true;                 // after assets load and the first frame draws
  }, [advance]);
  return null;
}
```
- **`frameloop="demand"`** renders only when something calls `invalidate()`: the intro, an unsettled follower, a fade, an ambient window, a state change. Nothing calls it off screen or in a hidden tab, so the canvas idles at 0 frames. (`frameloop="always"` draws every vsync forever.)
- **`dpr={[1, 1.5]}`** clamps the device pixel ratio; the ladder's DPR rungs lower the cap through `useThree((s) => s.setDpr)`.
- **drei `PerformanceMonitor`** reports sustained frame-rate drops and recoveries. Wire `onDecline` and `onIncline` into the step-down ladder (DPR first, then counts) and apply each rung at a calm frame, never mid-move. `flipflops` caps the back and forth; `onFallback` fires when it gives up, and the scene stays on its lowest rung (slowness never drops to stills).
- **`useFrame`:** no allocations (preallocate vectors and matrices), uniforms and refs only, stores read with `getState()` (no React render per frame), no `setState` per frame.
- **Lab mode:** `frameloop="never"`; time comes from a store that `renderAt(t)` sets, and `advance()` draws the frame synchronously. `useFrame` reads `t` from that store and never from `state.clock`, so a frame is a pure function of t.
- **One canvas per viewport;** unmount a canvas once it is 50% out of view. Instanced meshes or points for anything repeated.
- **Compile before showing:** `gl.compileAsync(scene, camera)` behind the poster, then crossfade (0.4 s quart).
- **Bloom** (postprocessing) only on named elements: selective, threshold 0.9, intensity 0.6, mipmap blur at half resolution.
- The r186 traps from §5 apply. Pin three, R3F and drei at the repo's versions and name them in the OUTPUT line.
