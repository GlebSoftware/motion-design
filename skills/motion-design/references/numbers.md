# The numbers

Every number in one place. Canonical code for all of it: `$LIB/kit/motion-tokens.js` (also pasted below where short, so this works without the library). Live web budgets and acceptance tests are canonical in `$LIB/prompts/always-web.md`; section 10 summarizes them.

## Contents
1. Easing (and easing by role)
2. Springs (converting between libraries, springs as CSS `linear()`)
3. Durations and stagger
4. Beat grid
5. Holds, reading, ad word budgets and voice-over
6. Camera and 3D
7. Accessibility
8. Formats, frame rates, platforms, safe areas
9. Tokens file
10. Web budgets, scroll and swipes

---

## 1. Easing

Values from the Easings reference (Andrey Sitnik, easings.net).

| Name | cubic-bezier | Use |
|---|---|---|
| ease-out-expo | 0.16, 1, 0.3, 1 | text and logo reveals |
| ease-out-quint | 0.22, 1, 0.36, 1 | premium entrances, panels and cards |
| ease-out-cubic | 0.33, 1, 0.68, 1 | UI entrances, content swaps |
| ease-in-out-quart | 0.76, 0, 0.24, 1 | moves across the screen, camera, curtains, wipes |
| ease-in-out-cubic | 0.65, 0, 0.35, 1 | softer moves, cursors |
| ease-in-out-sine | 0.37, 0, 0.63, 1 | ambient drift, orbits |
| ease-in-expo | 0.7, 0, 0.84, 0 | fast exits |
| ease-in-cubic | 0.32, 0, 0.67, 0 | falls, exits |
| ease-out-back | 0.34, 1.56, 0.64, 1 | a playful pop with overshoot (never on text in premium work) |

**By role.** One curve per role keeps a whole site or film consistent (the token set alikhver.com shipped with):

| Role | Curve | Typical numbers |
|---|---|---|
| Type and logos arriving | ease-out-expo | 0.4 to 0.9 s; line swaps in 0.5 s behind a mask |
| Panels and cards arriving | ease-out-quint | 0.5 to 0.9 s, 60 to 80 ms apart |
| Camera, curtains, wipes, scrubbed moves | ease-in-out-quart | wipes 0.4 s; camera 1.5 to 3 s |
| Fast exits | ease-in-expo | 0.24 s for a line swap; 40 to 50 percent of the entrance |
| One pop per beat | ease-out-back | 1.0 → 1.04 → 1.0 for a mark, 1.0 → 1.3 → 1.0 for a small node; never on text |
| Rotation, progress lines, loop phase, counters on the clock | linear | |

- Enter with ease-out; exit with ease-in, 40-50% shorter (Material 3 pairs a 400 ms entrance with a 200 ms exit); move with ease-in-out.
- Linear only for rotation, progress bars, counters on the global clock and loop phase. Linear on a move is the fastest way to make a render look like a render.
- Use one ease family for every arrival and its mirror for every exit, across the whole piece.
- An iris or circular reveal eases its **area**: `r = R · sqrt(ease(t))`, with R the farthest corner (easing the radius directly jumps in the first frames).
- Motion names: `easeIn` (.42,0,1,1), `easeOut` (0,0,.58,1), `easeInOut` (.42,0,.58,1), `circIn/Out/InOut`, `backIn/Out/InOut`, `anticipate`, `linear`, or any `[x1,y1,x2,y2]` array.
- CSS `@keyframes`: per-keyframe `animation-timing-function` must be a literal `cubic-bezier(...)`. Chrome ignores `var()` there and silently uses linear (found while building `kinetic-type-css`).

## 2. Springs

One number translates between every library: the **damping ratio** zeta = damping / (2·√(stiffness·mass)).

| zeta | Feel |
|---|---|
| 1.0 | never bounces (camera, scrims, scroll and pointer followers, anything that must feel calm) |
| 0.7-0.85 | premium: a hint of overshoot (under ~2%) |
| 0.4-0.6 | playful |
| < 0.3 | cartoon |

- Position and size may bounce; opacity and color never do (Material 3).
- Natural frequency f (Hz) sets speed: 2-3 Hz for UI and objects, 0.8-1.5 Hz for camera. Settle time ≈ 4 / (zeta · 2π f).
- The camera settles slower than the subject (subject zeta 0.72 / 0.35 s settle; camera zeta 1.0 / 0.6 s).
- A working set by zeta / Hz (alikhver.com): premium 0.8 / 2, ui 0.85 / 3, card 0.7 / 2.4, playful 0.55 / 2.2, cursor 0.9 / 6, settle 0.8 / 1.2; scroll follower 1.0 / 3.5; pointer drift 1.0 / 1.2; ignition pop 0.5 / 3.
- Library defaults, as zeta: Remotion spring (mass 1, damping 10, stiffness 100) ≈ 0.5; react-spring (tension 170, friction 26) ≈ 1.0; Motion `type: "spring"` defaults (stiffness 100, damping 10, mass 1) ≈ 0.5; Motion's default for transforms with no transition (stiffness 500, damping 25) ≈ 0.56.
- Motion time-defined springs: `{ type: "spring", visualDuration: 0.4, bounce: 0.25 }`. `bounce` 0 = no overshoot (≈ zeta 1), higher = bouncier, negative (down to -1) = overdamped. **`visualDuration` only takes effect with `bounce` or `duration` beside it.**
- From zeta + f to stiffness/damping (any library): stiffness = (2π f)² · mass; damping = 2 · zeta · √(stiffness · mass).

**Closed-form spring** (no simulation, so frame 84 renders without frames 0-83):
```js
// step response 0 -> 1. zeta: damping ratio, f: natural frequency in Hz
function spring(t, zeta = 0.7, f = 2) {
  if (t <= 0) return 0;
  const w = 2 * Math.PI * f;
  if (zeta >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);           // critically damped
  const wd = w * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + (zeta * w / wd) * Math.sin(wd * t));
}
// A value that retargets many times stays a pure function of t: one step response per change
// (exact, because a spring is linear in its target).  keys = [[t0, v0], [t1, v1], ...]
function springTrack(t, keys, zeta = 0.7, f = 2) {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) v += (keys[i][1] - keys[i - 1][1]) * spring(t - keys[i][0], zeta, f);
  return v;
}
```
A critically damped alternative used in strong prompts: `1 - (1 + w t) e^(-w t)` with w between 12 and 40 rad/s; or "arrive fast, land soft": each frame covers 12-19% of the remaining distance (closed form `1 - (1 - k)^frame`).

**Springs as CSS `linear()`.** CSS, WAAPI and the compositor take a spring as a sampled `linear()` easing over its settle time to 0.1 percent, `ln(1000) / (zeta · 2π f)`. Overshoot samples above 1 are valid.
```js
function springLinear(zeta = 0.8, f = 2, steps = 40) {
  const duration = Math.log(1000) / (Math.min(zeta, 1) * 2 * Math.PI * f);   // seconds
  const pts = Array.from({ length: steps + 1 }, (_, i) => +spring((i / steps) * duration, zeta, f).toFixed(4));
  pts[steps] = 1;
  return { easing: `linear(${pts.join(', ')})`, duration };   // zeta 0.8, 2 Hz: 0.69 s
}
```

## 3. Durations and stagger

| Thing | Duration |
|---|---|
| UI feedback (press, hover) | 100-200 ms (100 ms feels instant, Nielsen Norman Group); live pages start feedback within 150 ms |
| UI moves | 200-500 ms |
| Hero reveals | 600-900 ms |
| Exits | 40-50% of the entrance |
| Content swap inside a morph | 0.12-0.15 s with ~8-12 px blur |
| Color fades under a flood | ~0.35 s |
| Morph glides in UI films | ~0.55-0.8 s |
| Camera pushes, pulls, pans | 1.5-3 s on gentle ease-in-out |
| Route transition (web) | 1.0 s or less in total: outgoing fades 150 ms, cover wipes 0.4 s quart, incoming rises 12 px over 0.5 s |
| Loader (web) | 0.6 s minimum so it reads, 1.4 s cap from first paint, 0.3 s exit on any input |

| Stagger | Gap |
|---|---|
| Letters | 1 frame (~17-42 ms) or 30 ms |
| Words | 60-120 ms |
| List items / siblings | 40-80 ms (strong prompts: 50-125 ms; 1/16 note at 120 BPM = 125 ms); at most 6 staggered children per group on a page |
| Hero → secondary | 100-200 ms, secondary at 50-70% of the hero's travel |
| Typing UI labels | 2 characters per frame |

Start the next element when the previous is 30-50% done. In frames: at 24 fps one frame ≈ 42 ms (a 400 ms move = 10 frames, a 750 ms reveal = 18); at 30 fps ≈ 33 ms; at 60 fps ≈ 16.7 ms.

## 4. Beat grid

- Frames per beat = fps × 60 / BPM. 120 BPM at 24 fps = 12 frames; at 30 fps = 15; at 60 fps = 30. 128 BPM at 30 fps = 14.0625: compute every beat as `round(n × 60 / BPM × fps)`; adding a rounded 14 drifts 2 frames off the music after 32 beats.
- 120 BPM is the community default (31 of 34 BPM mentions). 7 bars of 4 = 28 beats = 14 s; 4 bars = 8 s; 30 s = 60 beats = 15 bars; 60 s = 120 beats = 30 bars.
- Cut on the beat; change layout on the bar (every 4 beats). Changing everything on every beat wears the viewer out.
- Moves start ~0.05 s (≈ 1-3 frames) before their beat so they land on it. Continuous motion is never quantized.

## 5. Holds and reading

- On-screen text holds ≥ 0.3 s per word + 0.5 s (two words = 1.1 s, four 1.7 s, five 2.0 s, seven 2.6 s). Readable things stay ≥ 8 clean frames. A legal line ("Terms apply") gets the same hold.
- Copy ≤ 7 words per shot keeps holds at 0.5-1.5 s.
- During a hold, a slow 1-3% push (scale 1.03-1.07 across a scene) keeps the frame alive; text itself does not move while being read.
- One deliberate ≥ 400 ms stillness is allowed as punctuation. Final hold 1-2 s, measured (2 s or longer for an ad's end card). No frozen stretch over 0.5 s without a push.

**Ad word budgets.** Count the script's words against this table before frame 1; an overrun means a rushed read and captions too long to hold.

| | 6 s | 15 s | 30 s | 60 s |
|---|---|---|---|---|
| On-screen words (≤ 7 per shot) | ~10 | ~20 | ~30 to 35 | ~60 |
| Voice-over words | ~11 | ~29 | ~65 | ~137 |

- **VO rate:** about 2.4 words/s (~145 words per minute), with 1 s of silence at the head and 2 s at the tail (6 s spots: 0.5 s and 1 s). Words = (duration - head - tail) × 2.4.
- **Ad timing:** hook by 1-2 s; product visible by 3 s for performance ads; CTA on screen with the end card held 2 s or longer.
- **Mix with VO:** narrator 10-15 dB over the music; music ducked ~18 dB while speaking; loudness in section 8.
- **Captions** for speech: ≤ 7 words each, one idea, each word goes gray to white over 0.2 s on its timestamp, contrast ≥ 4.5:1 on every frame, plus an `.srt` sidecar.

## 6. Camera and 3D

- fov 30-50° (30 for products: less distortion); 18-20° for miniature/tilt-shift looks.
- Product/architecture elevation 35-55°; games 50-70° with look-ahead; never exactly overhead.
- Parallax: foreground 1.0, middle 0.5, background 0.2.
- Orbits: whole cycles per loop (e.g. azimuth = base + A·cos(2π t / duration)).
- Ambient camera on a live page: azimuth ±1-3° on a 14 s sine, elevation ±0.6-1° on 11 s; pointer parallax on fine pointers only, ≤ 0.2-0.35 units on a zeta-1 spring at ~1.2 Hz.
- Push-ins: 1.0 → 1.08 punch; 4-6% for a reveal; on ease-out-expo (~0.8 s) or a zeta-1 spring.
- Materials (three.js MeshPhysicalMaterial): satin ceramic roughness 0.38, clearcoat 0.35 (clearcoatRoughness 0.08-0.12); chrome metalness 1, roughness 0.04-0.06; matte deck roughness 0.7; rubber/silicone roughness 0.6-0.8. Contact shadow opacity ~0.5-0.55. Exposure 0.8-1.0 with neutral tone mapping.
- Lights: key 2.2-3.0 warm (FFF4E8) upper front left with soft shadows; fill 0.6 cool low right; rim 2-4 white upper back right. Push softboxes, lower the dome, so chrome shows dark and bright bands.
- Bloom, when budgeted: threshold 0.9, intensity 0.6, on named elements only, luminance pass at half resolution.
- Motion blur: 4 subframes over half a frame (180° shutter); 8 for whips; keep static text sharp.

## 7. Accessibility

- Text ≥ 4.5:1 contrast on every frame (large text ≥ 3:1), including over moving backgrounds and floods (WCAG).
- Never more than 3 flashes per second, and no saturated red flashes (WCAG 2.3.1); `lab/audit.mjs --flashes` checks it.
- Video: the story reads with the sound off; captions burned in.
- Live UI under reduced motion: every component ships a static twin (no pins, travel, loader or custom cursor; counters at their final values; route changes as 100 ms crossfades).
- Live UI ambient: self-starting motion stops within 5 s or the page ships a pause control (WCAG 2.2.2); with one, it may run until 12 s after the last input.
- Live UI targets ≥ 24x24 px; focus ring 2 px with a 2 px offset at ≥ 3:1, never covered. The full floor: `$LIB/prompts/always-web.md`.

## 8. Formats, frame rates, platforms

| Aspect | Size | Use | Keep text, logo and CTA inside |
|---|---|---|---|
| 16:9 | 1920 x 1080 | YouTube, X, decks | 150 px sides, 90 px top and bottom; copy in the left third |
| 1:1 | 1080 x 1080 (or 1440 x 1440 for crisper downscale) | X, feeds | 150 px sides, 90 px top and bottom at 1080 |
| 4:5 | 1080 x 1350 | feed ads | 90 px margins |
| 9:16 | 1080 x 1920 | Reels, TikTok, Shorts, Stories | x 90 to 950, y 250 to 1280: platform UI covers the top ~250 px, the bottom ~640 px and the right ~130 px |

Pick the canvas before the first frame: changing it later means re-directing every shot. Each aspect is recomposed from a `LAYOUT[aspect]` block (positions, scales, type sizes) with the motion in shared scene code; a crop of the 16:9 master loses copy and shrinks UI past reading. Keep important content in the 9:16-safe center even in a 16:9 master, so the vertical recompose stays cheap. Check each aspect's content box against its safe area on the named stills; the `?safe=1` named stills per aspect and `AD.extent()` through `probe.mjs` automate the check (`ads.md` section 5).

- Reading sizes: no reading text under 64 px on the short side at 1080; UI text inside a full-screen phone mock ≥ 40 px.
- fps: 60 for UI and 3D showcase loops, 30 for most launch films and ads, 24 for filmic; GIF 25 (exact 4/100 s delays).
- **X (Twitter):** video up to 1920x1080 (16:9), H.264 High, yuv420p, AAC, up to 60 fps, ≤140 s without Premium; accepts 1:3 to 3:1. GIF ≤ 15 MB, ≤ 1280x1080, ≤ 350 frames (≈14.5 s at 24 fps); 1200 px wide is a good default; one palette, loop forever.
- Loudness for web video: -14 LUFS integrated, peaks ≤ -1 dBTP (measure after the AAC encode, which can lift true peak ~1 dB).
- Durations in the corpus: 15 s (most common), 30 s, 20 s; loops 4-8 s. Ads: 6, 15, 30 and 60 s, with cutdowns as scene lists of the master.

## 9. Tokens file

`$LIB/kit/motion-tokens.js` exports: `EASE` (CSS strings + semantic `enter/move/exit/pop`), `EASE_BEZIER` (arrays for Motion/WAAPI), `ease.*` (JS functions via an exact cubic-bezier solver), `MS`, `STAGGER`, `frames(ms, fps)`, `holdSeconds(words)`, `dampingRatio`, `springParams(zeta, f)`, `spring`, `settleTime`, `springTrack`, `clamp/lerp/mapRange/smoothstep/wrap/seg/tween/staggerAt`, `beatSeconds/beatFrame/framesPerBeat`, `mulberry32` (seeded RNG), `hash` (stateless per-frame noise), `noise2`, `loopNoise(phase)` (organic drift that returns to start), `cycles(t, duration, n)`.

React projects: `$LIB/templates/motion-react/src/tokens.ts` (EASE arrays, DURATION, STAGGER, SPRING presets `touch/snappy/premium/playful` as visualDuration + bounce, `fade`).

Rule for every piece: use only these tokens or a TOKENS block at the top of the file; no inline numbers in motion code.

## 10. Web budgets, scroll and swipes

**Budgets.** `$LIB/prompts/always-web.md` holds the canonical per-device table and the 14 acceptance tests; a director prompt lists only its overrides, and when this digest and that file differ, that file is right. Devices match `perf.mjs --device`: `desk1536` (Gleb's Surface Pro 9, 1536x864 @1.25, Iris Xe, primary), `desk1920` (1920x1080 @1), `phone390` (390x844 @3).

- Frames: desktop 60 fps with p99 interval ≤ max(17.5 ms, control p99 + 1 ms), judged against an empty rAF control loop (that loop alone ran an 18.0 ms median on this machine); phones a 30 fps floor, p75 ≤ 33 ms, stepping down before any still.
- Effect cost per frame: main thread median ≤ 2 ms, p95 ≤ 4 ms; GPU ≤ 4 ms at a 1920x1080 drawing buffer. DPR cap 1.5 (phone rungs to 1.0 and 0.75).
- Weight: first-load JS ≤ 180 KB gz before the effect chunk; hero scene ≤ 400 KB with geometry; plates ≤ 90 KB WebP.
- Vitals: LCP ≤ 1.8 s with text as the LCP element; CLS 0 from the effect (≤ 0.05 page-wide); INP ≤ 200 ms; first effect frame ≤ 600 ms after FCP; no long task over 50 ms from the effect.
- Idle: 0 frames in 5 s of idle after the ambient window, 0 off screen, 0 in a hidden tab.
- Timing caps: copy readable by 0.65 s; loader ≤ 1.4 s; route transition ≤ 1.0 s; feedback ≤ 150 ms.
- Step-down ladder: after 30 frames, each window of 60 active frames reads its p75 interval; above 25 ms the next rung applies (DPR first, then counts), at a calm frame. Two rungs in a row that each buy under 8% mean an external cap (Low Power Mode, Energy Saver): revert that streak and stop.

**Scroll and swipes** (measured on Gleb's hardware):

| Gesture | Distance | Use it for |
|---|---|---|
| Trackpad swipe, Surface Pro 9 | ~311 px (`perf.mjs --scroll` replays 0.5 s swipes, 1 s apart) | scroll budgets ("content within 3 to 4 swipes"), landing checks |
| Phone flick with iOS momentum | ~750 px (velocity × 0.998 per ms) | phone landing checks |

- Swipe n rests at n × 311 px; with pin travel P, its landing is `u = n × 311 / P`. Each landing sits inside a hold, at least 60 px from a move, at both desktop sizes. A phone's first flick lands in a hold that shows for at least 0.25 s.
- Pin travel in px, clamped: `P = clamp(<min px>, <k> × 100lvh, <max px>)` (a shipped hero: `clamp(1290px, 155vh, 1340px)` desktop, `clamp(1500px, 200vh, 1700px)` phone). The densest form gets the longest hold. Size stages in lvh so the iOS URL bar never re-measures them.
- The scene reads native scroll through a critically damped follower (zeta 1, 3.5 Hz); release r runs over 0.5 lvh (1 lvh on phones).
- Scrubbed thresholds use hysteresis: hand off at 0.78, reverse below 0.70.
- Hit tests on scroll run at most every 100 ms with a trailing check.
- Lenis only when the prompt asks for it: lerp 0.2, smoothWheel on, syncTouch off, off under reduced motion.
