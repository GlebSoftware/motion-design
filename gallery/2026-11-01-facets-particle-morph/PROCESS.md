# How "Facets particle morph" was made

One sculpture of 32,768 points writes a monogram in 3D, locks it flat, re-forms on native scroll into a colonnade
and then into the surface plot of a field, and pours into the card index below the stage, where the cards fill under
the landed points. The same `drawFrame` serves the live page and a frame-exact lab clock, so it is a site hero and a
14.1 s film. Back-saved 2026-11-01 from alikhver.com, where it shipped as the Home hero on 2026-10-27.

## Start point

- **Source:** the approved prototype `qa/facets-proto/` (index.html, forms.mjs, build-data.mjs, BRIEF.md rev 1,
  2026-10-26) and the shipped engine `src/components/facets/` (raw WebGL2, 2026-10-27), directed by `MOTION_SCRIPT.md`
  "HOME FACETS" (L190 to L411). The site had four forms (MARK, LAW, SYSTEMS, MATH); SYSTEMS drew a client's map points
  and MATH drew a research paper's value surface, so both stayed in the project. Here: MARK, FORM (the colonnade,
  procedural) and FIELD (a synthetic surface built to the MATH form's recipe).
- **Engine (demo):** three.js 0.186.1 from a pinned jsDelivr importmap, used only as a host: one `THREE.Points`, one
  `RawShaderMaterial` (GLSL ES 3.00), one draw call. The shaders are engine-agnostic (the site runs them on raw WebGL2).
- **Engine (site reference, `nextjs/facets/`):** raw WebGL2, one program, five VAOs, a module worker that builds the
  forms, Next.js 15.5.28, React 19.3.1, CSS Modules. No three.js on the site path.
- **Fonts:** Geist 600 and 700 (display; the site's Michelangelus has no license file), Inter 400 to 600, JetBrains
  Mono 400 and 500, all OFL from Google Fonts.

## Files

| File | What it is |
|---|---|
| `index.html` | The standalone demo. Live by default (native scroll); lab under the render contract (`window.MOTION` 1536x864, 60 fps, 14.1 s, poster 1.6; `renderAt(t)`; `__ready`). URL keys: `?lab=1` (player preview), `?render=1`, `?t=`, `?u=`, `?r=`, `?cut=film`, `?tier=phone`, `?reduced=1` |
| `nextjs/facets/engine.ts` | The site's renderer: both clocks, render on demand, the step-down ladder, the idle spin at the lock, the hold sweep, the phone lens and lock box, the release and handoff, lab mode |
| `nextjs/facets/shaders.ts` | The vertex and fragment shaders of the site (MATH rev 2 inks: mesh and floor contours as sub-inks) |
| `nextjs/facets/forms.mjs`, `pack.mjs`, `pack.d.mts`, `facets.worker.ts` | The four-form builders, packing (ranks, bands, the shared shuffle, the phone prefix), release targets, the worker |
| `nextjs/facets/Facets.tsx`, `FacetsClient.tsx` | Server markup (poster, captions, tags, still tier) and the client boot (tier pick, data fetch, worker, idle-callback engine load) |
| `nextjs/facets/handoff.ts`, `lockbox.ts`, `glide.ts` | The contract with the card index, the phone lock box, the 1 s "See the work" glide |
| `nextjs/facets/facets.module.css` | Stage, sticky layers, tiers, the still tier, phone layout |
| `nextjs/facets/data.ts`, `progress.ts` | Sample figures and the data URL (the site generated them); load progress as `html[data-loader-progress]` (the site used a store) |

## Build steps (how the site built it, then the back-save)

1. **The mark as an anamorphic object.** The GA monogram is a hexagon of circumradius R 2.0 drawn as a cube seen down
   its body diagonal: vertices alternate z = +-0.354 R, and every point is pre-scaled by `(rLock - z) / rLock` so the
   lock camera (r 16 on +z) sees the exact flat mark while any other angle shows a 3D crystal. Strokes are 0.18 wide,
   stippled on their faces (front 34 percent at full ink, back 22 percent at 0.4, sides at 0.62).
2. **The intro writes in order.** Each stroke point stores its arrival time (G 0.10 to 0.80 s from its terminal, A 0.55
   to 1.00 s, bar 0.90 to 1.15 s on expo, the construction circle 0.05 to 0.70 s, the chord 0.30 to 0.70 s); in the
   shader it falls 0.6 units along the lock ray on a closed-form spring (zeta 0.8, 2 Hz) and fades in over 0.12 s,
   while the camera swings from (az -28, el 14, r 18.5) to the lock in 0.20 to 1.45 s.
3. **Forms are pure builders.** Each fills exactly n points with a role (0 to 15) and two channels (c1 ramp position,
   c2 brightness). The colonnade is procedural geometry stippled by a raking light: a sample survives with probability
   0.03 + 0.97 (n.L)^1.6, so tone is carried by density as in an engraving, and the arrises are drawn as lines.
   The field is a lattice (196 x 123, jitter 0.35 cell) on `fieldValue(s, t)`, toned by Lambert from finite-difference
   normals that never cross the crease, colored by sqrt(V / Vmax), plus the crease as stems, a trace, a floor frame
   with ticks and the front edge.
4. **Packing makes the morph read as a re-forming.** One seeded permutation gives particle i the same rank in every
   form; each form sorts by a primary key into 128 bands of 256, then by a secondary key inside each band (mark and
   colonnade: height then x; field: -z then x), so neighbours stay neighbours. Any prefix is a uniform sample, so a
   phone draws the first 8,192.
5. **One shader does every morph.** Two packed Int16x4 buffers per transition (xyz at 8 / 32767 units, w = role x 2048
   + c1 x 32 + c2); the vertex shader picks source and target by `uSeg`, staggers by an order axis, flies each point on
   a quadratic arc, adds curl, crossfades the role colors and swells the size mid-flight.
6. **The pour lands on real DOM.** On load and resize the page measures card A and B outlines, their covers, the rule
   and the tabs, builds targets for the drawn count (36, 50, 7, 7 percent; covers as one lattice at a pitch of 6 px or
   more), pairs them to the field's points in 128 columns, and the shader mixes each point's projected position to its
   target in screen space. Below the stage edge every fragment takes its snow ink. At r 0.78 the faces fill under the
   points and the points fade.
7. **Back-save:** the forms are built in the page (0.22 s in Node for 32,768 points x 3 forms) instead of a 3.8 MB
   data file; the scroll map was re-cut for two morphs; copy became sample copy; the film cut and the 1.5 s end card
   were added; the Next.js files were cleaned (copy as a prop, the store replaced by `progress.ts`, sample `data.ts`,
   comments scrubbed of project data).

## Key techniques and numbers

- **One frame is `drawFrame(introT, sceneScroll, domScroll, ambT, amb, handoffT)`.** Lab: `renderAt(t)` maps t to
  intro (0 to 1.6 s), u = (t - 1.6) / 8 (1.6 to 9.6 s), r = (t - 9.6) / 3 (9.6 to 12.6 s), sets `scrollTo`
  synchronously and draws. Live: the scene reads scroll through a critically damped follower (zeta 1, 3.5 Hz) and
  renders only while the intro plays, the follower settles, a handoff fades or the ambient window is open.
- **Stagger wider than flight:** d = min(0.65, 0.60 order + 0.05 seed), e = quart((m - d) / 0.35). At m 0.5 about a
  quarter of the points fly, a third have landed and a third are home: both forms stand in every in-between frame.
- **Arcs and curl:** bow min(0.6, (0.06 + 0.10 seed) L) toward the camera and its right (2 percent of points at 1.5x);
  curl 0.12 from a 3-octave sum-of-sines potential, 0 for points bound for a line, so lines land clean.
- **Scroll map (desktop):** P = min(1.15 vh, 1000 px); break 0 to 0.04, M1 0.04 to 0.17, hold FORM to 0.42, M2 to
  0.55, hold FIELD to 1; release over 0.5 vh, landed by r 0.75. At 1536 x 864 the 311 px swipes rest at u 0.31, 0.63
  and 0.94, each at least 75 px from a move. Captions swap at m 0.60 behind line masks.
- **Camera:** fov 30, a lens shift (+0.36, 0) puts the form at 68 percent of the width beside the copy column (phones
  (0, -0.36), the film cut 0); poses lock (0, 0, 16), FORM (-24 to -20, 12, 15.5 to 15.0), FIELD (28 to 34, 26, 16.2 to
  15.8); each move ends 0.02 u after its points.
- **Depth and size:** view depth clamped to 4 units (nothing crosses the near plane); point size x clamp(r / depth,
  0.6, 1.8); a soft disc in the fragment shader with premultiplied alpha and depth writes, fog toward the ground.
- **Measured on the site** (Iris Xe, headless Chrome, ANGLE D3D11, 1536 x 864 at DPR 1.25): main thread 0.1 ms a
  frame (at most 0.8), frame intervals at the scheduler's own rate, CLS 0, no frame in 5 s of idle in a hold.

## To adapt it

- **Copy:** the hero copy, captions, tags and cards are plain HTML in `index.html`; captions stay at 7 words or fewer
  if the piece will be a film. In Next.js, `<Facets copy={...} hero={<YourHeroCopy />} />`.
- **Colors:** `ROLES` (theater low, theater high, snow ink, size px per role) and `FIELD_MID`; the stage ground is the
  `.stage-bg` radial; the CSS tokens on `:root`.
- **Timing:** `LAB` (film seconds), `PIN` (travel), `WIN` (morph windows), `cameraPose` (camera windows, keep them
  ending 0.02 u after the matching `WIN`), `HAND_AT`. Recheck the swipe landings: u = 311 n / P.
- **New forms:** write a builder that fills exactly `n` points (`Buf.push(x, y, z, role, c1, c2)`), add it to `buildAll`
  with a pair of rank keys, add an attribute, and extend `uSeg` in the shader. Keep forms inside about 6 x 4 x 4 units.
- **The field's data:** replace `fieldValue(s, t)` (and `FIELD.crease`, `traceS`) with your function or a sampled grid
  (bilinear, never across a discontinuity); counts and colors follow.
- **The mark:** replace `buildMark` (strokes as vertex lists, arrival times per stroke) and the poster SVG paths.
- **The landing:** any elements can be targets; `measureRelease` takes outlines as segments and covers as rectangles.

### Next.js integration

1. Copy `nextjs/facets/` into `src/components/facets/`. `glide.ts` imports `EASE` and `easeAt` from `@/lib/motion`
   (gallery/2026-11-01-motion-tokens-kit). `facets.module.css` reads `--font-sans` and `--font-mono` and the
   `.theater` tokens.
2. The engine reads a source binary (`pack.mjs decodeSource`: ring, two point sets, a value grid and a boundary) from
   `FACETS_DATA.url`. The site built it from project data with a script that stays in the project. To run the demo's
   three forms instead, replace `buildMap` and `buildMath` in `pack.mjs buildForms` with `buildColonnade` and
   `buildField` from `index.html`, drop the source fetch, and cut `SPLIT` in engine.ts to two morphs.
3. The still tier expects plates at `/facets/plates/*.webp`; render your own from lab mode (the site's show project
   data and stay out).
4. QA stills on a production build with `?render=1` (the engine exposes the render contract in development).

## Gotchas (from the alikhver build)

- A layout first met mid-scroll stalled ANGLE D3D11 by about 50 ms: the site binds one VAO per form up front.
- Swipes measured in pixels: a pin in vh alone let 311 px swipes rest mid-morph on short screens; cap or clamp it.
- Phones get the animation (Gleb, 2026-10-27): no hardware guess (iOS caps `hardwareConcurrency`), only reduced motion,
  no WebGL2 or a lost context fall to stills; slowness steps the resolution and then the count down at calm frames.
- iOS URL-bar resizes must not re-measure or restart the sequence: size in vh (the large viewport) and skip a relayout
  that changes neither the canvas, the DPR, the stage height nor the index box.
- The poster is first paint only: a flat hairline beside a stroke drawn 28 degrees off axis read as a double edge.
- The idle spin at the lock leans its axis 14 degrees so the hexagon never grows taller than at the front; the
  construction ring fades as it turns edge-on so it never flattens into a bright slash.
- Rev 1 of the value surface read as a flat plane; rev 2 baked a tone from normals, colored by value and gave the
  step the brightest, thickest ink.
- A dashboard legend repeating a count added weight and was removed; labels on the figure itself stayed.

## Review rounds (this back-save)

See the prompt's C4 for the sheet and the frames checked.

## Render / ship

```bash
LIB="$HOME/Desktop/Vibecoding/motion-design"
node "$LIB/lab/status.mjs" --class heavy                                   # every step below is heavy (WebGL)
node "$LIB/lab/audit.mjs" index.html --gpu --copy                           # contract, determinism, copy
node "$LIB/lab/sheet.mjs" index.html --gpu --t 0.3,1,1.6,2.44,4,5.48,8,10.8,12.3
node "$LIB/lab/sheet.mjs" index.html --gpu --query cut=film --count 12      # the film cut
node "$LIB/lab/render.mjs" index.html --gpu --query cut=film                 # 14.1 s film, streamed MP4
node "$LIB/lab/render.mjs" index.html --gpu --query "cut=film&tier=phone" --size 540x960 --scale 2   # 9:16
node "$LIB/lab/perf.mjs" index.html --sweep --device desk1536 --json perf.json                      # live budget
```

## Resources

See the prompt's C7.
