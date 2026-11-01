# How "Terrain climb timeline" was made

A story told as a climb up one contour mountain. Six labeled nodes stand on a peak drawn as 16 contour rings in an
oblique view with mild perspective. When the section scrolls into view the relief rises from a flat survey map
(1.4 s), the labels rise column by column, and then a path climbs from the first node at the foot to the summit as
the reader scrolls: a puck rides the tip, each node pops with a flattened ring pulse as the tip reaches it, a stake
draws up to its label, and a header counter rolls the passed-node count. The whole climb is one swipe long. The
geometry is pure (`terrainGeometry(n, hs)`, `pointAt(geo, u)`), so the same piece renders as a 10 s journey beat for
a film. Back-saved 2026-11-01 from alikhver.com, where it shipped between 2026-10-24 and 2026-10-26 as the desktop
half of Home's story section.

## Start point

- **Source:** the alikhver.com story components (`src/components/story/{TerrainTrack.tsx, terrain.ts}`, the counter
  from `StoryTimeline.tsx`, `smoothClosed` from `src/components/exhibits/covers/kit.ts`), directed by `MOTION_SCRIPT.md`
  section 6 STORY TIMELINE (L636 to L643). The site's content file (Gleb's own story) is gone: the nodes are a prop.
- **Site stack:** Next.js 15.5.28 App Router, React 19.3.1, TypeScript 5.9.3, Tailwind 4.3.3, motion 14.6.0
  (`motion/react`: label rises, dot pops, ring pulses, the counter), gsap 3.15.0 with ScrollTrigger and @gsap/react
  2.1.2 (the relief trigger and the scroll scrub). Lenis 1.3.27 ran on the site and is optional here.
- **Engine (demo):** plain DOM and SVG, every element written from t by `renderAt(t)`; no libraries. Springs, the
  scrub's lag and the CSS transitions are computed in closed form.
- **Fonts:** Geist 700 (labels) and JetBrains Mono 400 (section label, dates, counter), both OFL from Google Fonts.
  The site set its labels in a display face with no license file, so nothing here uses it.

## Files

| File | What it is |
|---|---|
| `index.html` | Standalone demo under the render contract: `window.MOTION`, `renderAt(t)`, `__ready`, the inline player, and `__terrainPose(hs, p)` for a settled pose. URL keys: `?cut=site` (default: 1920x1080, 60 fps, 7.5 s, the site's type in a 1280 px column), `?cut=film` (30 fps, 10.0 s, 1760 px column, 40 px labels, no date row, a 2 percent push toward the summit), `&theme=dark`, `&reduced=1` |
| `src/components/story/TerrainTrack.tsx` | The component: label grid, terrain SVG, relief trigger, scroll scrub, node lighting, `onReach` for a counter. Props: `nodes`, `uid`, `className`, `onReach` |
| `src/components/story/terrain.ts` | The model, pure: `terrainGeometry(n, hs)`, `pointAt(geo, u)`, `groundGrid()`, `smoothClosed`, ring styles |
| `src/components/story/StoryCounter.tsx` | "0N / 06": a digit strip that rolls one row per passed node on SPRING.ui |
| `src/components/story/story-tokens.css` | The CSS variables and Tailwind 4 theme entries the two components read (light and dark zones, the two eases, `text-label`, fonts) |
| `src/lib/motion.ts`, `src/hooks/useMedia.ts`, `src/hooks/useNear.ts` | Tokens (EASE, STAGGER, SPRING, `easeAt`, `motionSpring`, `seeded`), the reduced-motion hooks, and the near-viewport hook that mounts the rings late |

## Build steps (how the site built it, then the back-save)

1. **The model** (`terrain.ts`). A 1280 x 430 viewBox that scales with the column. Ground points project through an
   oblique camera 30 degrees above the ground: `x' = VX + (x - VX) k`, `y' = 380 - (z sin30 + h) k`,
   `k = 1 / (1 + z / 1600)`, vanishing x at 0.6 of the width. The peak sits under the last label column at depth 200;
   its height is `h = hs * 287 (1 - r / R)^1.6`, with the radius measured through a shape function (an east to west
   ridge of 8 percent at 2 theta plus 5 harmonics seeded by mulberry32 `0x57a7`, footprint 0.55 as deep as wide) and
   `R` 1.08 times the distance to the first node, so the first node stands just inside the foot.
2. **Rings.** 16 contours at equal height steps (`f = (k + 1) / 17`, radius `R (1 - f^(1/1.6))`), 96 vertices each,
   each neighbor's harmonics drifting 0.06 rad in phase so they nest, closed with Catmull-Rom (`smoothClosed`) and
   rounded to 0.1 px so the server and client markup match. Painted outermost first; every 4th ring is an index
   contour (30 percent ink, 1.25 px), the rest 10 to 18 percent; fills of `color-mix(ink 0.19 to 3 percent, bg)` make
   height read as depth. A ground grid at 5 percent ink recedes to the vanishing point.
3. **Nodes and the climb.** Node i sits under label column i (`x = i / n * 1280 + 6`) at a switchback depth
   (40, 150, 60, 170, 90, 200 px), lifted onto the surface. The climb is Catmull-Rom through the nodes' ground points,
   28 samples per segment, each sample lifted and projected, then measured: `cum` (normalized length per point) and
   `stops` (each node's length) let `pointAt(geo, u)` place the puck by binary search with no DOM reads.
4. **The relief rises** once, when the track's top reaches 85 percent of the viewport, and only when it started below
   the fold: a GSAP tween runs `hs` 0 to 1 over 1.4 s with `ease: "none"`, and each update calls
   `applyRelief(easeAt(EASE.quart, hs))`, which recomputes the geometry and writes rings, climb, nodes, stakes and puck
   as attributes, outside React. The labels and dates rise out of overflow masks at the same moment (0.7 s expo,
   90 ms per column, a label 60 ms behind its date).
5. **The climb scrubs** with ScrollTrigger from the track's center at 70 percent of the viewport to 30 percent, scrub
   0.5 s, `ease: "none"` (a progress bar): the drawn path's `strokeDashoffset` is `1 - p` on `pathLength=1`, the puck
   sits at `pointAt(geo, p)` and shows for p in 0.002 to 0.998, and a node lights when `p >= stop - 0.004`. Lighting
   flips React state for that node: Motion springs the dot 0.6 to 1 (`SPRING.playful`, zeta 0.55 at 2.2 Hz), mounts a
   ring pulse (an ellipse flattened 2:1, scale 1 to 2.2 or 3 at the summit, opacity 0.6 to 0, 1.2 s expo), and a CSS
   transition draws the accent stake up to the label (0.36 s expo after 0.08 s; retracts in 0.18 s in-expo). `onReach`
   feeds the header counter.
6. **States without the scrub.** Server HTML, no JS, reduced motion and phones all render the final frame: full
   relief, the climb drawn, every node lit. GSAP `matchMedia("(min-width: 768px) and (prefers-reduced-motion:
   no-preference)")` scopes the scrub, and its cleanup restores the final frame.
7. **Back-save.** `nodes` replaced the content import (and `grid-cols-6` became one column per node), direct gsap
   imports replaced the site's GSAP module, `smoothClosed` moved into `terrain.ts`, the counter moved out of
   `StoryTimeline.tsx`, and the demo was written as one HTML file in which every element is a function of t.

## Key techniques and numbers

- **Relief as a parameter.** Everything in the model scales with `hs`, so one function gives the flat survey map
  (`hs = 0`), any frame of the rise, and the final peak. Easing `hs` before the call keeps the rings, the nodes, the
  stakes and the climb on one curve.
- **Length-parameterized climb.** `cum` and `stops` turn scroll progress into a point and into node lighting with no
  `getPointAtLength` and no layout reads, so a scroll frame costs one dash offset, one transform and a few attributes.
- **The scrub in closed form (demo).** A steady scripted scroll `u(t)` from `A` over `D` seconds, passed through the
  scrub's lag: GSAP's scrub restarts a power3 catch-up of 0.5 s on every scroll event, which acts as a first-order lag
  with tau = 0.5 / 4 = 0.125 s. So `p = ((t - A) - tau (1 - e^(-(t - A)/tau))) / D` during the ramp and
  `1 - (1 - p_end) e^(-(t - A - D)/tau)` after it. The moment each node lights comes from a bisection on `p(t)`.
- **Springs that retarget exactly (demo).** The counter is a sum of step responses: `value(t) = sum of
  springAt(t - T_k, 0.85, 3)` over the nodes already reached. A linear spring retargeted mid-flight is exactly the
  sum of its steps, so any frame renders alone. The dot pop is `0.6 + 0.4 springAt(t - T_i, 0.55, 2.2)`.
- **CSS transitions as curves (demo).** The dot's fill and stroke use CSS `ease` (0.25, 0.1, 0.25, 1) over 0.15 s;
  the labels use Tailwind's `transition-colors` curve (0.4, 0, 0.2, 1) over 0.15 s; colors mix in sRGB as Chrome does.
- **Rings on their own layer (demo).** With the rings and the moving puck in one SVG, Chrome re-rastered the parts of
  the rings under each dirty rect, and a frame's ring edges differed by a few levels depending on seek order. The
  site cut puts the grid and rings in `#terrainBase` with `will-change: transform` and the moving parts in a second SVG
  on top; the film cut skips the hint because its push repaints everything every frame.

## To adapt it

- **Copy:** the `nodes` prop (`{ id, label, date? }[]`, first node at the foot, last on the summit) and the section
  label in your head component; in the demo, `COPY`. One word per node keeps a film under 7 words on screen; the site
  wraps longer labels inside each column (`min-h-11`, bottom-aligned).
- **Colors:** `story-tokens.css` (`--bg`, `--ink`, `--muted`, `--line`, `--accent`, light and dark zones); in the demo,
  `PALETTE`. Everything else is a percentage of ink over the ground, so a new palette needs only those five values.
- **Timing:** `RELIEF`, `SCRUB_START`, `SCRUB_END`, `SCRUB_LAG`, `DOT_R`, `STAKE_GAP` at the top of TerrainTrack.tsx; the
  rise, pop, pulse and stake numbers inline in its JSX read `EASE`, `STAGGER` and `SPRING` from motion.ts. In the demo,
  `CUTS` (entry, climb start and length, poster, push per cut) and `TL`.
- **Data and shape:** the node count follows `nodes.length`. `NODE_Z` in terrain.ts holds six depths; a longer story
  reuses the last depth for its extra nodes, so write more depths for it. `HMAX`, `PROFILE`, `ELZ`, `RIDGE` and the
  harmonics seed change the mountain; `RINGS` changes the contour count (keep every 4th as an index contour).
  StoryCounter shows nine nodes at most (one digit).
- **Film:** `?cut=film` is a 16:9 journey beat. For a 30 or 60 s ad, take the film cut's numbers into the ad's SHOTS:
  the relief as a 1.4 s reveal, the climb at a designed speed (5.6 s for six nodes), and the summit hold carried by the
  push.

### Next.js integration

1. Copy `src/` into the project (imports use the `@/` alias); import `story-tokens.css` from the global stylesheet after
   `@import "tailwindcss";` and load Geist (700) and JetBrains Mono (400) through `next/font/google` as
   `--font-geist` and `--font-jetbrains`.
2. Install `gsap@3.15.0`, `@gsap/react@2.1.2` and `motion@14.6.0`. On a Lenis site, call
   `lenis.on("scroll", ScrollTrigger.update)` where Lenis starts.
3. Mount it inside a section that clips horizontal overflow (the terrain bleeds to the viewport edges):

```tsx
"use client";
import { useState } from "react";
import TerrainTrack, { type TerrainNode } from "@/components/story/TerrainTrack";
import StoryCounter from "@/components/story/StoryCounter";
import { useReducedMotion } from "@/hooks/useMedia";

const STORY: TerrainNode[] = [
  { id: "start", label: "Start" },
  { id: "sketch", label: "Sketch", date: "Year 1" },
  { id: "workshop", label: "Workshop", date: "Year 2" },
  { id: "release", label: "Release", date: "Year 3" },
  { id: "growth", label: "Growth", date: "Year 4 to present" },
  { id: "summit", label: "Summit", date: "Next" },
];

export default function Story() {
  const [reach, setReach] = useState(0);
  const reduced = useReducedMotion();
  return (
    <section className="overflow-x-clip">
      <div className="mx-auto max-w-[1440px] px-5 py-24 md:px-20">
        <div className="flex items-end justify-between gap-6">
          <h2 className="font-mono text-label uppercase tracking-[0.12em] text-muted">Story</h2>
          <StoryCounter value={reduced ? STORY.length : reach} total={STORY.length} />
        </div>
        <TerrainTrack nodes={STORY} uid="story" onReach={setReach} className="mt-14 hidden md:block" />
      </div>
    </section>
  );
}
```

## Gotchas (from the alikhver build)

- A decorative layer that bleeds past its section (round 1: the section head's contour field, 430 px wide on a 390 px
  phone) widened the layout viewport and pushed the fixed top bar's menu off screen. The terrain's wrapper
  (`mx-[calc(50%-50vw)]`) bleeds the same way, so the section clips with `overflow-x: clip`, which makes no scroll
  container, so sticky elements still pin.
- The ring path data (about 64 KB) sat in Home's server HTML and made it heavy on phones, which never show the track
  (Gleb, 2026-10-26): `useNear` mounts the rings as the track approaches, in the relief's current pose, and the SVG keeps
  its viewBox so nothing shifts.
- `useReducedMotion` reports false on the first client render: the entrance checks `prefersReducedNow()` before it
  arms, and it arms only when the track starts below the fold, so a page that loads with the track in view never
  flashes the flat map.
- Under reduced motion the scrub never mounts, so `onReach` never fires: set the counter to its total yourself (the
  example above does; on the site the phone track did it).
- Each instance takes a fixed `uid` prop for its clip path: on the site the section rendered in a `next/dynamic` chunk,
  and a lazy component that suspends during hydration shifted every `useId` below it (aria-labelledby mismatches in the
  round-2 smoke test).
- Geometry rounds to 0.1 px (`r1`) and path numbers to 0.01 (`fmt`), so the server and the client write identical
  markup and hydration stays quiet.
- A tween that eases inside GSAP and a geometry that eases again would run two curves; the relief tween is linear and
  `applyRelief` applies `EASE.quart` once.
- On the site the scrub, the springs and the stake transitions run on the real clock. For stills and films, use the
  demo's `renderAt(t)` or `__terrainPose(hs, p)`: there is no seek hook on the live component.

## Review rounds (this back-save)

- Audit round 1 failed determinism by a hair (0.013 percent of pixels, max 9 levels): a diff heatmap put the changed
  pixels on ring edges near the climb. Splitting the SVG into a ring layer and a moving layer made t 2.783 and 4.583
  (site) and t 3.7, 6.1 and 9.9 (film) identical across seek order and reload.
- Site sheet, 12 stills at t 0 to 7.4: the flat map, the rise, the climb and the rest as directed. Counter crops: mid-roll
  at t 4.1, "06 / 06" aligned at t 7.4. The poster moved to t 4.45 (the counter settled, the puck between nodes 4 and 5).
- Film sheet: three-word sample labels wrapped at 32 px and put 17 words plus dates on screen; the sample became one word
  per node and the film dropped the date row (7 words at 40 px). Re-sheet clean; a dark still at t 4.6 read on navy.
- `lint-director.mjs prompt.md`: 0 FAIL, 1 WARN (no beat clock).

## Render / ship

```bash
LIB="$HOME/Desktop/Vibecoding/motion-design"
node "$LIB/lab/audit.mjs" index.html --copy --reduced --overflow --flashes   # contract, determinism, copy, reduced
node "$LIB/lab/sheet.mjs" index.html --t 0,0.7,1.1,1.6,2.2,2.9,3.6,4.1,4.8,5.5,5.9,7.4 --cols 3 --cell 520
node "$LIB/lab/sheet.mjs" index.html --query cut=film --t 0,1.2,3.0,4.5,6.2,9.9 --cols 3 --cell 520
node "$LIB/lab/lint-director.mjs" prompt.md                                  # frame math, words per shot, contrast
node "$LIB/lab/render.mjs" index.html --query cut=film                      # the 10 s film beat, streamed MP4 (light)
node "$LIB/lab/render.mjs" index.html --query "cut=film&theme=dark"         # the same on the dark tokens
node "$LIB/lab/render.mjs" index.html                                       # the site cut, 7.5 s at 60 fps
```

## Resources

Light jobs only (the machine was RED for heavy jobs: commit headroom 3.7 GB and a 15.3 GB pagefile; light AMBER with
15.3 GB disk and 2.0 to 2.6 GB RAM free): three audits, three determinism probes, six sheets (three of them single frames for
crops), the save-piece render, one at a time under the lab lock. No servers. The staging folder was deleted after the save.
