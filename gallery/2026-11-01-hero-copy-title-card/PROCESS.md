# How "Hero copy title card" was made

A hero's copy that reads within 0.65 s of the first painted frame: the eyebrow types behind a caret, the title's
letters stand up out of their word masks, the lead prints top to bottom, two buttons pop. All of it is CSS keyframes,
so on a site it starts before hydration and the H1 stays the LCP element; seeked, the same keyframes are a frame-exact
title card for films. Back-saved 2026-11-01 from alikhver.com, where it shipped on 2026-10-26.

## Start point

- **Source:** the alikhver.com hero copy (`src/components/home/HeroCopy.tsx`, `src/components/home/hero/hero.module.css`,
  `src/components/home/hero/springCss.ts`), directed by its `MOTION_SCRIPT.md` "HOME FACETS" INTRO (L292 to L301) and
  section 2's DOM copy bullet (L444 to L450). Site stack: Next.js 15.5.28, React 19.3.1, TypeScript 5.9.3, CSS Modules,
  no animation library on this element.
- **Engine:** CSS `@keyframes` from the first paint; Web Animations only to seek them (`getAnimations()`, `pause()`,
  `currentTime`); one small rAF loop for the caret, under 1 s. The demo needs Chrome 117 or later (`text-wrap: pretty`,
  `linear()` easing, `@property`, container queries).
- **Fonts:** Geist 700 (title), Inter 400 and 500 (lead, buttons), JetBrains Mono 500 (eyebrow), all OFL from Google
  Fonts. The site's display face (Michelangelus) has no license file, so nothing here uses it.
- **Left in the project:** the loader gate, the store clock (`useStage`, `useUI`), the Facets layout and copy exit,
  Lenis and the glide, and the shipped copy (`src/content/site.ts`).

## Files

| File | What it is |
|---|---|
| `index.html` | Standalone demo under the render contract: `window.MOTION`, `renderAt(t)` (alias `__heroSeek`), `__ready`, the inline player. URL keys: `?cut=site` (default, 1920x1080, 60 fps, 1.6 s), `&size=390x844` (any WxH; the site's breakpoints are container queries), `?cut=film` (30 fps, 5.0 s), `&aspect=portrait` (1080x1920 film), `&tone=light`, `&reduced=1` |
| `src/components/hero-copy/HeroCopy.tsx` | Client component: props for copy, `tone`, `onIntroStart`, `onPrimary`; the caret; `?stageT=` freeze and `__heroSeek` (dev, `?render=1`) |
| `src/components/hero-copy/heroCopy.module.css` | The intro keyframes, tones, eyebrow, caret, word masks, print mask, buttons, hover roll, phone and short-landscape layout |
| `src/components/hero-copy/springCss.ts` | `SPRING` tokens and `springAt` (inlined from the site's `motion.ts`), `springSettle`, `springLinear` |

## Build steps (how the site built it, then the back-save)

1. Markup on the server: the eyebrow as one `<span>` per character (`aria-hidden`, beside an `sr-only` copy), the H1 as
   word masks holding one `<span>` per letter (`aria-label` on the H1), the lead as one block, two links. Each animated
   element carries `data-pre` and its stagger index as `--i`.
2. Keyframes with `animation-fill-mode: backwards` and delays from `--i`: type 0.10 s + i x 8.333 ms (0.2 s settle),
   rise 0.15 s + i x 25 ms (0.75 s), lead 0.40 s (0.6 s), buttons 0.70 s + i x 60 ms (fade 0.35 s, scale 0.687 s).
3. The buttons' scale rides `SPRING.premium` (zeta 0.8, 2 Hz) written as a CSS `linear()` with 40 samples, so the CSS
   pop and every JS spring on the site share one curve; its duration is the settle time `ln(1000) / (zeta x 2 pi x Hz)`.
4. The caret: a 1 ch accent block placed on the right edge of the last printed character, from the characters' own
   rects, gone 0.4 s after the line ends. The site ran it on the CSS clock (the H1 keyframe's `startTime`).
5. QA hooks: `?stageT=1.2` restarts and freezes every keyframe at 1.2 s; `window.__heroSeek(t)` (dev, `?render=1`) does
   the same per frame for the lab renderer.
6. Back-save: copy became props (sample strings in the demo); the loader gate, failsafe and latch, the store and the
   Facets coupling were removed; `onIntroStart` and `onPrimary` replace the store and the glide; Geist replaced the
   display face; hover moves went behind a fine pointer with focus-visible twins; the demo got a film cut on a 1.5x
   clock (one `--k` multiplies every CSS delay and duration) with a 1.00 to 1.02 push.

## Key techniques and numbers

- **Clock origin = the first painted frame.** CSS keyframes in server HTML start on the first frame the visitor sees,
  with no wait for hydration, fonts or the hero visual. The title and lead read by about 0.65 s.
- **Two characters per frame.** 8.333 ms per character at 60 fps. One per frame ran to 1.6 s on the site and read as
  everything at once. Each character prints in the accent and settles to muted over 0.2 s, so the leading edge glows.
- **Standing letters.** `translate3d(0, 112%, 0) rotateX(70deg)` to none, origin at the baseline, `perspective: 720px`
  on the word mask, blur 6 to 0 px, 0.75 s expo, 25 ms apart across both words.
- **Word masks with overshoot room.** `overflow: clip` with padding `0.08em 0.06em 0.14em` and the same negative margin:
  ascenders and descenders stay inside the clip and layout does not move. `clip` clips without creating a scroll
  container.
- **A printed paragraph.** A registered `@property --hc-reveal` (`<percentage>`, initial 125%) animates 0 to 125% and
  drives `mask-image: linear-gradient(to bottom, #000 calc(var(--hc-reveal) - 25%), transparent var(--hc-reveal))`.
  Registration is what makes it interpolate; an unregistered custom property flips at 50%.
- **Secondary travel.** The lead settles 18 px, 30 percent of the title's travel, 250 ms after it.
- **Springs in CSS.** `springLinear("premium")` samples the closed-form step response; opacity rides expo, never the
  spring (opacity and color never bounce).
- **Hover roll without a doubled name.** The twin label is `::after { content: attr(data-label) / "" }`: generated text
  with empty alt text, so screen readers read the label once. 0.4 s expo: 90 percent of the travel lands inside the
  150 ms feedback window.
- **Backwards fill only.** Once a keyframe ends, the element's own style takes over, so hover and press transforms
  never fight a held keyframe.
- **Seek hook.** Restart every `[data-pre]` animation (`animation: none`, a reflow, `animation: ''`), because a finished
  CSS animation has left `getAnimations()`; then `pause()` and `currentTime = t * 1000` on each. The caret is placed for
  the same t from the character rects, divided by the rendered scale (`rect.width / offsetWidth`) so a scaled preview
  or the film push keeps it on its letter. `audit.mjs` found 4 probe frames pixel-identical across seek orders and a reload.

### If a loader covers the hero (the site's gate, left out of the component)

The site held the copy while its loader ran and started it on the curtain:
1. `html[data-loader="run"] .root[data-intro="pending"] [data-pre]` holds pre-states (type and pop at opacity 0, rise
   at `translate3d(0, 112%, 0)`), plus `animation: failsafe 1ms linear 1.6s forwards` to show everything at 1.6 s if
   hydration never comes.
2. The lead waits at **opacity 0.01**: Chrome never counts an opacity 0 element for LCP, so with 0 nothing in the hero
   counted until the curtain (LCP 1.6 to 1.8 s on desktop, 7 s on a 4x phone). At 0.01 it paints under the opaque
   overlay and is the LCP.
3. At the curtain the component sets `data-intro="live"`, which matches the running keyframe rules and starts them on
   that frame. If the failsafe already showed the copy (check the `failsafe` animation's play state, or 1.5 s past FCP),
   it sets `data-intro="static"` and never replays: a late latch once replayed the copy under the open curtain.

## To adapt it

- **Copy:** `COPY` in `index.html`; the props of `<HeroCopy>`. The eyebrow is uppercase by CSS. Typing time is
  0.1 s + characters / 120; keep it under about 45 characters so the line is typed by 0.5 s.
- **Colors:** `.theater` and `.light` in the CSS (and the demo); `tone="inherit"` reads the host's `--ink`, `--muted`,
  `--accent`, `--primary`, `--primary-strong`, `--on-primary`. The accent appears only on printing letters, the caret,
  the primary and focus rings.
- **Timing:** the delays and durations in the Intro block of the CSS and `TYPE` in the component (they must agree). For
  a film, change `K` (every time multiplies by it), `MOTION.duration`, `S` (column scale) and `PUSH`.
- **Spring:** pick another `SPRING` name in `ROOT_VARS` (`springLinear(name)` and `springSettle(name)` together).
- **Layout:** `.wrap`, `.grid`, `.col` (columns 1 to 5 of 12); the phone `padding-top: 92px` clears a 72 px top bar.
  The 360 px button rules were measured with the site's labels: re-measure with yours.
- **Data:** none.

### Next.js integration

1. Copy `src/components/hero-copy/` into the project.
2. Load Geist, Inter and JetBrains Mono with `next/font/google` and expose them as `--font-display`, `--font-sans`,
   `--font-mono` on `<html>`; define `--ease-expo` and `--ease-enter` in `globals.css` (fallbacks are built in).
3. Render `<HeroCopy ... />` inside a server page; give its parent a height (the grid centers the column in it) and the
   ground color for the tone.
4. Hand the clock to other chrome with `onIntroStart={(s) => ...}`; wire `onPrimary` to your smooth scroll.
5. QA stills on a dev build: `?stageT=0.65`; films: `?render=1`, then `window.__heroSeek(t)`.

## Gotchas (from the alikhver build)

- Copy that starts after hydration delays the first read: CSS keyframes from first paint made the H1 the LCP element
  and the copy readable by 0.65 s (MOTION_SCRIPT L105 and L297 to L300; SPEED UPDATE, 2026-10-26).
- Opacity 0 elements never count for LCP: anything that must count waits at 0.01.
- The CSS failsafe's clock can run ahead of the first paint on a slow first frame, so paint time alone cannot tell
  whether it fired: read the failsafe animation's own state.
- A seek must restart ended animations: a finished CSS animation with backwards fill drops out of `getAnimations()`.
- The caret measures rendered letters: wait for the fonts (the demo holds `__ready` until the three faces load) and
  divide by any ancestor scale.
- Under 375 px the two buttons wrapped and pushed the copy 56 px down on 360 px Androids; tighter insets keep one row.
- Short landscape phones clipped the copy on a one-screen stage: a sizes-only block under 560 px tall.
- Live QA ran on a production build: the dev server once served truncated chunks that looked like hydration bugs.

## Review rounds (this back-save)

- Site sheet, 12 stills at t 0.05 to 1.50: two letters and the caret at 0.12 s, the line typed by 0.30 s, the title
  standing through 0.30 to 0.50 s, title and lead readable at 0.65 s, the primary at 0.75 s, settled from 1.0 s.
- Film sheet, 8 stills at t 0.1 to 4.95: the lead left "frame." alone on line 2 at f 120, so the lead uses
  `text-wrap: pretty` (the site's base rule; its Facets layout had set `wrap`). Rechecked: two balanced lines.
- Phone sheet at 390x844 (t 0.2, 0.5, 0.8, 1.5): the site's phone tier, both buttons on one row. Portrait film (t 0.6,
  1.2, 4.0): the title stacks on two lines. Light tone (t 4.0): reads.

## Render / ship

```bash
LIB="$HOME/Desktop/Vibecoding/motion-design"
node "$LIB/lab/audit.mjs" index.html --copy --overflow --reduced --flashes      # contract, determinism, copy
node "$LIB/lab/sheet.mjs" index.html --t 0.05,0.12,0.2,0.3,0.4,0.5,0.65,0.75,0.85,1.0,1.2,1.5
node "$LIB/lab/sheet.mjs" index.html --query size=390x844 --t 0.2,0.5,0.8,1.5   # phone tier
node "$LIB/lab/sheet.mjs" index.html --query cut=film --count 8
node "$LIB/lab/render.mjs" index.html --query cut=film                     # 5 s title card, streamed MP4 (light)
node "$LIB/lab/render.mjs" index.html --query "cut=film&aspect=portrait"   # 9:16
node "$LIB/lab/render.mjs" index.html                                      # the site cut, 1.6 s at 60 fps
```

`--scale 2` gives crisper type and makes the render heavy: run `node "$LIB/lab/status.mjs" --class heavy` first.

## Resources

Light jobs only (light AMBER, heavy RED: RAM 2.0 GB free, commit headroom 3.0 GB, pagefile 12.3 GB): two audits, five
small sheets and the save-piece render, one at a time under the lab lock. No servers. The staging folder was deleted
after the save.
