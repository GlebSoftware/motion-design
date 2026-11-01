# How "Six explainer loops on one draw(t) clock" was made

Six 16:10 SVG covers, each a seamless 6 s loop of one mechanism, driven by one clock. Back-saved on 2026-11-01 from
the exhibit covers of alikhver-com (`src/components/exhibits/covers/`, commit 6a1b4f4), MOTION_SCRIPT.md section 5.

## Start point

- Source: the shipped site component folder, ported to one standalone HTML file (`index.html`) plus cleaned React
  files (`nextjs/covers/`, `nextjs/lab/LabCovers.tsx`).
- Engine: plain DOM/SVG with `renderAt(t)`. No animation library. Site stack: Next.js App Router, React 19, CSS
  modules, Tailwind v4 theme tokens (replaced here by `cover-tokens.css`).
- Fonts: JetBrains Mono 500 (overlay type) and Geist 500/600 (demo page), both OFL from Google Fonts.

## The pattern: draw(t) + one clock + freeze

| Piece | What it does | Where |
|---|---|---|
| `setup(root)` | runs once per mount: queries the cover's elements, returns `draw(t)` | each cover |
| `draw(t)` | computes every attribute from loop time t (0 to 6 s) and writes it through `attr()`; keeps no state | each cover |
| `attr / style / text` | write only when the formatted value (2 decimals) changed; never read layout | kit |
| clock | one rAF for all covers; advances visible covers only; sleeps when nothing moves | `clock.ts`, LIVE block |
| speed | the only state: eases to its target with tau 0.3 s (1.0x rest, 1.6x hover, 0.8x phone), so the phase never jumps; step capped at 0.05 s after a stall | `COVER_SPEED`, `SPEED` |
| pause | target 0: loops glide to a stop in about 1.7 s, then the clock sleeps; also 12 s after the last input | `setCoversPaused`, `SPEED.idle` |
| freeze | `freezeCovers(t)` draws every cover at t: the lab sheet, stills and the render contract | `clock.ts`, LAB block |

Render contract (`index.html`): `window.MOTION = { 1920x1080, 60 fps, 6 s, loop, poster 0 }`; `renderAt(t)` draws cover
k at `mod(t + keyT_k, 6)`, so frame 0 shows all six key frames; `?c=terrain|steps|folders|planes|ledger|nodes` renders
one cover at 1920x1200 on raw loop time (poster = its keyT). `__ready` waits for the mono font.

## Key techniques and numbers

- **Seamless by construction.** Everything is periodic in 6 s: whole cycles only (cover F: 2 s waves, two in flight);
  readouts that reset (A's count, B's step) fade across the seam; cover E draws each row three times (last, this and
  next loop) so the accepted stack carries across the seam; cover D fades everything the record lit with the record.
- **Painter's order as occlusion** (A): rings drawn outermost first, each filled with the ground color, so the peak
  reads solid. Points live in bands between rings; the sweep ring is drawn in its current band.
- **Slot copies as occlusion** (D): the record has one copy per gap between planes and shows only the current one, so
  a plane above covers it like a solid layer.
- **Springs as pure functions**: `springAt(t, zeta, Hz)` (closed form). Pop zeta 0.5 / 3 Hz (A points: 2 frames to
  1.8x, then home), recoil 0.45 / 5 Hz (E blocked row), bars 0.55 / 2.2 Hz (D Ops bars, 60 ms apart).
- **Frame-level beats at 60 fps**: B's shackle drops over 5 frames with a 2-frame squash (1.08 x 0.86); B's hash
  types 2 frames per character; C's grid fills one cell per frame.
- **Curves**: quint (0.22,1,0.36,1) arrivals, quart (0.76,0,0.24,1) moves, expo (0.16,1,0.3,1) pulses and ticks,
  inExpo (0.7,0,0.84,0) exits. Linear only for A's sweep radius (loop phase), B's clock hand and A's glow decay.
- **Draw-ons are geometry** (`quadHead`, `subPath`, `poly`, `roundCorners`): see Gotchas.
- **Lazy mount** (`useNear`): the server HTML keeps each 16:10 box and its label; the drawing mounts as it nears
  the viewport. Six covers were about 110 KB and 900 elements of server HTML on the source site.
- **SSR-stable geometry**: computed coordinates round to 2 decimals (`r2`, `fmt`), because Node and browser V8
  differ in the last bit of cos and pow and hydration would mismatch.

## Build steps (the back-save)

1. Read MOTION_SCRIPT section 5 and the 11 cover files; listed every import of site content and client data
   (`BODY_COUNT`, `SUMMIT_GEO`, client names in comments, labels and aria text, system names on cover F).
2. Ported kit, clock and the six covers to vanilla JS in one HTML file; markup from TSX became template strings with
   the same attributes and data hooks. Added the LAB block (render contract) and the LIVE block (grid, hover, pause).
3. Replaced data with seeded samples: 120 points (`POINT_COUNT`), generic captions and labels, "Sample data" in
   place of map coordinates, generic row sources and node names.
4. Inlined the player with `lab/inline-kit.mjs`; ran `audit.mjs --copy` (contract holds).
5. Review round 1 (sheets): grid f 0 to f 315; full-width f 0 and f 60; `?c=ledger` f 237; `?c=terrain` f 150.
   Found the dash draw-on bug (ticks dashed at f 237, chevrons at grid size) and fixed it with geometry; scaled the
   decorative dashes with the film stroke factor.
6. Review round 2 (live page, scratch Playwright script under the lab lock): 1440x900, 390x844, reduced motion:
   loops advance, pause freezes, reduced is static, no overflow, no console errors.
7. Cleaned the TSX the same way (generic copy, Facets handoff removed, self-contained `motion.ts`, `hooks.ts`,
   `cover-tokens.css`, same two fixes) and typechecked with the site's own TypeScript 5.9.3:
   `tsc --strict --noUncheckedIndexedAccess`, clean.

## Differences from the site source

| What | Site | Here | Why |
|---|---|---|---|
| Ring opacity (A) | indexed by DOM order, which runs outermost first | indexed by `data-k` | the site drew the outer ring at 42 percent and flared it as the sweep left the summit, the reverse of its own comment |
| Draw-ons (A trail, B tick, E tick, F trail) | `stroke-dasharray` + `stroke-dashoffset` in cover units | path data built per frame | dashes run in screen px under non-scaling-stroke |
| F packets | sharp polyline corners | the drawn 3-unit corners | trail and packet share one path |
| Pause | none | button + 12 s idle stop | WCAG 2.2.2 (always-web.md) |
| Data and copy | client names, a data-bound count, map coordinates | sample data and generic labels | the gallery is public |
| Home coupling | Facets pour handoff, primed covers | removed | site-only |

## To adapt it

- **Copy**: labels sit in each cover's `overlay()` (HTML) or SVG `<text>`; in React, in each `*Cover.tsx` overlay
  prop. Keep labels to 1 or 2 words: the overlay is 8 to 11 px on a phone card.
- **Colors**: `.theater` in `index.html` or `cover-tokens.css`. Glow (#2e86c1) carries points and rings, accent
  (#5aa3d6) only the ticks, cover F stays gray. Contrast pairs are in prompt.md B2.
- **Timing**: each cover's constants at the top of its block (B: `DEPART`, `ARRIVE`, `LOCK_DROP`; C: `OPEN_AT`,
  `CELL_AT`, `FLIP_AT`; D: `DROPS`, `EXIT`; E: `START`, `PASS`; F: `LEGS`, `PULSES`, `WAVE`). Keep every event inside
  0 to 6 s, and keep periodic parts whole cycles of 6 s, or the seam shows. Change the loop length with `LOOP_S` only
  after rescaling those tables.
- **Data**: `POINT_COUNT` (A) and the `ROWS` / `NODES` / `TABS` arrays. Bind counts to your content file; a typed
  count drifted from its data within days on the source site.
- **A new cover**: copy one block, keep the shape `{ letter, caption, keyT, label, svg(), overlay(), setup(root) }`,
  draw in the 320 x 200 viewBox, write every value through `attr()`, and pick a keyT that explains the mechanism in
  one still (it is the reduced-motion twin and the poster).
- **In a Next.js app**: copy `nextjs/covers/` to `src/components/covers/`, import `cover-tokens.css` once (or map the
  same names in your Tailwind `@theme` and drop the file), render `<Cover kind="ledger" hot={hovered} />` inside a
  card, and wire a visible pause button to `setCoversPaused`. For the 12 s idle stop, call `setCoversPaused(true)` from
  an idle timer and `false` on the next input. `LabCovers.tsx` is a no-index route view for sheets and frozen stills.

## Gotchas (from the alikhver build)

- **Dashes under non-scaling-stroke run in screen pixels.** A 12-unit dash tuned on a 320-unit cover truncates a tick
  on a 560 px card and breaks it into dashes on a 1920 px film frame. Build partial strokes as path data.
- **Querying a painter-ordered list by index** returns it in draw order: give each element its logical index
  (`data-k`) and look it up by that.
- **Typed counts drift.** A typed count on the source site fell out of step with its data within days; bind it to data.
- **"000" before data reads as broken.** The count readout here is part of its own entrance (it fades in from t 0 and
  out across the seam); do not show a zeroed readout on a static frame.
- **Ambient loops need an off switch.** Self-starting motion over 5 s needs a pause control; render nothing when no
  cover is visible or the tab is hidden.
- **Heavy server HTML hurts phones.** Keep `useNear` (or an equivalent) for grids of SVG drawings.
- **Hover moves media, never text.** Only the loop speed changes on hover; labels never move while read.

## Render and ship

```bash
LIB="$HOME/Desktop/Vibecoding/motion-design"
node "$LIB/lab/audit.mjs" index.html --copy                       # contract: determinism, seam, errors, copy
node "$LIB/lab/sheet.mjs" index.html --count 12                   # storyboard of the grid loop
node "$LIB/lab/sheet.mjs" index.html --query c=ledger --t 3.95    # one cover, one still
node "$LIB/lab/render.mjs" index.html                             # grid loop, streamed MP4 (light: 2D, 6 s)
node "$LIB/lab/render.mjs" index.html --query c=terrain           # one cover, 1920x1200
node "$LIB/lab/encode.mjs" out/index --loopcheck                  # watch the seam three times
node "$LIB/lab/render.mjs" index.html --gif --query gif=1 --fps 25 --gif-width 800
```

Note: `audit.mjs` ignores `--query` for its render-mode checks (it only reaches the `--reduced` reload), so audit the
single-cover mode by sheet or stills.

## Resources

- `status.mjs` before: disk 25.1 GB free, RAM 2.3 GB free (amber), commit headroom 2.7 GB (heavy RED: no heavy step
  ran or was needed). After: disk 24.9 GB free, RAM 2.7 GB free, commit headroom 4.2 GB, pagefile 12.3 GB allocated
  (9.3 GB before, with other agents running in parallel).
- Heaviest step: one headless Chromium for a sheet, under the lab lock; 8 browser runs before the save (3 audits,
  4 sheets, 1 live check), each light, plus save-piece's poster and contact sheet.
- Cleanup: the staging folder `out/backsave/cover-loop-explainers/` (sheets, live screenshots, scratch scripts)
  deleted after the save.
