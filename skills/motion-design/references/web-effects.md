# Web effects: motion inside real codebases

The codebase track. Input is a director prompt with `TYPE: web` (or `both`), a WEB output table and one COMPONENT block
per effect (`$LIB/prompts/director-prompt.md` section 6). The floor every effect meets, its budgets and its 14
acceptance tests live in `$LIB/prompts/always-web.md`; the prompt lists only its overrides. Machine rules for dev servers
and production builds: `references/machine.md` section 5. Motion APIs: `references/motion-react.md` and
`references/motion-js.md`.

## Contents
1. The track in seven steps
2. Read the repo first
3. Two contracts: render and live
4. The dual-mode pattern
5. Module recipes
   - 5.1 Load hero intro · 5.2 Scroll scene · 5.3 3D / WebGL hero · 5.4 Custom cursor · 5.5 Micro-interactions
   - 5.6 Text reveal and in-view · 5.7 Data viz · 5.8 Interactive demo
6. The step-down ladder
7. The loader contract
8. Next.js App Router transitions
9. Integration and live QA
10. Fixes from live pages
11. Recipes
12. Save

---

## 1. The track in seven steps

1. **Read the prompt and the repo** (section 2). The WEB table fixes placement, trigger, stack and devices; each
   COMPONENT block is one component with one owner file.
2. **Prototype standalone first,** in the project's `qa/<piece>-proto/` (or a scratch folder under `$LIB/out/`), under
   both contracts (section 3). The prototype iterates with no dev server running: on alikhver the dev server was the
   largest RAM and disk consumer.
3. **Gate on named stills** from the prototype at the three devices and reduced motion. Stop in GATED mode.
4. **Integrate into `src/`** after approval: tokens from the repo's tokens file, the owner files the blocks name. The dev
   server runs only for this step, through `heavy.mjs`.
5. **Live QA on a production build** (section 9): the dev server once served truncated chunks that looked like hydration
   bugs.
6. **Acceptance:** the 14 tests in `always-web.md` plus the prompt's overrides, one C5 line each ("not run" where no lab
   command exists yet), numbers into `perf.json`.
7. **Save** the prototype as the gallery entry with the integrated files (section 12). Stop every server this run started.

```bash
P=qa/hero-proto/index.html
node "$LIB/lab/audit.mjs" $P --overflow --reduced                               # light for 2D; add --gpu for WebGL (heavy)
node "$LIB/lab/stills.mjs" $P --named stills.json --sheet --size 1536x864
node "$LIB/lab/stills.mjs" $P --named stills.json --sheet --size 1920x1080
node "$LIB/lab/stills.mjs" $P --named stills.json --sheet --size 390x844 --query tier=phone
node "$LIB/lab/stills.mjs" $P --named stills.json --sheet --query reduced=1
```

## 2. Read the repo first

| Read | It decides |
|---|---|
| `package.json` | next, react, motion (or framer-motion), gsap and @gsap/react, lenis, three, @react-three/fiber and drei, d3, with versions: which APIs and which traps apply |
| Token sources: `globals.css` `@theme`, the Tailwind config, `src/lib/motion.ts`, any `tokens.ts` | where every number goes; new tokens go into the same file |
| Existing motion components: `MotionConfig` at the root, smooth scroll, cursor, route transition, loader | reuse them; one owner per behavior |
| `CLAUDE.md` | copy rules (they go into A4 already; check them against the code) |
| `next.config.*` | `distDir` from `NEXT_DIST_DIR` for production QA (machine.md section 5), `transpilePackages`, `experimental` flags |
| `app/` or `pages/` | the router, and so the transition options in section 8 |

- **One animation library per concern.** A second library needs an A8 or C2 line: two libraries fight over frames and
  both ship in the bundle. A repo on `framer-motion` keeps that package; moving it to `motion` is its own decision.
- **Pinned versions:** motion 14.6.0, gsap 3.15.0, three 0.186.x, or what the repo pins.
- **Root setup** the effects rely on: `<MotionConfig reducedMotion="user">` at the root (React) or `gsap.matchMedia()`
  for GSAP, and a `.js` class set by an inline head script so CSS can tell when JS will run.

## 3. Two contracts: render and live

```
Render contract: window.MOTION = { width, height, fps, duration, loop, poster }; window.renderAt(t); window.__ready.
Live contract:   window.__fx = { frames, tier, step, ladder: [{t, why, rung, p75, pr, n}], layouts,
                                 stats(n) -> { dt: [], cpu: [], y: [] } }      // ring buffer of the last n frames
URL keys:        ?render=1 (lab mode) ?t= ?u= ?r= ?tier=phone|still ?reduced=1 ?nostep=1 (freeze the ladder)
Seek hooks:      window.__<name>Seek(t) under ?<name>seek=1, for live components that are not pieces
```

- **The render contract** makes every lab tool work on the prototype: `audit`, `stills --named`, `sheet`, `render`, and a
  future film. `renderAt(t)` maps t to intro time, scroll progress u, release r or a state through the COMPONENT's LAB
  line.
- **`__fx`** tells tools and people what the live page chose: frames drawn, tier, ladder rung and its history, how often
  the scene re-measured (`layouts`: a URL-bar resize that re-measures shows up here), and per-frame interval, CPU ms and
  scrollY.
- **Seek hooks** give frame-exact stills of components that run on the real clock (a loader, a page transition, a hero
  intro). Under the key, every CSS and WAAPI animation pauses and the hook sets them all to one time:

```js
if (new URLSearchParams(location.search).has('ldrseek')) {
  window.__ldrSeek = (t) => {
    for (const a of document.getAnimations()) { a.pause(); a.currentTime = t * 1000; }
    drawLoader(progressAt(t));                                  // JS-driven parts read the same t
  };
}
```

Wall-clock stills of a live page drift 0.5 to 1 s; when a component has no hook, label each still with its real lateness.

## 4. The dual-mode pattern

One `drawFrame(state)` draws every pixel from a plain state object. In lab mode `renderAt(t)` builds that state from t;
live, an on-demand loop builds it from the intro clock and scroll. Same pixels in QA stills, the site and a film. Start
from `$LIB/templates/dual-mode`.

```js
const q = new URLSearchParams(location.search);
const LAB = q.has('render');                                     // the lab opens pieces with ?render=1&t=0
const TIER = q.get('tier') ?? (matchMedia('(max-width: 767px)').matches ? 'phone' : 'desk');
const REDUCED = q.get('reduced') === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches;
const NOSTEP = q.get('nostep') === '1';

function drawFrame(s) { /* pixels from { intro, u, r, tier, reduced } only: no clocks, no Math.random, no DOM reads */ }

// The LAB line, as code: t 0 to 1.6 s intro; 1.6 to 11.6 s u 0 to 1 (10 s per u); 11.6 to 14.6 s release r 0 to 1
const stateAt = (t) => ({ intro: clamp(t / 1.6, 0, 1), u: clamp((t - 1.6) / 10, 0, 1), r: clamp((t - 11.6) / 3, 0, 1) });

window.__ready = false;
assetsReady.then(() => { window.__ready = true; });
if (LAB) {
  window.MOTION = { width: 1920, height: 1080, fps: 60, duration: 14.6, loop: false, poster: 0 };
  window.renderAt = (t) => {
    const s = stateAt(t);
    if (q.has('u')) s.u = +q.get('u');                           // ?u= and ?r= jump straight to a pose
    if (q.has('r')) s.r = +q.get('r');
    drawFrame({ ...s, tier: TIER, reduced: REDUCED });
  };
} else startLive();
```

The live loop draws only while something is unsettled: the intro, the scroll follower, a fade, an ambient window. Off
screen and in a hidden tab it draws nothing.

```js
function startLive() {
  const st = { intro: 0, u: { x: 0, v: 0 }, uT: 0, r: 0, raf: 0, last: 0, inView: true, t0: performance.now(), ambientUntil: 0 };
  const on = () => st.inView && !document.hidden;
  const wake = () => { if (!st.raf && on()) { st.last = performance.now(); st.raf = requestAnimationFrame(frame); } };
  function frame(now) {
    st.raf = 0;
    if (!on()) return;
    const dt = Math.min(0.05, (now - st.last) / 1000); st.last = now;
    const c0 = performance.now();
    st.intro = REDUCED ? 1 : clamp((now - st.t0) / 1600, 0, 1);
    follow(st.u, st.uT, dt);
    drawFrame({ intro: st.intro, u: REDUCED ? st.uT : st.u.x, r: st.r, tier: TIER, reduced: REDUCED });
    record(dt * 1000, performance.now() - c0, scrollY);
    const busy = st.intro < 1 || Math.abs(st.u.x - st.uT) > 1e-4 || Math.abs(st.u.v) > 1e-3 || now < st.ambientUntil;
    if (busy) st.raf = requestAnimationFrame(frame);
  }
  addEventListener('scroll', () => { st.uT = uFromScroll(); st.r = rFromScroll(); wake(); }, { passive: true });
  new IntersectionObserver(([e]) => { st.inView = e.isIntersecting; wake(); }).observe(stage);
  document.addEventListener('visibilitychange', wake);
  wake();
}

// critically damped follower (zeta 1, 3.5 Hz), exact for any dt: the scene reads scroll through it and never overshoots
function follow(s, target, dt, hz = 3.5) {
  const w = 2 * Math.PI * hz, d = s.x - target, k = (s.v + w * d) * dt, e = Math.exp(-w * dt);
  s.x = target + (d + k) * e;
  s.v = (s.v - w * k) * e;
}
```

Scroll progress from a pin length in pixels with a vh term, measured in `lvh` so the iOS URL bar never re-measures it:

```js
const probe = document.body.appendChild(document.createElement('div'));
probe.style.cssText = 'position:fixed;top:0;height:100lvh;visibility:hidden;pointer-events:none';
let top = 0, P = 1, lvh = 0, lastW = 0;
function measure() {
  lvh = probe.offsetHeight; lastW = innerWidth;
  top = section.getBoundingClientRect().top + scrollY;
  P = clamp(TOK.pinMin, TOK.pinK * lvh, TOK.pinMax);           // P = clamp(minPx, k × 100lvh, maxPx)
  fx.layouts++;
}
addEventListener('resize', () => { if (innerWidth !== lastW || probe.offsetHeight !== lvh) { measure(); wake(); } });
const uFromScroll = () => clamp((scrollY - top) / P, 0, 1);
const rFromScroll = () => clamp((scrollY - top - P) / (TIER === 'phone' ? lvh : 0.5 * lvh), 0, 1);
```

`__fx` with its ring buffer:

```js
const N = 600, RB = { dt: new Float32Array(N), cpu: new Float32Array(N), y: new Float32Array(N) };
let ri = 0;
const fx = window.__fx = {
  frames: 0, tier: TIER, step: 0, ladder: [], layouts: 0,
  stats(n = 120) {
    const out = { dt: [], cpu: [], y: [] };
    for (let k = Math.max(0, ri - Math.min(n, N)); k < ri; k++) for (const key in RB) out[key].push(RB[key][k % N]);
    return out;
  },
};
function record(dt, cpu, y) { const i = ri++ % N; RB.dt[i] = dt; RB.cpu[i] = cpu; RB.y[i] = y; fx.frames++; }
```

For TYPE both, the cue table (`cues.ts` or JSON) feeds `stateAt`, so retiming the site retimes the film. React projects
take the same bridge from `templates/motion-react` (`cues.ts` with `?lab=1`).

## 5. Module recipes

Each module's required numbers are in the director's checklist (`motion-director/references/modules-web.md`); the
COMPONENT block carries them. These are the build shapes.

### 5.1 Load hero intro

Frame 0 is the finished layout from server HTML, and the intro runs as CSS keyframes from first paint, so it needs no
hydration and the LCP text is painted at once. Readable by 0.65 s, settled by 1.6 s.

```css
.intro .mask { display: inline-block; overflow: clip; padding-bottom: .08em; margin-bottom: -.08em; vertical-align: top; }
.intro .mask > span { display: inline-block;
  animation: intro-rise var(--dur-type) var(--ease-expo) both;
  animation-delay: calc(var(--t-h1) + var(--i) * var(--stagger-word)); }     /* --i set per word in the server HTML */
.intro .lead { animation: intro-fade .5s var(--ease-enter) var(--t-lead) both; }
.intro .cta  { animation: intro-rise .6s var(--spring-premium) calc(var(--t-cta) + var(--i) * 60ms) both; }
@keyframes intro-rise { from { transform: translateY(105%); } }
@keyframes intro-fade { from { opacity: 0; transform: translateY(12px); } }
@media (prefers-reduced-motion: reduce) { .intro * { animation: none !important; } }

/* anything JS animates starts hidden only when JS will run, and shows its final state at 1.6 s if JS never latches */
@media (prefers-reduced-motion: no-preference) {
  .js [data-intro-js] { opacity: 0; animation: intro-failsafe 0s 1.6s forwards; }
}
@keyframes intro-failsafe { to { opacity: 1; } }
```

`--spring-premium` is a spring baked into CSS `linear()` (section 11). JS that takes over an element sets
`el.style.animation = 'none'` first. QA stills at t 0, 0.3, 0.65, 1.2 and 2.0 s; the lab seeks CSS animations itself.

### 5.2 Scroll scene

The scene scrubs with scroll; text is triggered (it plays at its own speed on entering a hold and reverses on leaving),
so nothing moves while it is read. Native scroll; the scene reads u through the follower.

```css
.scene { height: calc(clamp(1100px, 150lvh, 1700px) + 100lvh); }             /* P + one viewport (tokens in practice) */
.scene > .stage { position: sticky; top: 0; height: 100lvh; overflow: clip; } /* an overflow: hidden ancestor breaks sticky */
@media (prefers-reduced-motion: reduce) { .scene { height: auto; } .scene > .stage { position: static; } }
```

**motion/react** (DOM scenes):

```tsx
const ref = useRef<HTMLElement>(null);
const { scrollYProgress: u } = useScroll({ target: ref, offset: ['start start', 'end end'] });   // 0 to 1 across P
const uf = useSpring(u, { stiffness: 484, damping: 44, restDelta: 0.0005 });   // zeta 1 at 3.5 Hz (mass 1: k = w², c = 2w)
const lift = useTransform(uf, [0.04, 0.18], [0, -120]);                        // segments straight from the SCROLL MAP
```

**GSAP ScrollTrigger** (when the repo already uses GSAP; the pin spacer replaces the sticky CSS):

```tsx
'use client';
import gsap from 'gsap'; import { ScrollTrigger } from 'gsap/ScrollTrigger'; import { useGSAP } from '@gsap/react';
gsap.registerPlugin(ScrollTrigger, useGSAP);

useGSAP(() => {
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    ScrollTrigger.create({
      trigger: ref.current, start: 'top top', end: () => '+=' + pinLength(), pin: stageRef.current,
      anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: (st) => scene.setTarget(st.progress),          // the scene follows u through its own follower
    });
  });
}, { scope: ref });
```

**Motion vanilla:** `scroll((u) => scene.setTarget(u), { target: section, offset: ['start start', 'end end'] })`. CSS
`animation-timeline: view()` covers simple reveals where supported (feature-detect with `CSS.supports`).

**Lenis** only when the prompt asks for it: `new Lenis({ autoRaf: true, lerp: 0.2, smoothWheel: true, syncTouch: false })`,
off under reduced motion, and ScrollTrigger fed through one bridge (`lenis.on('scroll', ScrollTrigger.update)`). Heavy
scenes keep reading native scroll.

**Triggered text with hysteresis** (thresholds from the SCROLL MAP; the gap stops flicker at the edge):

```js
let shown = false;
function onU(u) {
  if (!shown && u >= TOK.capIn) { shown = true; captionIn(); }        // e.g. 0.78
  else if (shown && u < TOK.capOut) { shown = false; captionOut(); }  // e.g. 0.70
}
```

**Swipe landings** (always-web test 4): every 311 px desktop swipe and 750 px phone flick lands inside a hold, at least
60 px from a move. Print them from the SCROLL MAP before building:

```js
// node landings.mjs   SEG = the SCROLL MAP as [u from, u to, 'hold' | 'move']; P in px per reference viewport
const SEG = [[0, .04, 'hold'], [.04, .18, 'move'], [.18, .36, 'hold'] /* ... */];
for (const [dev, P, step] of [['desk1536', 1296, 311], ['desk1920', 1620, 311], ['phone390', 1266, 750]]) {
  for (let px = 0; px <= P; px += step) {
    const u = px / P, seg = SEG.find(([a, b]) => u >= a && u < b) ?? SEG.at(-1);
    const gap = Math.min(...SEG.filter((s) => s[2] === 'move').flatMap(([a, b]) => [Math.abs(u - a), Math.abs(u - b)])) * P;
    console.log(dev, px, u.toFixed(3), seg[2], Math.round(gap), seg[2] === 'hold' && gap >= 60 ? 'ok' : 'FIX');
  }
}
```

The same u values become `landings.json` rows through the LAB line. Never: scroll-snap on long content, `preventDefault`
on wheel or touch, a changed scroll speed or direction, parallax on body copy.

### 5.3 3D / WebGL hero

The poster (the rest pose, in server HTML) is frame 0 on every tier. The scene loads as its own chunk after first paint,
compiles its shaders before the first frame, then crossfades in over the poster (0.4 s quart).

```tsx
'use client';
const Scene = dynamic(() => import('./Scene'), { ssr: false });

export function Hero3D() {
  const [load, setLoad] = useState(false), [live, setLive] = useState(false);
  useEffect(() => {
    const webgl2 = !!document.createElement('canvas').getContext('webgl2');
    if (!webgl2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;    // tier S keeps the poster
    const idle = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 600)); // Safari has no rIC
    idle(() => setLoad(true), { timeout: 600 });
  }, []);
  return (
    <div className="hero-stage">
      <img className="poster" src="/hero/rest.webp" alt="" data-live={live} />   {/* .poster[data-live=true] fades 0.4 s */}
      {load && <Scene onFirstFrame={() => setLive(true)} />}
    </div>
  );
}
```

```tsx
export default function Scene({ onFirstFrame }: { onFirstFrame: () => void }) {
  return (
    <Canvas dpr={[1, 1.5]} frameloop="demand" gl={{ antialias: false, powerPreference: 'high-performance' }}
      camera={{ fov: 35, position: [0, 1.2, 6] }}>
      <Rig />
      <Warmup onReady={onFirstFrame} />            {/* last child: everything above is mounted when its effect runs */}
    </Canvas>
  );
}
function Warmup({ onReady }: { onReady: () => void }) {
  const { gl, scene, camera, invalidate } = useThree();
  useEffect(() => {
    const el = gl.domElement;
    const lost = (e: Event) => { e.preventDefault(); toTierS(); };            // poster in place; rebuild on restore
    el.addEventListener('webglcontextlost', lost);
    el.addEventListener('webglcontextrestored', rebuild);
    gl.compileAsync(scene, camera).then(() => { invalidate(); requestAnimationFrame(onReady); });
    return () => { el.removeEventListener('webglcontextlost', lost); el.removeEventListener('webglcontextrestored', rebuild); };
  }, []);
  return null;
}
function Rig() {
  useFrame((state, dt) => {
    // uniforms only: preallocated vectors, no new objects, no layout reads
    if (follower.step(dt)) state.invalidate();      // keep drawing only while something is unsettled
  });
  return null;
}
```

- **Render on demand:** `frameloop="demand"`, `invalidate()` from scroll and input handlers and while a follower or fade
  is unsettled; nothing off screen (IntersectionObserver) or in a hidden tab; one canvas per viewport.
- **Tiers:** A desktop, C under 768 px (phone poses, lighter counts), S only for reduced motion, no WebGL2, or a failed or
  lost context. No hardware guessing: iOS caps `hardwareConcurrency` and many phones report 4 GB `deviceMemory`, so slow
  devices step down at runtime (section 6). drei's `PerformanceMonitor` and `AdaptiveDpr` cover DPR; counts go through
  the ladder because its rungs wait for a calm frame.
- **One-program scenes** (points, a single shader) go raw WebGL2: the Facets engine shipped at 10.7 KB plus a 7.3 KB
  worker gzipped, and the home page loaded no three.js. See `references/engines.md`.
- Labels are DOM over the canvas; the canvas is `aria-hidden` and every fact it shows exists as text.

### 5.4 Custom cursor

Fine pointers with motion allowed only. The dot is exact; the ring follows on a spring (zeta 0.9, 6 Hz); one rAF writer
that stops when settled; the native cursor hides only after the custom one has drawn.

```js
const ok = matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
if (ok) {
  const X = { p: 0, v: 0 }, Y = { p: 0, v: 0 };
  let tx = 0, ty = 0, raf = 0, last = 0, drawn = false;
  const spring = (s, to, dt, zeta = 0.9, hz = 6) => {               // semi-implicit Euler in 1/240 s substeps
    const w = 2 * Math.PI * hz;
    for (let h = dt; h > 1e-6; h -= 1 / 240) {
      const k = Math.min(h, 1 / 240);
      s.v += (-w * w * (s.p - to) - 2 * zeta * w * s.v) * k; s.p += s.v * k;
    }
  };
  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    spring(X, tx, dt); spring(Y, ty, dt);
    ring.style.transform = `translate3d(${X.p}px, ${Y.p}px, 0)`;
    const moving = Math.abs(X.p - tx) + Math.abs(Y.p - ty) > 0.1 || Math.abs(X.v) + Math.abs(Y.v) > 1;
    raf = moving ? requestAnimationFrame(tick) : 0;
  };
  addEventListener('pointermove', (e) => {
    tx = e.clientX; ty = e.clientY;
    if (!drawn) { X.p = tx; Y.p = ty; drawn = true; }
    dot.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    document.documentElement.classList.add('cursor-on');           /* CSS: .cursor-on { cursor: none } except inputs */
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }, { passive: true });
}
```

States (links and buttons 32 px at 10 percent fill with a 30 percent pull to the center; named targets 72 px with a 12 px
label 80 ms after the grow) read target rects cached once on `pointerenter`, so pointer moves do no layout reads. Ring and dot are `aria-hidden`
with `pointer-events: none`; the focus ring and hit targets stay visible; text inputs keep the native I-beam.
`mix-blend-mode: difference` only with a stated budget (it is costly on large layers, in Safari most).

### 5.5 Micro-interactions

State commits first and the animation decorates it (INP ≤ 200 ms). Hover and focus live in CSS, so every hover has its
focus-visible twin; presses ride `SPRING.touch` (visualDuration 0.25, bounce 0.2).

```css
.btn { position: relative; transition: transform .2s var(--ease-enter), background-color .15s linear; }
@media (hover: hover) and (pointer: fine) { .btn:hover { transform: translateY(-2px); } }
.btn:focus-visible { transform: translateY(-2px); outline: 2px solid var(--ink); outline-offset: 2px; }
.btn::after { content: ''; position: absolute; inset: 0; border-radius: inherit; box-shadow: var(--shadow-lift);
              opacity: 0; transition: opacity .2s var(--ease-enter); }               /* shadows animate as opacity */
@media (hover: hover) and (pointer: fine) { .btn:hover::after { opacity: 1; } }
.btn:focus-visible::after { opacity: 1; }
```

```tsx
<motion.button whileTap={{ scale: 0.97 }} transition={SPRING.touch} onClick={() => setSaved(true)}>Save</motion.button>
```

```js
press('.btn', (el) => { animate(el, { scale: 0.97 }, SPRING_TOUCH); return () => animate(el, { scale: 1 }, SPRING_TOUCH); });
```

- Magnetic pull 8 to 14 px with y at 0.6 of x (`motion-react.md` pattern 5); tilt 7 degrees at most (4 on tall cards),
  perspective 1200 to 1400 px, only the media tilts.
- Toggles: two edges on two springs, the leading one faster, for a liquid stretch.
- Toasts: a `role="status"` region in the server HTML before the first toast; hold 0.3 s per word + 0.5 s; pause on hover
  and focus.
- Spinners show after 150 ms and stay at least 400 ms once shown:

```js
async function withSpinner(work) {
  let shownAt = 0;
  const id = setTimeout(() => { spinner.hidden = false; shownAt = performance.now(); }, 150);
  try { return await work; }
  finally {
    clearTimeout(id);
    if (shownAt) await new Promise((r) => setTimeout(r, Math.max(0, 400 - (performance.now() - shownAt))));
    spinner.hidden = true;
  }
}
```

### 5.6 Text reveal and in-view

Split after `document.fonts.ready` (lines break differently in the fallback font), keep the text readable to screen
readers, and move whole words or lines through padded masks. In-view reveals are for content below the fold; above the
fold the load intro (5.1) runs from CSS.

```js
import { animate, inView, stagger } from 'motion';
await document.fonts.ready;
const mask = (w) => { const m = document.createElement('span'), s = document.createElement('span');
  m.className = 'mask'; s.textContent = w; m.append(s); return m; };
for (const el of document.querySelectorAll('[data-reveal="words"]')) {
  const text = el.textContent.trim();
  const sr = Object.assign(document.createElement('span'), { className: 'sr-only', textContent: text });
  const vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true');
  vis.append(...text.split(/\s+/).flatMap((w, i) => (i ? [' ', mask(w)] : [mask(w)])));
  el.replaceChildren(sr, vis);
}
inView('[data-reveal]', (el) => {                                // returns nothing, so it fires once
  animate(el.querySelectorAll('.mask > span'), { y: ['105%', '0%'] }, { duration: 0.7, ease: EASE.expo, delay: stagger(0.09) });
}, { amount: 0.2 });
```

Units and staggers: chars 25 to 30 ms (display lines and short labels only), words 60 to 120 ms, lines 120 ms. Section
reveals rise 16 px over 500 ms at 20 percent in view, once, 60 ms apart, 6 children at most, and only on ranked sections:
a fade-and-rise on every block is on the ban list. Typing runs at 2 characters per frame. Reduced motion: final state, or
opacity only within 200 ms.

### 5.7 Data viz

Real data from a file. Axes, labels and units appear before the data, and the server HTML holds the final chart, so
no-JS and reduced motion show the result. Hundreds of marks get one WAAPI animation each from one call: 805 GSAP tweens
froze a throttled phone for 6 to 14 s.

```js
// CSS: .bar { transform-origin: 50% 100%; } .js .viz:not(.played) .bar { transform: scaleY(0); }
inView('.viz', (viz) => {
  const marks = viz.querySelectorAll('.bar');
  viz.classList.add('played');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  marks.forEach((m, i) => m.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }],
    { duration: 550, delay: (i / marks.length) * 600, easing: EASE_CSS.quint, fill: 'backwards' }));
}, { amount: 0.5 });

// counters: the final value is in the server HTML; the animated copy is aria-hidden
inView('[data-count]', (el) => {
  const out = el.querySelector('[aria-hidden]'), to = Number(el.dataset.count);
  animate(0, to, { duration: 1.3, ease: EASE.out, onUpdate: (v) => { out.textContent = Math.round(v).toLocaleString(); } });
}, { amount: 0.55 });
```

Counters use tabular figures and land whole; nothing reads "000" before its data. Lines draw by `pathLength` over 1.2 s.
SVG up to 1 to 2k marks, Canvas above; D3 for scales, Motion or CSS for the animation.

### 5.8 Interactive demo

A written state machine; input during a transition is queued one deep and never silently lost; the first frame is a
finished idle state.

```js
const M = { idle: { start: 'running' }, running: { done: 'result' }, result: { reset: 'idle' } };
let state = 'idle', busy = false, queued = null;
function send(ev) {
  if (busy) { queued = ev; return; }
  const next = M[state][ev];
  if (!next) return;
  busy = true; state = next;
  enter(next).finished.then(() => { busy = false; if (queued) { const e = queued; queued = null; send(e); } });
}
```

The result is read from the mechanism, with synthetic data whose invariants are asserted. A hint appears after 3 to 5 s
idle, twice at most. Keyboard and touch reach every state. Sound starts after the first click, with a mute toggle. A
DEMO path (`?demo=1`, scripted inputs through `renderAt(t)`) makes it recordable at 1080 square.

## 6. The step-down ladder

Slow devices get lighter and keep moving. After 30 warm-up frames, each window of 60 active frames reads its p75
interval; above 25 ms the next rung applies at a calm frame (during a hold or at rest). Rungs lower DPR first, then
counts. Two rungs in a row that each buy under 8 percent mean the cap is outside the page (Low Power Mode, Energy Saver):
return to where that streak began and stop.

```js
const RUNGS = TIER === 'phone'
  ? [[1.5, 8192], [1.0, 8192], [0.75, 8192], [0.75, 4096]]
  : [[1.5, 32768], [1.0, 32768], [1.0, 16384], [1.0, 8192]];      // [DPR cap, count]
const WARM = 30, WINDOW = 60, SLOW_MS = 25, MIN_GAIN = 0.08;
const lad = { rung: 0, active: 0, win: [], pending: null, judging: null, weak: [], stopped: NOSTEP };
const quantile = (a, p) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(p * a.length))];

function ladderSample(dtMs, active) {              // once per drawn frame; active = intro, scroll or input frames
  if (lad.stopped || !active) return;              // ambient frames never count
  if (++lad.active <= WARM) return;
  lad.win.push(dtMs);
  if (lad.win.length < WINDOW) return;
  const p75 = quantile(lad.win, 0.75); lad.win = [];
  if (lad.judging) {                               // what did the last rung buy?
    const gain = (lad.judging.p75 - p75) / lad.judging.p75;
    lad.weak = gain < MIN_GAIN ? [...lad.weak, lad.judging.from] : [];
    lad.judging = null;
    if (lad.weak.length === 2) { lad.pending = { to: lad.weak[0], p75, why: 'external cap' }; lad.stopped = true; return; }
  }
  if (!lad.pending && p75 > SLOW_MS && lad.rung < RUNGS.length - 1) lad.pending = { to: lad.rung + 1, p75, why: 'slow' };
}

function ladderAtCalmFrame(apply) {                // drawFrame calls this during a hold or at rest
  const p = lad.pending;
  if (!p) return;
  const from = lad.rung;
  lad.rung = p.to; lad.pending = null; lad.win = [];
  if (p.why === 'slow') lad.judging = { from, p75: p.p75 };
  const [pr, n] = RUNGS[lad.rung];
  apply(pr, n);                                    // resize the canvas inside the frame it draws: no blank frame
  fx.step = lad.rung;
  fx.ladder.push({ t: +(performance.now() / 1000).toFixed(2), why: p.why, rung: lad.rung, p75: +p.p75.toFixed(1), pr, n });
}
```

- A count rung fades the dropped points by vertex index over 0.5 s while kept points grow by `sqrt(N / n)` (capped at 2),
  so the density reads the same and nothing pops.
- `?nostep=1` freezes the ladder for QA stills; slow headless and WebKit runs otherwise step it at random.
- The lab has no slow-GPU simulator yet: C5 records "ladder: not exercised" unless a throttled `perf.mjs --device phone390
  --throttle 4` run stepped it.

## 7. The loader contract

Honest time: progress follows real loading and never runs ahead, and the overlay is gone by 1.4 s from first paint
whatever happens. Content sits in the DOM underneath from the start. No WebGL or GSAP on the loader path (SVG, CSS, WAAPI).

```html
<div id="ldr" aria-hidden="true"><svg class="mark">…</svg><i class="bar"></i></div>
<style>
  #ldr { position: fixed; inset: 0; z-index: 50; animation: ldr-out .3s var(--ease-exit) 1.1s forwards; } /* no-JS failsafe */
  @keyframes ldr-out { to { opacity: 0; visibility: hidden; } }
  html.ldr-skip #ldr { display: none; }
</style>
<script>
  (() => {                                              // inline, before first paint
    const q = new URLSearchParams(location.search), f = q.get('loader');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const late = performance.now() > 1200;              // the document reached the gate late
    const run = f === '1' || (f !== '0' && !reduced && !late && !sessionStorage.getItem('ldr'));
    document.documentElement.classList.toggle('ldr-skip', !run);
  })();
</script>
```

```js
const LDR = { cap: 1.4, min: 0.6, lag: 0.125, exit: 0.3 };       // seconds, from the tokens file
const tasks = [[0.3, document.fonts.ready], [0.4, heroImg.decode()], [0.3, heroFirstFrame]];   // weights sum to 1
let target = 0, shown = 0, last = performance.now(), done = false;
tasks.forEach(([w, p]) => p.then(() => { target += w; }, () => { target += w; }));
ldr.style.animation = 'none';                                    // JS owns the timing from here

function tick(now) {
  if (done) return;
  const dt = (now - last) / 1000; last = now;
  shown = Math.min(target, shown + (target - shown) * (1 - Math.exp(-dt / LDR.lag)));   // damped, capped at real progress
  drawLoader(shown);
  const t = now / 1000;                                          // rAF time shares performance.now()'s origin: s since navigation
  if ((shown > 0.999 && t >= LDR.min) || t >= LDR.cap) exit(LDR.exit); else requestAnimationFrame(tick);
}
for (const ev of ['keydown', 'pointerdown', 'wheel', 'touchstart']) addEventListener(ev, () => exit(LDR.exit), { once: true, passive: true });
function exit(s) {
  if (done) return; done = true;
  sessionStorage.setItem('ldr', '1');
  landMarkOnHero(s);                                             // the mark's last move lands on the hero's pixels
  ldr.animate([{ opacity: 1 }, { opacity: 0, visibility: 'hidden' }], { duration: s * 1000, easing: EASE_CSS.exit, fill: 'forwards' });
}
requestAnimationFrame(tick);
```

- The handoff is a match cut: the loader's mark animates (transform only) to the rect of the hero's mark, so the curtain
  opens onto the same image.
- `aria-hidden`, no focus trap, the skip link works, and the LCP text underneath is painted from the start.
- QA through the seek hook: `?loader=1&ldrseek=1` with `window.__ldrSeek(t)` (section 3), plus a skip test, a late
  document test and a no-JS test.

## 8. Next.js App Router transitions

`AnimatePresence` keyed by pathname gives enters in the App Router, but exits need the old route kept on screen, which
the router does not do by itself. Pick one option and name it in the COMPONENT block.

| Option | Exits | Use it for | Cost |
|---|---|---|---|
| Cover (overlay) | the old page holds under a cover | signature site-wide transitions with a mark or a word on the cover | intercepts link clicks; most code |
| View Transitions | browser snapshots of old and new | crossfades and shared-element morphs; cheap | feature-detected; snapshots are flat images |
| Frozen router + `AnimatePresence` | per-element Motion exits | exits that must be Motion animations | imports an internal Next path; pin Next and re-test on upgrade |
| `app/template.tsx` | none (enter only) | a simple rise on every page | remounts per navigation |

Shared rules: outgoing holds or fades 150 ms; a cover wipes in 0.4 s quart and the route is pushed only once covered;
the incoming page rises 12 px, opaque from its first frame (a page crossfade passes through flat gray); total 1.0 s or
less; while the route is not ready the cover stays alive (a 1 to 2 percent push, a readiness hairline); a second click
redirects the destination and never stacks covers; focus moves to `<main>` and the route is announced; reduced motion
gets a 100 ms crossfade.

**Cover** (alikhver's letter wipe followed this shape):

```tsx
'use client';
export function CoverLink({ href, ...rest }: React.ComponentProps<typeof Link>) {
  const router = useRouter();
  return <Link href={href} {...rest} onClick={(e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;  // new tabs stay native
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.preventDefault();
    coverTo(router, String(href));
  }} />;
}

let target: string | null = null, running = false;
export async function coverTo(router: { push(href: string): void }, href: string) {
  target = href;                                       // a second click mid-transition redirects
  if (running) return;
  running = true;
  const cover = document.getElementById('cover')!, inner = cover.firstElementChild as HTMLElement;
  await cover.animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }],
    { duration: 400, easing: EASE_CSS.quart, fill: 'forwards' }).finished;
  const breathe = inner.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.015)' }],
    { duration: 1200, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' });
  let pushed: string;
  do { pushed = target!; router.push(pushed); await routeReady(pushed); } while (target !== pushed);
  breathe.cancel();
  const main = document.querySelector('main')!;          // <main tabIndex={-1}>
  main.focus({ preventScroll: true });
  main.animate([{ transform: 'translateY(12px)' }, { transform: 'none' }], { duration: 500, easing: EASE_CSS.enter });
  await cover.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }],
    { duration: 500, easing: EASE_CSS.quart, fill: 'forwards' }).finished;
  running = false; target = null;
}

const routeReady = (href: string) => new Promise<void>((done) => {
  const path = new URL(href, location.href).pathname;
  const check = () => (location.pathname === path && document.querySelector('main[data-ready]') ? done() : requestAnimationFrame(check));
  check();                                             // the page sets data-ready once its hero is decoded
});
```

Back and forward go through the router untouched (no cover). `router.push` scrolls the new page into view by default
(`{ scroll: true }`), and the browser restores scroll on back.

**View Transitions** around `router.push`, resolved when the new pathname commits (feature-detected):

```tsx
let commit: (() => void) | null = null;
export function vtPush(router: { push(href: string): void }, href: string) {
  if (!('startViewTransition' in document) || matchMedia('(prefers-reduced-motion: reduce)').matches) return router.push(href);
  document.startViewTransition(() => new Promise<void>((r) => { commit = r; setTimeout(r, 1000); router.push(href); }));
}
export function useViewTransitionCommit() {            // call once in a client component inside the root layout
  const pathname = usePathname();
  useLayoutEffect(() => { commit?.(); commit = null; }, [pathname]);
}
```

```css
::view-transition-old(root) { animation: .15s var(--ease-exit) both vt-out; }
::view-transition-new(root) { animation: .5s var(--ease-enter) both vt-in; }
@keyframes vt-out { to { opacity: 0; } }
@keyframes vt-in { from { transform: translateY(12px); } }
.card-title { view-transition-name: var(--vt-name); }          /* shared elements get unique names */
```

Next 15 also has `experimental.viewTransition` with React's `unstable_ViewTransition` component; check the repo's Next
and React versions before choosing it.

**Frozen router** (exits as Motion animations):

```tsx
'use client';
import { LayoutRouterContext } from 'next/dist/shared/lib/app-router-context.shared-runtime';   // internal: pin Next
function FrozenRouter({ children }: { children: React.ReactNode }) {
  const ctx = useContext(LayoutRouterContext);
  const frozen = useRef(ctx).current;
  return <LayoutRouterContext.Provider value={frozen}>{children}</LayoutRouterContext.Provider>;
}
export function RouteTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={pathname} initial={{ y: 12 }} animate={{ y: 0, transition: { duration: 0.5, ease: EASE.enter } }}
        exit={{ opacity: 0, transition: { duration: 0.15, ease: EASE.exit } }}>
        <FrozenRouter>{children}</FrozenRouter>
      </motion.div>
    </AnimatePresence>
  );
}
```

Shared-element card expands use `layoutId` (`motion-react.md` pattern 2) with radius set through `style` so it is
scale-corrected.

## 9. Integration and live QA

Integrate after the gate: one component per COMPONENT block in its owner file, numbers from the repo's tokens, the
prototype's `drawFrame` and LAB mapping kept as they are. Then QA on a production build (`machine.md` section 5 has the
full sequence and the reasons):

```bash
# stop the dev server first: under heavy.mjs it holds the lab lock
NEXT_DIST_DIR=.next-build node "$LIB/lab/heavy.mjs" --label build -- npx next build    # chunk sizes for test 6
NEXT_DIST_DIR=.next-build npx next start -p 3100                                     # background; record the PID
node "$LIB/lab/status.mjs" --class heavy
node "$LIB/lab/perf.mjs" qa/hero-proto/index.html --sweep --device desk1536 --json perf.json
node "$LIB/lab/perf.mjs" http://localhost:3100/ --scroll --device desk1536
node "$LIB/lab/perf.mjs" http://localhost:3100/ --scroll --device desk1920
node "$LIB/lab/perf.mjs" http://localhost:3100/ --scroll --device phone390 --throttle 4
node "$LIB/lab/perf.mjs" http://localhost:3100/ --idle 5
# stop the server; delete .next-build
```

- Every `perf.mjs` run is heavy, takes the lock and runs an empty rAF control loop beside the page: the frame rule is p99
  ≤ max(17.5 ms, control p99 + 1 ms), and main-thread and GPU milliseconds say whether the effect itself is slow.
- Phone intervals under 4x throttle are reported and judged only when the throttled control loop is clean.
- C5 gets one line per acceptance test in `always-web.md`, with the numbers (p99 against control p99, main ms, GPU ms,
  idle frames, first effect frame after FCP, LCP element and time, CLS, chunk sizes). Tests 8, 11 and 12 have no lab
  command yet: C5 says "not run" and C8 asks Gleb for the one manual check each needs.
- Measure on the real GPU path (ANGLE D3D11 on this machine) and attribute long frames (LoAF) before blaming the effect.

## 10. Fixes from live pages

From alikhver.com, 2026-10-24 to 27. Symptom → fix. Offline-render fixes live in `references/lab.md`.

| Symptom | Fix |
|---|---|
| 805 GSAP tweens froze a throttled phone for 6 to 14 s | one `tl.call` starting one WAAPI animation per point; rest pose in CSS |
| A WAAPI color keyframe from `color-mix(in oklab, ...)` to a hex came out saturated green | write the target in oklab too |
| Lenis and ScrollTrigger fought for frames | Lenis on `autoRaf`; ScrollTrigger through one `onLenis` bridge; heavy scenes read native scroll |
| Smooth scroll on a pinned scene felt detached | no Lenis, no scroll-snap, no wheel or touch `preventDefault`; a critically damped follower (zeta 1, 3.5 Hz) |
| A programmatic glide fought the user | any wheel, touch or key ends it |
| Hit tests ran on every scroll event | at most every 100 ms, with a trailing check |
| A canvas rendered with nothing changing | render on demand: intro, scroll, pointer settle, ambient windows at 30 fps; 0 off screen or hidden |
| First-frame shader hitch | `compileAsync` (`KHR_parallel_shader_compile`) before the first frame |
| A vertex layout first met mid-scroll stalled ANGLE D3D11 about 50 ms | one program; VAOs sharing one layout |
| Per-frame garbage | uniforms only, preallocated matrices, no layout reads, no allocations in `useFrame` |
| A heavy hero on first load | lazy chunk after first paint; first-load JS under 180 KB gz; raw WebGL2 when one program suffices |
| A blank frame before WebGL drew | server-rendered poster at the exact pose; the canvas crossfades over it (0.4 s quart) |
| Bloom everywhere | bloom on named elements only (threshold 0.9, intensity 0.6), half-resolution luminance |
| Lost context | tier S until restored; rebuild from CPU copies |
| Hardware guessing sent real phones to stills | no guessing; runtime step-down (section 6) |
| A rung applied mid-morph read as a glitch | apply at a calm frame; never count ambient frames |
| A resolution rung flashed blank | resize the canvas inside the frame it draws |
| A particle rung popped | fade by vertex index over 0.5 s; kept points grow by `sqrt(N/n)` (cap 2) |
| The ladder kept stepping under Low Power Mode or Energy Saver | two rungs under 8 percent gain = an external cap: revert and stop |
| The iOS URL bar re-measured the scene | size in lvh; ignore resizes that change nothing |
| Swipes landed mid-morph | pin length clamped in px; landings checked at named viewports; the densest form gets the longest hold |
| The subject collided with copy on phones | a lens shift and a lock box computed from the buttons and caption |
| A loader ran ahead of loading or felt endless | weighted real progress with a damped lag; cap 1.4 s; skip on input; late-paint skip; CSS failsafe |
| Typing at one character per frame read as all at once | two characters per frame; counts land whole |
| A label named the next stage while the camera framed the previous | labels follow the camera: `label k = stageK(t - travel/12)` |
| Placeholder boxes or "000" before data | hidden until their own entrance; a postbuild script fails on placeholder copy |
| A page crossfade passed through flat gray | no page crossfade (section 8) |
| "Dead snow" between set pieces | one continuous thread carries the eye |
| A constant idle spin showed the readable front 2.7 s of 16 | rate `W0 (1 - 0.5 cos a)`: about 6.5 s of 24 readable |
| A ring seen edge-on became a bright slash | fade by facing: `smoothstep(0.2, 0.55, abs(cos))` |
| Long holds looked frozen | a sweep with a dark interval (8 s cycle, 4.8 s travel, 3.2 s dark), luminance capped |
| Scrubbed thresholds flickered | hysteresis: hand off at 0.78, reverse below 0.70 |
| Two pages sharing one sequence drifted | both read the same constants |
| Benchmarks lied | measure on the real GPU path; judge against an empty rAF control loop; attribute long frames (LoAF) first |
| The dev server served truncated chunks (Unexpected EOF) | measure on a production build; keep a liveness gate with retries |
| WebKit on Windows never redisplayed a WebGL canvas after a resize and ran about 12 fps | WebKit for layout, tier and fallback checks only; `?nostep=1`; reshoot or fresh loads |
| Wall-clock stills drifted 0.5 to 1 s | seek when possible; otherwise label each still with its lateness |
| Noise buried errors (`/_vercel/insights` 404 in every log) | dedupe and keep an allowlist |
| An approved look drifted after edits | a `--check` build script verifies that shipped buffers match the approved prototype by checksum |

## 11. Recipes

- **Mitered stroke draws** without a dot or a gap at the end: `pathLength="1"` and `stroke-dasharray: 1.01 2`, animating
  `stroke-dashoffset` from 1.01 to 0.
- **Iris reveals eased by area,** so the first frames never jump: `r = R * Math.sqrt(ease(t))`, with R the distance to
  the farthest corner (padded for any wobble).
- **Compositor wipes:** the outer mask (`overflow: clip`) translates one way and the inner layer translates back by the
  same amount; only transforms animate, so nothing repaints.
- **Pre-paint held layers:** Chrome skips painting a layer at opacity 0 and rasterizes one at 0.001, so a held layer
  parked at 0.001 shows its first visible frame without a hitch.
- **Build timelines near the viewport,** one per task, so none joins a long task:

  ```js
  export function whenNear(el, build) {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); setTimeout(build, 0); } },
      { rootMargin: '100% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }
  ```
- **A "printed" paragraph** from a registered percentage driving a mask:

  ```css
  @property --p { syntax: '<percentage>'; inherits: false; initial-value: 0%; }
  .printed { mask-image: linear-gradient(180deg, #000 calc(var(--p) - 8%), transparent var(--p)); transition: --p 1.2s var(--ease-move); }
  .printed.in { --p: 108%; }
  ```
- **CSS failsafes** so content never stays hidden without JS (5.1, 7).
- **Springs as CSS `linear()`,** sampled over the settle time `ln(1000) / (zeta · 2π · Hz)`, so CSS and WAAPI ride the
  same springs as Motion:

  ```js
  export function springLinear(zeta, hz, samples = 40) {
    const w = 2 * Math.PI * hz, T = Math.log(1000) / (zeta * w), wd = w * Math.sqrt(Math.max(1e-6, 1 - zeta * zeta));
    const x = (t) => zeta >= 1 ? 1 - (1 + w * t) * Math.exp(-w * t)
      : 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + (zeta * w / wd) * Math.sin(wd * t));
    const pts = Array.from({ length: samples + 1 }, (_, i) => +x((i / samples) * T).toFixed(4));
    pts[samples] = 1;
    return { easing: `linear(${pts.join(', ')})`, duration: T };    // e.g. --spring-premium in the tokens CSS
  }
  ```
- **Morphable contours:** rings from the same seed with the same point count, so CSS can interpolate `path()`
  keyframes; resample a polygon at the ring's own angles so a morph never twists.
- **The poster from the same pose math** as the canvas (one `rig.ts` both import), so the poster is the rest frame to the
  pixel.
- **Loop pieces on a page:** `draw(t)`, one shared clock, and `freeze(t)` for stills and reduced motion.
- **Hover speeds a loop's clock** (1.0x to 1.6x with a 0.3 s time constant); the phase integrates speed, so the picture
  never jumps:

  ```js
  let phase = 0, speed = 1, target = 1;
  const tick = (dt) => { speed += (target - speed) * (1 - Math.exp(-dt / 0.3)); phase += dt * speed; draw(phase); };
  el.addEventListener('pointerenter', () => { target = 1.6; wake(); });
  el.addEventListener('pointerleave', () => { target = 1; wake(); });
  ```

## 12. Save

The standalone prototype is the gallery entry (it renders a poster and a contact sheet); the integrated component files
go in through `--also`. Pushed by default once the PII scan is clean; any hit, or Gleb saying no, keeps it local.

```bash
node "$LIB/lab/save-piece.mjs" qa/hero-proto --title "Scroll hero" --kind web --project "$PWD" --engine r3f \
  --prompt "$LIB/prompts/directed/2026-11-01-scroll-hero.director.md" --process PROCESS.md \
  --also src/components/hero/Hero3D.tsx,src/components/hero/Scene.tsx,src/components/hero/cues.ts \
  --perf perf.json --stills <sheet.jpg> --tags "web,scroll,3d" --push
```

`--kind both` for a dual-mode piece (add the film's `score.wav` and its cue sheet through `--also`). The repo is public:
client data becomes sample data, client names and figures stay out, fonts without a license file become Geist, and
PROCESS.md says what was swapped. Stop every server this run started and write C7 (`machine.md` section 9).
