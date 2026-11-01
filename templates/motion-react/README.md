# motion/react templates

Drop-in React components built on Motion 14.6.0 (`motion/react`), with one tokens file. Tested in Chrome: `demo/index.html` mounts every component (bundled with `node lab/build-react.mjs --demo`); the toast stack, shared-element expand (Escape and scrim close it), in-view reveal, count-up, page transition and scroll progress were all exercised with no console errors or warnings.

| File | What it does | Motion APIs |
|---|---|---|
| `src/tokens.ts` | EASE / DURATION / STAGGER / SPRING presets (`touch`, `snappy`, `premium`, `playful`), `fade` | none |
| `src/Reveal.tsx` | List reveals once, in order, at 30% visibility | variants, `whileInView`, `delayChildren: stagger()` |
| `src/MagneticButton.tsx` | Follows the pointer ≤14 px, springs home, presses to 0.97 | `useSpring`, `whileTap`, `useReducedMotion` |
| `src/ScrollProgress.tsx` | Page progress bar | `useScroll`, `useSpring` |
| `src/CountUp.tsx` | Count-up once in view, no React re-render per frame | `useInView`, `animate(motionValue)`, `useTransform` |
| `src/ExpandCards.tsx` | Card → detail shared-element morph with scrim | `layoutId`, `AnimatePresence` |
| `src/PageTransition.tsx` | Route transitions, old page leaves first | `AnimatePresence mode="wait"` |
| `src/Toasts.tsx` | Toast stack that re-flows | `AnimatePresence`, `layout` |

## Use in a project

```bash
npm i motion
```
Copy `src/` into the project (e.g. `components/motion/`). Every component starts with `'use client'` for the Next.js App Router. Wrap the app once:

```tsx
import { MotionConfig } from 'motion/react';
<MotionConfig reducedMotion="user">{children}</MotionConfig>   // transforms go instant for reduced-motion users
```

## Rules these follow (keep them when you edit)

- Position and size may spring; opacity and color tween (`transition={{ ...SPRING.snappy, opacity: fade }}`).
- Entrances ease out; exits ease in and are ~40% shorter (`DURATION.exit` 0.24 vs `DURATION.enter` 0.6).
- `visualDuration` needs `bounce` (or `duration`) beside it, or Motion ignores it.
- `staggerChildren` is deprecated in v14: use `delayChildren: stagger(0.06)`.
- Only transform and opacity on the live path; layout changes go through `layout` / `layoutId`.
- Rendering one of these to video? React mount animations are forward-only. Use a `useAnimate` timeline with `MotionGlobalConfig.useManualTiming = true` and seek it (see the skill's `references/motion-render.md`).
