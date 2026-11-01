# Rings converge logo sting: director prompt v1

> TYPE: video  ·  GENRE (video): sting
> STATUS: saved  ·  MODE: AUTONOMOUS  ·  Updated 2026-11-01
> PROJECT: alikhver-com  ·  THIS FILE: gallery/2026-11-01-rings-converge-logo-sting/prompt.md  ·  GALLERY: gallery/2026-11-01-rings-converge-logo-sting
> Gleb edits Part A. Part B is direction: the builder may tune it and reports every change in Part C.
> Builder: the motion-design skill. It never adds copy, facts, scenes or components that this file does not name.
> Provenance: back-saved from alikhver-com `MOTION_SCRIPT.md` section 8 (Exhibit A), item 7 "Brand" (L730), and from the shipped component (built 2026-10-24, last changed 2026-10-26). Part B follows the code: the script's one line names the outline draw and the fill; the code adds the converging rings, the pop and the swatches.

## Revisions (newest first)
- v1 2026-11-01: back-saved from MOTION_SCRIPT section 8 item 7 and the code shipped 2026-10-24 to 2026-10-26; the [client] mark, sentence and palette names replaced with a sample peak, sample copy and generic names; a 4.0 s film cut with a 1.61 s hold added.

# Part A. Decide

## A1. What Gleb asked for
> "Brand: the peak mark draws itself (DrawSVG), then fills." (motion script line, text, 2026-10-24, MOTION_SCRIPT L730; no chat words from Gleb on this element)
FACETS UPDATE (Gleb, 2026-10-26, MOTION_SCRIPT L30 to L39): the [client] exhibit page keeps its own brand, mark included; his GA mark replaces it in the loader, the OG cards and the favicon.
In one line: the survey rings the site draws everywhere converge into a mark, then the mark fills and pops once: a 2.4 s sting. Full words: Receipts.

## A2. Goal
A viewer of a brand film or case study watches survey rings converge into a mark that draws, fills and pops in 2.39 s, then holds the lockup 1.61 s.
First 3 s of motion are about: the rings becoming the mark.
Success test: audit holds the contract; H03 shows every ring rounding into the outline with no dash gaps; the lockup is filled and centered from f 143 to f 239.

## A3. Output
| Key | Value |
|---|---|
| Canvas | 1920 x 1080 (16:9); `&aspect=1x1` 1080 x 1080, `&aspect=9x16` 1080 x 1920 |
| fps | 60 (the 30 ms morph stagger is 2 frames at 60 and 1 at 30) |
| Duration | 4.0 s = 240 frames (0 to 239) |
| Loop | no |
| Clock | no beat clock: one hit on the pop at 2.15 s (f 129) |
| Engine | one self-contained HTML file: GSAP 3.15.0 + DrawSVGPlugin + MorphSVGPlugin from jsDelivr (pinned), one paused timeline seeked by `renderAt(t)` |
| Template / start | the shipped alikhver.com component (this entry's `src/`) |
| Exemplars | gallery/2026-11-01-survey-loader-mark-sting (the same rings converging, in CSS and WAAPI) |
| Text safe area | no text in the film |
| Variants | `?cut=film` (default), `?cut=note` (the site layout, 2.5 s), `&theme=light`, `&aspect=1x1`, `&aspect=9x16` |
| Deliverables | none rendered: the HTML is the master; `src/` for a Next.js site |

## A4. Copy
| ID | Text (verbatim) | Status | Source | Where |
|---|---|---|---|---|
| D1 | Sample Studio drew its identity in-house: the name, the mark and six color tokens. | DRAFT | sample (back-save) | note cut and site, beside the mark |
| D2 | Paper · Ink · Deep blue · Teal · Navy · Glow | DRAFT | sample names for the site's tokens | note cut and site, swatch names |
| D3 | Sample mark | DRAFT | sample | aria-label of the mark |
| D4 | Design tokens | DRAFT | sample | aria-label of the swatch list |
Copy rules in force: MOTION_SCRIPT COPY (L120 to L123): no U+2013/U+2014, no "X, not Y", no hedges, and the rules bind aria-labels. Copy enters as props. The film carries no copy.

## A5. Facts and disclosure
| ID | Claim | Source | Status | Used in |
|---|---|---|---|---|
| X1 | the shipped sentence about the [client] identity, its palette names and its mark | the project's component | EXCLUDED | never |
Data-bound counts: none.
Disclosure: Named nothing · Anonymized as a sample peak, sample copy and generic swatch names · Withheld the [client] mark, sentence and palette names · Never shown [client] data.

## A6. Assets
| Asset | Path | License / owner | Use | Status |
|---|---|---|---|---|
| Sample mark (a plain peak) | `MARK.path` in index.html, `SAMPLE_MARK` in `src/components/brand/BrandNote.tsx` | sample geometry | the payoff | OK as the sample; swap in any closed single path in a 32 box |
| GSAP 3.15.0, DrawSVGPlugin, MorphSVGPlugin | jsDelivr (demo), npm `gsap` (site) | GSAP standard license, plugins included | the engine | OK |
| Inter 400, JetBrains Mono 500 | Google Fonts | OFL | note cut copy and hex values | OK |
The site's display face has no license file; nothing here uses it.

## A7. Open questions
| Q | Question | Blocks | Default if unanswered |
|---|---|---|---|
| Q1 | A sound hit on the pop? | nothing | none: a silent sting |

## A8. Decisions the director made
| # | Decision | Why (quote, rule or evidence) | To change it, edit |
|---|---|---|---|
| 1 | The [client] peak became a sample peak (a plain triangle in the same 32 box) | the gallery is public (rule 11) | `MARK.path`; the `mark` prop |
| 2 | Copy, swatches and labels as props with sample defaults | rule 11; copy rules bind aria-labels | `COPY`, `SWATCHES`; the props |
| 3 | Swatch names are generic; the hex values are the site's own tokens (globals.css) | the shipped names belonged to the [client] palette | `SWATCHES`; `SAMPLE_SWATCHES` |
| 4 | Film cut: the timeline untouched, then a 1.61 s hold with a 1.000 to 1.012 to 1.000 breath (4.0 s) | sting genre: lock, then hold 1.5 s or more with a micro-breath | `T.breath*` in index.html |
| 5 | 60 fps | the 30 ms morph stagger needs 2 frames per step | `window.MOTION` |
| 6 | Film strokes 2.5 px (rings) and 3.5 px (outline) at 1080p | 1 px hairlines in a 670 px mark disappear on a phone | `FILM_STROKE` |
PARKED: a sound hit on the pop; an alpha render for overlays; a wordmark lockup beside the mark (needs copy from Gleb).

# Part B. Direct

## B1. Concept
CONCEPT: the survey becomes the mark. CENTRAL RULE: every move is the survey's own mechanism: contour lines draw like a plotter, converge on the outline, and the mark fills from its base.
OBJECTS: five contour rings, the mark (outline and fill), and in the note cut six swatches. CARRIER: the rings (they become the outline).

## B2. Look
Palette (repo tokens, globals.css): ground #0B1B2E, accent #2E86C1 (only on: rings, outline, fill), paper #F7F9FB (the light ground and the note cut's page), deep #1B4F7E (the mark on light, `&theme=light`). No other hues.
Note cut (the site's light zone around a ground-colored tile): ink #16283B, muted #46607A, line #D8E0E8; the tile's line #1F3A5A.
Contrast (computed): accent #2E86C1 on ground #0B1B2E: 4.38:1 (graphic); deep #1B4F7E on paper #F7F9FB: 8.07:1 (graphic); ink #16283B on paper #F7F9FB: 14.20:1; muted #46607A on paper #F7F9FB: 6.19:1.
Type (note cut, drawn at 2x): copy Inter 400 22/32; swatch names Inter 400 14/20; hex JetBrains Mono 500 11/16. Minimum reading size in frame: 22 px (hex at 2x). The film has no type.
Shape and texture: tile radius 10 px, 1 px line; chips 32 px, radius 6 px, 1 px line; shadow none; grain none; gradients none.
Mark: one closed path in a 0 0 32 32 box; outline with round joins; the fill is a rect clipped by the path. Rings: 5, radii 5 to 15.5 u around (16, 19), vertical squash 0.8, 6 percent polar noise over 5 harmonics, seed 0x5A11, inner rings lean (0, -2.2) toward the summit; stroke opacity 0.35 (inner) to 0.15 (outer) in 0.05 steps.
Film frame: mark box 62 percent of the short side (670 px at 1080p), box point (16, 18.5) at 50 percent across and 48 percent down; strokes 2.5 px rings, 3.5 px outline. Site and note cut: 120 px mark in a 160 px tile, 1 px rings, 1.25 px outline.

## B3. Motion tokens
| Token | Value | Used for |
|---|---|---|
| draw | site.quart cubic-bezier(0.76, 0, 0.24, 1) | rings 0.9 s, outline 1.1 s, morph 0.45 s |
| fill | site.expo cubic-bezier(0.16, 1, 0.3, 1), 0.5 s | the fill rising from base to top |
| fade | site.inExpo cubic-bezier(0.7, 0, 0.84, 0), 0.3 s | rings fading as they land |
| swatch | site.quint cubic-bezier(0.22, 1, 0.36, 1), 0.5 s | swatches clipping in from the left (note cut and site) |
| pop | site.back cubic-bezier(0.34, 1.56, 0.64, 1), scale 1.00 to 1.04 to 1.00, 0.12 s each way, origin 50% 60% | the one pop |
| breath | sine.inOut, scale 1.000 to 1.012 to 1.000, 0.8 s each way | the film hold |
| stagger | ring draw 70 ms, innermost first; morph and fade 30 ms; swatches 50 ms | siblings |
Rules: one hero per beat; opacity and color never spring; the pop is the one overshoot; the fill never bounces.

## B4. Timeline
Clock: no beat clock (a sting with one hit on the pop). Frames are derived: frame = round(t x 60).
| # | Seconds | Frames | Hero move (tokens) | On screen (IDs) | Hands off by | Sound |
|---|---|---|---|---|---|---|
| S1 SURVEY | 0.00 to 1.30 | 0 to 77 | rings draw innermost first (draw, stagger); the outline draws from 0.20 s (draw, 1.1 s) | none | the rings | none |
| S2 CONVERGE | 1.30 to 1.65 | 78 to 98 | rings morph into the outline (draw 0.45 s, stagger 30 ms) and fade from 1.50 s (fade) | none | the outline | none |
| S3 FILL | 1.65 to 2.15 | 99 to 128 | the fill rises from the base to the top (fill) | none | the filled mark | none |
| S4 POP | 2.15 to 2.39 | 129 to 142 | the pop (pop) | none | the hold | hit, when scored |
| S5 HOLD | 2.39 to 4.00 | 143 to 239 | the lockup holds and breathes (breath) | none | end | none |
Hold check: no copy in the film; the lockup holds 1.61 s.
Site and note cut: the same times, plus the swatches clipping in from 0.40 to 1.15 s (swatch, 50 ms). On the site the timeline starts once, when the block's top crosses 70 percent of the viewport (ScrollTrigger `start: "top 70%"`, `once: true`); the note cut ends at 2.5 s.

## B5. Sound
None: a silent sting (Q1). When scored, one synthesized hit on the pop at 2.15 s (f 129) through `score.mjs`.

## B6. Versions, devices and fallbacks
Video: 16:9 master; 1:1 and 9:16 with `&aspect=` (the mark recenters at 62 percent of the short side); light with `&theme=light`; no cutdowns; no GIF pass needed (no grain or gradients). No alpha render (the ground is the page background).
Web (`src/`): reduced motion skips the timeline and shows the filled mark with the rings hidden; without JavaScript the markup is the finished mark with its rings; the site's a11y floor is $LIB/prompts/always-web.md.

## B7. Budget
Render (video): 240 frames ÷ (3 to 9 frames per s) = under 1.5 min, light (2D, 4 s).
Machine:
```
BUDGET (16 GB RAM shared with Iris Xe, small SSD)
Deliverables now: the HTML (film and note cuts) and the src files; no MP4
Render: streamed MP4 only; previews = sheets only; no PNG frame folders
Engine/site: standalone HTML piece (no dev server)
Heavy steps: none (2D); one lab browser at a time; never --force
Check: node "$LIB/lab/status.mjs" --class heavy before each heavy step (exit 0 green, 1 amber, 2 red)
Stop and ask if: before a heavy step disk < 12 GB, RAM < 2 GB free, commit headroom < 5 GB or pagefile > 14 GB;
                 at any time disk < 8 GB or RAM < 1 GB; a step would keep > 2 GB of frames
Cleanup: the staging folder and its review sheets; keep the gallery entry
```

## B8. Banned
Everything in $LIB/prompts/ban-list.md, plus:
- (hard) [client] marks, copy, palette names or data in the code, the prompt or the stills (X1)
- (hard) a redrawn logo: a real mark goes in as the brand's own SVG path
- (default) glow, bloom or blur on the rings
- (default) a second pop, or a bounce on the fill

## B9. QA
Gate (MODE GATED): none (AUTONOMOUS back-save of shipped work).
| ID | When (f, t, u, vh or state) | Device or aspect | The viewer should see |
|---|---|---|---|
| H01 | f 30 (t 0.50 s) | film 16:9 | the inner rings drawing, the outline just leaving its base corner |
| H02 | f 66 (t 1.10 s) | film 16:9 | five rings closed around the outline, which is closing along its base |
| H03 | f 85 (t 1.42 s) | film 16:9 | rings rounding into triangles, no dash gaps, the outline complete |
| H04 | f 102 (t 1.70 s) | film 16:9 | rings nearly gone, the fill risen about halfway |
| H05 | f 136 (t 2.27 s) | film 16:9 | the pop at its peak, scale 1.04 |
| H06 | f 192 (t 3.20 s) | film 16:9 | the lockup centered and breathing (the poster) |
| N01 | t 0.60 s | note cut | the tile's rings drawing, the first swatches clipping in |
| N02 | t 2.45 s | note cut | the finished note: filled mark, the sentence, six swatches |
Checks: `audit.mjs --copy --reduced`; one sheet per cut. Acceptance: the A2 success test.

## B10. Start
Use the motion-design skill with this file and this entry's PROCESS.md. Start from `index.html` for films and stills, `src/` for a Next.js site. Timing lives in `T`, the mark in `MARK`, the film strokes in `FILM_STROKE` (index.html); the curves in `src/lib/motion.ts`.

# Part C. Build log
Builder: motion-design, 2026-11-01 (back-save of the alikhver.com component, built 2026-10-24). Files: `index.html` (standalone demo), `src/components/brand/BrandNote.tsx`, `src/components/exhibit/contours.ts`, `src/lib/{gsap.ts, gsapDraw.ts, gsapMorph.ts, motion.ts}`, `src/hooks/useMedia.ts`. Started from: the shipped site code. Engine: GSAP 3.15.0 with DrawSVGPlugin and MorphSVGPlugin.

## C1. Status
built on the site 2026-10-24 → plugin imports and the reduced-motion check fixed 2026-10-25 → back-saved 2026-11-01 (demo with a GSAP seek shim, cleaned component, film cut) → saved gallery/2026-11-01-rings-converge-logo-sting (local; the lead pushes). No gate: AUTONOMOUS back-save of shipped work.

## C2. Decisions added (not in this file)
| # | Decision | Why | Where (file:line or token) |
|---|---|---|---|
| 1 | One paused timeline with `defaults: { lazy: false }`; `renderAt(t) = tl.time(t)`, alias `__brandSeek` | GSAP renders a timeline from its playhead alone; lazy first renders would land a tick late | index.html `build()` |
| 2 | Demo strokes in box units; `src/` keeps `vector-effect: non-scaling-stroke` | DrawSVG measures non-scaling strokes through `getScreenCTM`, which includes the preview player's CSS scale | index.html `markSvg` |
| 3 | `strokeDasharray: none` on the rings at 1.30 s | DrawSVG leaves each ring dashed "L px, 0.1 px"; a ring that grows while morphing shows the 0.1 gap (about 2 px on the film) | index.html `build()` |
| 4 | Fill box measured from the mark (`getBBox`); the markup's rect covers the whole box | any mark fills from its own base; no-JS shows the filled mark | BrandNote.tsx, index.html |
| 5 | Clip path id per instance (`useId`) | the shipped id was fixed, so two notes on a page shared one clip | BrandNote.tsx |
| 6 | `src/lib/gsap.ts` drops the site's Lenis bridge and keeps the one line as a comment | the bridge imported the site's SmoothScroll component | src/lib/gsap.ts |
| 7 | `motion.ts` and `useMedia.ts` trimmed to what the note reads | smaller reuse surface | src/lib, src/hooks |

## C3. Deviations from Part B (any Part A conflict is listed here and needs Gleb)
| Ref (section or ID) | Prompt said | Built | Why | Needs Gleb? |
|---|---|---|---|---|
| MOTION_SCRIPT L730 | the outline draws, then fills | adds the converging rings, the pop and the swatches | the code shipped that way on 2026-10-24 (the loader's convergence as the echo) | no |
| BrandNote.tsx comment | "At 40 percent in view" | ScrollTrigger `start: "top 70%"` (the code, kept) | the comment was stale; the code wins | no |
| B2 ring lean | (-0.6, -2.2) toward the [client] summit | (0, -2.2) toward the sample summit | the sample summit sits on the center line | no |
| B2 film strokes | 1 px rings, 1.25 px outline (site) | 2.5 px and 3.5 px in the film | A8 #6 | no |

## C4. Review rounds
- Round 1 (2026-11-01): a 12-frame film sheet (t 0.25 to 3.20 s) and a 4-frame detail sheet (t 1.00, 1.42, 1.56, 1.70 s). Notes: the mark covered 22 percent of the frame width and the 2 px rings read faint at sheet scale. Fixed: mark box 56 to 62 percent of the short side, strokes 2 to 2.5 px (rings) and 3 to 3.5 px (outline). Confirmed: f 85 rings round into the outline with no dash gaps; f 102 fill about half risen; lockup centered and still from f 143.
- Note cut (2026-11-01): an 8-frame sheet (t 0.30 to 2.45 s). The layout matches the site (tile, two-line sentence, 3 x 2 swatches); swatches clip in from 0.40 s; N02 holds the finished note. No notes.
- Round 2 (2026-11-01): the save-piece contact sheet (12 frames) on the enlarged film: rings legible, lockup centered. No notes.

## C5. QA results
audit (film, `--copy --reduced`): PASS renderAt exists · PASS no console errors · WARN network hosts fonts.googleapis.com and cdn.jsdelivr.net (pinned GSAP 3.15.0: allowed) · PASS deterministic over 4 probe frames across seek order and reload (3 anti-aliasing pixels at 1 level after a reload: raster noise) · PASS copy · PASS reduced renders the finished mark, `__ready` true. Note cut: checked on its sheet (audit's main checks take no `--query`). Flashes: not run (one fill, no luminance swing). Web acceptance tests: not run (a video back-save; the component shipped with the site's QA).

## C6. Deliverables
| File | Spec | Size |
|---|---|---|
| index.html | film 1920x1080, 60 fps, 4.0 s, 240 frames; note cut 2.5 s; light, 1:1 and 9:16 variants | 23 KB with the inline player |
| src/ (7 files) | Next.js 15.5 App Router, React 19.3, GSAP 3.15.0, @gsap/react 2.1.2, Tailwind 4.3 theme tokens | 15 KB |

## C7. Resources
status before: disk 15.3 GB free, RAM 2.7 GB free (light AMBER; heavy RED on commit headroom 3.8 GB and a 15.3 GB pagefile). After: disk 15.3 GB, RAM 1.5 GB free, commit headroom 1.9 GB (other agents' jobs running). Every job was light: audit, three sheets, save-piece's poster and contact sheet. No heavy step, no server, no `--force`. The staging folder `out/backsave/rings-converge-logo-sting/` (with its review sheets) was deleted after the save.

## C8. For Gleb
The mark is a sample peak: drop a real mark into `MARK.path` (or the `mark` prop) as one closed path in a 32 box, and point `summit` at its top. Q1 is open (a hit on the pop). The one obvious next note: a wordmark lockup beside the mark for an end card, which needs copy from Gleb.

# Receipts
- No chat words from Gleb on this element.
- MOTION_SCRIPT L730 (motion script, 2026-10-24): "Brand: the peak mark draws itself (DrawSVG), then fills."
- FACETS UPDATE (Gleb, 2026-10-26), as MOTION_SCRIPT L30 to L39 records it: the [client] exhibit page keeps its own brand, mark included; Gleb's GA mark replaces it in the loader, the OG cards and the favicon.

# Archive (superseded; never build from this)
