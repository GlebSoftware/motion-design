# Motion 14.6.0: React reference

Verified against installed types/builds. Keys: **[FM]** `framer-motion/dist/index.d.ts`, **[MD]**
`motion-dom/dist/index.d.ts`, **[FMes]** `framer-motion/dist/es/…`, **[MDes]** `motion-dom/dist/es/…`, **[CL]**
`CHANGELOG.md`. Docs (motion.dev) used only to confirm intent. *(unverified)* = not checked in types/source.
`motion/react` re-exports everything from `"motion"` (animate, stagger, frame, easings…) ([FM] l.4 to 11).

## Contents
1. Entry points
2. `motion` components: initial / animate / exit / transition
3. Variants and orchestration
4. Gestures and viewport
5. Drag
6. AnimatePresence
7. Layout animations, `layoutId`, `LayoutGroup`, gotchas
8. Hooks
9. `MotionConfig`, reduced motion
10. `Reorder`
11. Patterns (8)
12. Next.js App Router route transitions

---

## 1. Entry points

| import | what | when |
|---|---|---|
| `motion/react` | everything: `motion`, `m`, `AnimatePresence`, hooks, plus all of `"motion"` | default |
| `motion/react-client` | per-element components only: `import * as motion from "motion/react-client"` → `<motion.div>` | RSC / smallest import of components; no `create`, no hooks |
| `motion/react-m` | per-element `m` components + `create` (= minimal component factory) | with `LazyMotion` |
| `motion/react-mini` | `useAnimate` backed by WAAPI-only `animateMini` | tiny imperative use |
| `motion/react-animate-view` | `<AnimateView>` (React 19.3+ `ViewTransition`, 13.4) | view transitions |
Component modules carry `"use client"` ([FMes] `render/components/motion/elements.mjs`), but any component that
calls hooks must itself be a client component in Next.js App Router.

`LazyMotion` + `m` (code-split features): `<LazyMotion features={domAnimation} strict>`: `domMin` = animations
only; `domAnimation` = animations + hover/tap/focus/inView gestures; `domMax` = + drag + layout
([FMes] `render/dom/features-*.mjs`). `features` may be `() => import("./features").then(r => r.default)`.
`strict` throws if a full `motion.*` renders inside.

Custom components: `motion.create(Component, { forwardMotionProps?, type?: "html" | "svg" })` ([FM] l.918 to 946);
the component must forward `ref` to its DOM node.

## 2. `motion` components

```jsx
<motion.div
  initial={{ opacity: 0, y: 12 }}           // object | variant label(s) | false (start at `animate`, no mount anim)
  animate={{ opacity: 1, y: 0 }}            // object | label(s) | legacy controls
  exit={{ opacity: 0 }}                     // needs an AnimatePresence ancestor
  transition={{ duration: 0.4, ease: "easeOut", y: { type: "spring", bounce: 0.3, visualDuration: 0.4 } }}
  style={{ x: mv, rotate: 10 }}             // accepts MotionValues and independent transforms
  onAnimationStart={def => {}} onAnimationComplete={def => {}} onUpdate={latest => {}}
/>
```
- Target objects may carry `transition` and `transitionEnd` ([MD] l.121 to 124).
- Transition keys are the vanilla ones (motion-js.md §4) plus `when`, `delayChildren`, `default`, `layout`
  (layout-animation transition), `inherit: true` (merge with parent transition, 12.32).
- Default transition when none given: transforms → springs, others → 0.3 s tween (see motion-js.md §2).
- `MotionValue` children render text without React re-renders: `<motion.span>{rounded}</motion.span>`
  ([FM] l.186 `children?: ReactNode | MotionValueNumber | MotionValueString`).
- `transformTemplate={(t, generated) => string}`; `custom`; `inherit={false}` stops variant inheritance;
  `values={{…}}` supplies motion values ([MD] l.978 to 1034).
- SVG: `<motion.path initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />` (`pathLength/pathOffset/pathSpacing`).

## 3. Variants and orchestration

```jsx
const list = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { when: "beforeChildren", delayChildren: stagger(0.06, { from: "first" }) } },
}
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }
<motion.ul variants={list} initial="hidden" animate="show">
  {items.map(i => <motion.li key={i.id} variants={item} />)}   // children inherit "hidden"/"show"
</motion.ul>
```
- Children with `variants` and no own `animate` follow the parent's labels (propagation) ([MD] `MotionNodeAnimationOptions`).
- **v14 stagger:** `delayChildren: stagger(interval, { from, ease, startDelay })` ([MDes] `calc-child-stagger.mjs`).
  `staggerChildren` / `staggerDirection` still work but are `@deprecated` ([MD] l.2195 to 2217). Without a stagger
  function `delayChildren` is a plain number of seconds.
- `when: "beforeChildren" | "afterChildren"`.
- Dynamic variants: `visible: (custom, current, velocity) => ({ x: custom * 10 })` with `custom={i}`.
- `AnimatePresence custom={dir}` delivers fresh `custom` to exiting children.

## 4. Gestures and viewport

Props from [MD] l.448 to 598:
```jsx
<motion.button
  whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} whileFocus={{ outlineColor: "#09f" }}
  onHoverStart={(e, info) => {}} onHoverEnd={(e, info) => {}}
  onTap={(e, { point }) => {}} onTapStart={(e, info) => {}} onTapCancel={(e, info) => {}}
  globalTapTarget propagate={{ tap: false }}   // tap released anywhere / stop parent tap handlers (12.33)
/>
<motion.section
  initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
  viewport={{ once: true, amount: 0.3, margin: "0px 0px -10% 0px", root: scrollerRef }}
  onViewportEnter={entry => {}} onViewportLeave={entry => {}}
/>
```
- `viewport.amount`: `"some"` (default, threshold 0) | `"all"` | 0 to 1 ([FMes] `motion/features/viewport/index.mjs`).
- `while*` accept objects or variant labels. Pan: `onPan/onPanStart/onPanEnd(e, { point, delta, offset, velocity })`,
  `onPanSessionStart`; set CSS `touch-action` for touch.

## 5. Drag

```jsx
const constraints = useRef(null)
<div ref={constraints}>
  <motion.div drag="x" dragConstraints={constraints} dragElastic={0.2} dragMomentum
    dragTransition={{ bounceStiffness: 300, bounceDamping: 20, power: 0.3 }}
    dragSnapToOrigin={false} dragDirectionLock whileDrag={{ scale: 1.05 }}
    onDragStart={(e, info) => {}} onDrag={(e, { offset, velocity }) => {}} onDragEnd={(e, info) => {}} />
</div>
```
- `drag`: `true | "x" | "y"`. `dragConstraints`: `{ top, left, right, bottom }` (px, relative to origin) | ref |
  Element | `false`. `dragElastic`: `boolean | number | per-edge`, default **0.35** in code
  (`defaultElastic`, [MDes] `gestures/drag/utils/constraints.mjs`; the prop's doc comment says 0.5).
- Release = `inertia` with `timeConstant 750, bounceStiffness 200, bounceDamping 40, restDelta 1, restSpeed 10`
  merged with `dragTransition` ([MDes] `VisualElementDragControls.mjs startAnimation`). The `transition` prop does
  **not** shape the release.
- `dragSnapToOrigin: boolean | "x" | "y"` (12.36), `dragPropagation`, `dragListener={false}` +
  `dragControls={useDragControls()}` → `controls.start(e, { snapToCursor, distanceThreshold })`, `.stop()`, `.cancel()`.
- `onMeasureDragConstraints(box) => box | void`, `onDirectionLock(axis)`, `onDragTransitionEnd()`.

## 6. AnimatePresence

Props ([FM] l.18 to 92): `initial` (false = skip first-render enter), `custom`, `onExitComplete` (after exiting
children unmount, 14.3.1), `mode: "sync" | "wait" | "popLayout"` (default `"sync"`), `propagate` (run nested exits
when a parent presence removes this one), `root` (where popLayout styles go; ShadowRoot ok). `anchorX/anchorY` are
marked internal in types.
```jsx
<AnimatePresence mode="wait" initial={false} onExitComplete={() => {}}>
  {open && <motion.div key="panel" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />}
</AnimatePresence>
```
Rules (docs): keep `AnimatePresence` mounted and put the condition inside; every direct child needs a stable
unique `key` (an array index breaks exits); `"wait"` supports one child at a time; `"popLayout"` pops the exiting child to
`position: absolute`, so give the parent a non-static `position`, custom child components must forward `ref` (14.3.1
relaxes this when the root is a `motion` element). Hooks: `usePresence()` → `[isPresent, safeToRemove]`,
`useIsPresent()`, `usePresenceData()` (the `custom` value) ([FM] l.1379 to 1429).

## 7. Layout animations

Props ([MD] l.869 to 971): `layout: true | "position" | "size" | "preserve-aspect" | "x" | "y"` (axis-locked 12.36),
`layoutId`, `layoutDependency`, `layoutScroll`, `layoutRoot`, `layoutAnchor: {x,y} | false` (12.38),
`layoutCrossfade`, `onLayoutAnimationStart/Complete`. `<LayoutGroup id inherit={true | false | "id"}>`.
```jsx
<motion.div layout transition={{ layout: { type: "spring", bounce: 0.2, visualDuration: 0.35 } }}
  style={{ borderRadius: 16 }}>       {/* radius/box-shadow are scale-corrected only when set via style/animate */}
  <motion.img layout="position" />     {/* add `layout` to children to counter-scale distortion */}
</motion.div>
```
Gotchas (docs + types): layout changes come from a React re-render that changes layout through `style` or
`className` (an `animate` target never starts a layout animation); elements can't be `display: inline`; add `layoutScroll` to scrolling ancestors and
`layoutRoot` to `position: fixed` ancestors; wrap independently re-rendering siblings in `LayoutGroup`; shared
`layoutId` elements crossfade if both are mounted, otherwise the new one animates from the old box; wrap in
`AnimatePresence` to animate back; the transition of the element being animated **to** is used; borders distort
(use padding on a wrapper); SVG elements don't support `layout`; `scrollbar-gutter: stable` prevents
scrollbar-induced layout jumps. Vanilla equivalent: `animateLayout()` (14.1).

## 8. Hooks

Signatures from [FM] l.988 to 1612 unless noted.
```js
const [scope, animate] = useAnimate()      // scoped selectors; full animate() incl. sequences; stops all on unmount
const x = useMotionValue(0)                // .get() .set() .jump()
const { scrollX, scrollY, scrollXProgress, scrollYProgress } =
  useScroll({ target: ref, container: ref, offset: ["start end", "end start"], axis: "y", trackContentSize })
const o  = useTransform(x, [0, 100], [1, 0], { clamp: true, ease: easeOut })   // range map
const both = useTransform(x, [0, 100], { opacity: [0, 1], scale: [0.8, 1] })   // output map (12.26)
const d  = useTransform(x, v => v * 2)                     // single transformer
const s  = useTransform([a, b], ([a, b]) => a + b)          // multiple inputs
const t  = useTransform(() => a.get() * b.get())            // auto-tracked function form
const sp = useSpring(x, { stiffness: 300, damping: 30, skipInitialAnimation: true })  // or useSpring(0)
const f  = useFollowValue(x, { type: "tween", duration: 0.3 })  // any transition (12.28)
const v  = useVelocity(x)
const time = useTime()                                      // ms since its first frame, frame-synced
useAnimationFrame((time, delta) => {})                      // ms since first frame
const shadow = useMotionTemplate`drop-shadow(${sx}px ${sy}px 12px #0004)`
useMotionValueEvent(x, "change", latest => {})   // also "animationStart" | "animationComplete" | "animationCancel"
const inView = useInView(ref, { once: true, amount: 0.5, margin: "0px", root: rootRef, initial: false })
const reduce = useReducedMotion()                // boolean | null
const pageVisible = usePageInView()
const scopeRef = useScopeMotion(ref, () => { inView("li", el => animate(el, { opacity: 1 })) }, { deps: [] }) // 14.5
const [state, cycle] = useCycle("a", "b")
```
- `useAnimate` respects `MotionConfig` `reducedMotion`/`skipAnimations` ([FMes] `animation/hooks/use-animate.mjs`).
- `useScroll` target/container are refs; values can be hardware-accelerated when piped straight to compatible styles.
- Deprecated: `useViewportScroll`, `useElementScroll` (→ `useScroll`), `useAnimation`/`useAnimationControls`
  (legacy controls), `AnimateSharedLayout` (throws; use `layoutId` + `LayoutGroup`).

## 9. `MotionConfig`, reduced motion

`<MotionConfig transition={…} reducedMotion="user" | "always" | "never" skipAnimations nonce isValidProp>`
([FM] l.215 to 260). `reducedMotion="user"` follows the OS setting (transform/layout animations become instant,
opacity/colour still animate). `skipAnimations` sets everything instantly (tests/screenshots, 12.30).
13.0 removed the optional `@emotion/is-prop-valid` auto-import: pass `isValidProp={isPropValid}` yourself.
`MotionGlobalConfig` (from `motion/react`) applies globally, including `useManualTiming` (see motion-render.md).

**One `MotionConfig` at the root.** Put it in a client provider that the root layout wraps around everything, so
every `motion` component and `useAnimate` follows the OS setting without each component asking:
```tsx
// app/providers.tsx
'use client'
import { MotionConfig } from 'motion/react'
import { useEffect, useState } from 'react'
export function Providers({ children }: { children: React.ReactNode }) {
  const [forced, setForced] = useState(false)   // ?reduced=1 forces the twins for QA stills
  useEffect(() => setForced(new URLSearchParams(location.search).has('reduced')), [])
  return <MotionConfig reducedMotion={forced ? 'always' : 'user'}>{children}</MotionConfig>
}
// app/layout.tsx (server component): <body><Providers>{children}</Providers></body>
```
- `"user"` is the floor, and it covers only Motion: transforms and layout go instant while opacity and color still
  animate. That is the right twin for a fade. Pins, loaders, custom cursors, canvases, counters, GSAP and CSS
  animations read the preference themselves and render their static twins (`always-web.md`: no pins, travel, loader
  or cursor; counters final; route changes as 100 ms crossfades).
- Read the resolved value with `useReducedMotionConfig()` ([FMes] `utils/reduced-motion/use-reduced-motion-config.mjs`:
  `"always"` → true, `"never"` → false, `"user"` → the OS setting). `useReducedMotion()` reads only the OS setting,
  so `?reduced=1` reaches the components that use the config hook. GSAP code uses `gsap.matchMedia()`.

## 10. Reorder

```jsx
const [items, setItems] = useState(list)
<Reorder.Group axis="y" values={items} onReorder={(next, moved) => setItems(next)}>
  {items.map(it => <Reorder.Item key={it.id} value={it} whileDrag={{ scale: 1.03 }}>{it.label}</Reorder.Item>)}
</Reorder.Group>
```
`Reorder.Group`: `as` (default `"ul"`), `axis: "x" | "y" | "xy"` (auto-detected when omitted; `"xy"` for wrapped
grids, 13.1), `values`, `onReorder(newOrder, moved)` fires every drag step ([FM] l.822 to 879).
`Reorder.Item`: `as` (default `"li"`), `value`, `layout: true | "position"`, plus motion props ([FM] l.881 to 906).
Auto-scrolls scrollable parents (12.25); keyboard grab-and-move reordering (14.6).

## 11. Patterns

**1. Page transition (router key).** Works where the exiting element keeps its own children. In the Next.js App
Router the exiting copy re-renders with the new route, so use §12.
```jsx
<AnimatePresence mode="wait" initial={false}>
  <motion.main key={pathname}
    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
    transition={{ duration: 0.25, ease: "easeOut" }}>
    {page}
  </motion.main>
</AnimatePresence>
```

**2. Shared-element card expand**
```jsx
<LayoutGroup>
  {cards.map(c => (
    <motion.article key={c.id} layoutId={`card-${c.id}`} onClick={() => setOpen(c)} style={{ borderRadius: 12 }}>
      <motion.h3 layoutId={`title-${c.id}`}>{c.title}</motion.h3>
    </motion.article>
  ))}
  <AnimatePresence>
    {open && (
      <motion.article key="detail" layoutId={`card-${open.id}`} className="detail" style={{ borderRadius: 24 }}
        transition={{ layout: { type: "spring", bounce: 0.15, visualDuration: 0.4 } }} onClick={() => setOpen(null)}>
        <motion.h3 layoutId={`title-${open.id}`}>{open.title}</motion.h3>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.15 } }} exit={{ opacity: 0 }}>
          {open.body}
        </motion.p>
      </motion.article>
    )}
  </AnimatePresence>
</LayoutGroup>
```

**3. Staggered list (v14 style)**
```jsx
const parent = { hidden: {}, show: { transition: { delayChildren: stagger(0.05, { startDelay: 0.1 }) } } }
const child = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { type: "spring", bounce: 0, visualDuration: 0.3 } } }
<motion.ul variants={parent} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }}>
  {rows.map(r => <motion.li key={r.id} variants={child}>{r.text}</motion.li>)}
</motion.ul>
```

**4. Scroll-linked progress bar + parallax**
```jsx
const { scrollYProgress } = useScroll()
const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 })
<motion.div style={{ scaleX, transformOrigin: "0% 50%", position: "fixed", inset: "0 0 auto 0", height: 4 }} />

const ref = useRef(null)
const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end start"] })
const y = useTransform(p, [0, 1], ["-15%", "15%"])
<section ref={ref}><motion.img style={{ y }} src={src} /></section>
```

**5. Magnetic button**
```jsx
function Magnetic({ children, strength = 0.35 }) {
  const x = useMotionValue(0), y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 250, damping: 18 }), sy = useSpring(y, { stiffness: 250, damping: 18 })
  return (
    <motion.button style={{ x: sx, y: sy }}
      onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect()
        x.set((e.clientX - r.left - r.width / 2) * strength); y.set((e.clientY - r.top - r.height / 2) * strength) }}
      onPointerLeave={() => { x.set(0); y.set(0) }}
      whileTap={{ scale: 0.96 }}>{children}</motion.button>
  )
}
```

**6. Number counter (no re-renders)**
```jsx
function Counter({ to }) {
  const count = useMotionValue(0)
  const text = useTransform(() => Math.round(count.get()).toLocaleString())
  useEffect(() => { const c = animate(count, to, { duration: 1.2, ease: "easeOut" }); return () => c.stop() }, [to])
  return <motion.span>{text}</motion.span>
}
```

**7. Imperative timeline with `useAnimate`**
```jsx
const [scope, animate] = useAnimate()
useEffect(() => {
  const tl = animate([
    ["h1", { opacity: [0, 1], y: [16, 0] }, { duration: 0.5 }],
    ["li", { opacity: [0, 1] }, { delay: stagger(0.06), at: "-0.2" }],
    ["button", { scale: [0.9, 1] }, { type: "spring", bounce: 0.4, at: "<" }],
  ])
  return () => tl.stop()
}, [])
return <div ref={scope}>…</div>
```

**8. Line-drawing SVG on view**
```jsx
<motion.svg viewBox="0 0 100 20">
  <motion.path d="M2 10 Q 50 -5 98 10" fill="none" stroke="currentColor" strokeWidth={2}
    initial={{ pathLength: 0, opacity: 0 }} whileInView={{ pathLength: 1, opacity: 1 }}
    viewport={{ once: true }} transition={{ duration: 1.2, ease: "easeInOut" }} />
</motion.svg>
```
For frame-exact video rendering of React scenes see motion-render.md.7.

## 12. Next.js App Router route transitions

The App Router swaps the page segment as soon as a navigation commits. Pattern 1 keyed by `usePathname()` runs the
enter, while the exiting copy re-renders with the new route's children, so the exit shows the wrong page. Pick one
path and name it in the director prompt's transition COMPONENT block:

| Path | Enter | Exit | Cost | Use when |
|---|---|---|---|---|
| `template.tsx` (remounts on every navigation) | yes | no | none | enter-only rises and fades |
| Frozen router + `AnimatePresence mode="wait"` | yes | yes | imports a Next internal; re-test on every Next upgrade | the outgoing page animates out |
| View Transitions (`document.startViewTransition`) | yes | yes, on snapshots | feature-detect; browsers without it navigate plainly | crossfades, wipes, shared elements across routes |
| Cover overlay (cover in, push once covered, reveal) | yes | the cover hides it | own link handling | branded transitions that hold while the route loads |

Every path meets the same budget (`always-web.md`): the outgoing page holds or fades 150 ms; a cover wipes in over
0.4 s on quart and the route is pushed once it covers; the incoming page rises 12 px over 0.5 s on the enter ease,
opaque from its first frame; 1.0 s or less in total. Scroll resets to the top on push and restores on back and
forward. Focus moves to the new `<h1>` (`tabIndex={-1}`) and a polite live region announces the page. A second click
mid-transition redirects to the newest destination; covers never stack. Under reduced motion the route change is a
100 ms crossfade.

**Frozen router** *(unverified: Next internals, checked against no installed copy)*
```tsx
'use client'
import { useContext, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react'
import { LayoutRouterContext } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { EASE } from './tokens'

function FrozenRouter({ children }: { children: React.ReactNode }) {
  const context = useContext(LayoutRouterContext)
  const frozen = useRef(context).current          // the segment this page mounted with
  return <LayoutRouterContext.Provider value={frozen}>{children}</LayoutRouterContext.Provider>
}

export function RouteTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const reduce = useReducedMotionConfig()
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={pathname}
        initial={{ y: 12 }} animate={{ y: 0, transition: { duration: 0.5, ease: EASE.enter } }}
        exit={{ opacity: 0, transition: { duration: reduce ? 0.1 : 0.15, ease: EASE.exit } }}>
        <FrozenRouter>{children}</FrozenRouter>
      </motion.div>
    </AnimatePresence>
  )
}
// app/layout.tsx: <Providers><RouteTransition>{children}</RouteTransition></Providers>
```
- `mode="wait"` keeps the old page mounted, frozen on its own segment, until its exit ends; then the new one mounts.
- The import path is internal to Next: pin `next` and re-shoot the transition stills after every upgrade.
- With the root `MotionConfig` (§9) the rise goes instant under reduced motion and the exit stays a 0.1 s fade.

**View Transitions.** Run the navigation inside `startViewTransition` and resolve when the new path renders, capped
at the 1.0 s budget so a slow route never freezes the page:
```tsx
'use client'
export function useTransitionRouter() {
  const router = useRouter(), pathname = usePathname()
  const done = useRef<(() => void) | null>(null)
  useEffect(() => { done.current?.(); done.current = null }, [pathname])   // the new route rendered
  return (href: string) => {
    if (!document.startViewTransition) return router.push(href)
    document.startViewTransition(() => new Promise<void>((resolve) => {
      done.current = resolve
      setTimeout(resolve, 1000)
      router.push(href)
    }))
  }
}
```
```css
::view-transition-old(root) { animation: 150ms cubic-bezier(0.7, 0, 0.84, 0) both vt-out; }
::view-transition-new(root) { animation: 500ms cubic-bezier(0.22, 1, 0.36, 1) both vt-rise; }
@keyframes vt-out  { to   { opacity: 0 } }
@keyframes vt-rise { from { transform: translateY(12px) } }
@keyframes vt-in   { from { opacity: 0 } }
@media (prefers-reduced-motion: reduce) {
  ::view-transition-old(root) { animation: 100ms linear both vt-out; }
  ::view-transition-new(root) { animation: 100ms linear both vt-in; }
}
```
- A `view-transition-name` on a shared element (unique on each page) flies it between routes: a card title into the
  detail page's header.
- React's `<ViewTransition>` with Motion's `AnimateView` (`motion/react-animate-view`, which needs React and React
  DOM 19.3 or later per `animate-view.d.ts`) is the declarative form; in Next it also needs the framework's view
  transition flag *(unverified)*.

**Cover overlay.** The outgoing page needs no freezing because the cover hides it before `router.push`. The cover
carries the destination's identity (a letter, a mark), stays alive while the route loads (a 1.0 to 1.02 push over
1.2 s, a hairline that fills as fetches finish), reveals when the new path renders, and falls back to a full page
load at 8 s. Link clicks are intercepted in the capture phase; back and forward run the reveal from full cover. The
recipe and its code shape: `web-effects.md`.
