# Directing motion

Sources: the Opus 5.5 Motion Lab article (`$LIB/reference/opus-5-motion-lab.md`), a read of ~240 of the strongest of 703 published Opus 5.5 motion prompts (`$LIB/reference/research/`), and the alikhver.com build of 2026-10 (`$LIB/reference/research/2026-11-01-director/`). Exemplars: `$LIB/prompts/exemplars/README.md`.

## Contents
1. Why numbers
2. Brief formats (director prompt, lab brief, XML director, compact)
3. Concept: goal, objects, one line, one rule
4. Continuity: how strong pieces avoid cuts
5. Hierarchy and pacing
6. Camera
7. Cursors, text, counters, captions, labels
8. Look: palette, type, texture, glow, layout
9. The ban list
10. Animation principles as numbers
11. Genre recipes
12. Honesty guardrails
13. Reviewing: named stills, the director's pass, follow-ups, feelings to numbers
14. Long pieces and agent workflows
15. Where sources disagree, and the call this skill makes

---

## 1. Why numbers

A vague prompt ("cool, premium, modern") gets the model's house style: dark navy, glow rings, bloom, particles, spinning objects, an invented tagline. A directed prompt replaces each adjective with a decision:

- "premium" → materials and curves: satin at roughness 0.38 + clearcoat 0.35; ease-out-quint entrances; springs at zeta 0.8; no overshoot on text
- "cool" → a lit studio: key, fill and rim with colors and intensities; reflections from a built environment; contact shadows; no glow
- "modern" → a camera: fov 30, never parked, one push-in on ease-out-expo at a named time
- "animated" → beats and springs: 120 BPM, a 3-frame anticipation, damping ratios per part

Strong prompts are long because every line carries a number. Length without numbers is noise.

## 2. Brief formats

**A. The director prompt** (the default for anything saved to the gallery). One markdown file per piece at `$LIB/prompts/directed/<yyyy-mm-dd>-<slug>.director.md`. The format, blank template and rules live in `$LIB/prompts/director-prompt.md`. The motion-director skill writes it from Gleb's words (voice rambles included) and never builds; this skill builds from it and writes Part C back into the same file, which becomes the gallery entry's `prompt.md`.

```
> TYPE: video | web | both · GENRE (video) or MODULES (web) · STATUS · MODE: GATED | AUTONOMOUS
Part A. Decide    (Gleb edits)  A1 asked (verbatim) · A2 goal · A3 output · A4 copy (L1 locked, D1 draft)
                                A5 facts (F1, X1 excluded) and disclosure · A6 assets · A7 open questions · A8 director's calls
Part B. Direct    (tunable)     B1 concept · B2 look · B3 motion tokens · B4 timeline (SHOTS | COMPONENT blocks | CUES + FILM)
                                B5 sound · B6 versions and devices · B7 budget · B8 banned · B9 QA (named stills) · B10 start
Part C. Build log (this skill)  C1 status · C2 decisions added · C3 deviations · C4 rounds · C5 QA · C6 files · C7 resources · C8 for Gleb
Receipts · Archive
```

- **Read it in order:** header, newest Revisions line, Part A, Part B, then Part C when resuming. It replaces this skill's own brief-in-numbers step: copy B2 and B3 into the template's TOKENS and B4 into its SCENES or component specs; nothing is retyped.
- **What binds:** A2 to A6, brand values in B2, the sound mode and license in B5, B6, B7, every ban in B8 (a (default) ban until Gleb lifts it), and B9's checks plus its gate in GATED mode. B1, B3, B4, B10 and the template values in B2 are direction: tune them and report each change as a C3 row. Nobody adds copy, facts, scenes or components. A conflict with Part A goes to Gleb as a C3 row marked "Needs Gleb". The full table is section 7 of the format file.
- **Web prompts** point at `$LIB/prompts/always-web.md` for the accessibility floor, the per-device budgets and the 14 acceptance tests, and list only their overrides.
- **Follow-ups** during the build are edits in place (`HOLD C 1.2 s (v1: 1.5 s)`), a dated Revisions line with Gleb's words, and the words copied into Receipts. No separate RECEIPTS.md exists.
- **No prompt given:** for an ad, a film over 10 s, a site hero, a loader or a scroll scene, run the motion-director skill first. When Gleb says "just build it", write a compact director prompt yourself (Part A short) so the gallery entry still gets a `prompt.md` in the shared format.

**B. The lab one-screen brief** (`$LIB/prompts/brief-template.md`): GOAL / OUTPUT / TIME / LOOK / MOTION / SHOTS / SOUND / BANNED / QA, plus MODEL and CAMERA for 3D. The fallback for tiny jobs that never reach the gallery: a test, a sketch, a one-off asset.

**C. The XML director format** (twoclipping family, ~28 prompts; the most copied structure in the corpus). Use it for a prompt you hand to another agent or model:

```
<inputs>   Ask me for: <the 3-6 things only the user knows>. If I skip any, use the defaults: <defaults>. </inputs>
<direction> One paragraph: concept, canvas + colors (hex), font roles, motion feel (springs, max overshoot),
            camera rule, loop rule. Banned: <the defaults to kill>. </direction>
<structure> BPM x bars = beats = seconds. An arrow chain of states or beat-indexed paragraphs:
            "Button → loader → check → island → player → ... → back to the button." </structure>
<build>     7-10 numbered engineering rules: one file, seek(t), springs as closed-form step responses,
            values that retarget = sum of springs, subframe blur, render + encode commands, export specs. </build>
<gotchas>   3-5 failures already learned (see lab.md "Fixes"). </gotchas>
<start>     Ask me for the inputs, then show me the state list on the beat grid and N named stills
            before you write the full film. </start>
```

**D. Compact one-paragraph** (notdwd-766641, ~1,100 chars), also for other agents and short asks:

```
Make a 12s motion video in code (1920x1080, 30fps, one HTML file drawing every frame from seek(t),
rendered with Playwright + ffmpeg, original synthesized sound).
Idea: <one line>.  Story: a → b → c → d.
Rules: <5-8 rules with numbers>.  Sound: <cue per event>.
Show me 5 stills first (<named moments>), critique them like a harsh motion director, fix the 3 worst, then render.
```

Other devices that recur in strong prompts: a CENTRAL VISUAL RULE (below); LOCKED COPY ("exact words, exact order"); a deliverables list (source, MP4, contact sheet, render commands, remaining compromises); a quality bar the model must reject its own work against ("reject it if it feels like a slideshow"); stakes framed as a target reaction ("the viewer should think: wait, this is a bookkeeping app?").

## 3. Concept: goal, objects, one line, one rule

- **GOAL as audience + seconds + takeaway**, one sentence of 30 words or fewer: "In 15 s a developer scrolling X sees a deploy go green from one command and wants to try it." The seconds (or swipes, or frames) make it measurable; add a success test a named still, a count or a tool can prove.
- **2 to 4 objects drawn from the subject**, and nothing else moves: contour rings for a survey, points that become documents, a letter for a legal exhibit. Ban decoration that is not one of them. When every move is the subject's own mechanism, the spectacle explains the product.
- **One-line concept**, written before anything else: "one pencil line gets promoted three times (graphite on paper, wire on a blueprint, light on black) and never leaves the screen"; "a blank résumé fills itself in, one skill per bar".
- **A central visual rule** that governs every shot: "words have architectural roles: WAIT is a lintel, FLOOR is a platform"; "the baseline of the sentence is a trajectory"; "every mechanical action corresponds to an operation in the proof".
- **One source of truth** for things that must match: draw the graph from the same spring that moves the dot; one pattern drives the window, the light shafts and the floor projection; one timeline drives the music and the hands on the keys; the answer is read from the toggles and never computed separately. Two pages that share a sequence read the same constants.
- **A recurring connective element** specified as its own block (a persistent player, an orange dot, a cursor, a 1 px thread through a page) that carries the viewer between scenes.

## 4. Continuity: how strong pieces avoid cuts

The biggest method the article does not spell out. Crossfades and title-card swaps read as a template; object-driven transitions read as edited by a designer.

- **One element, never cut.** A single rounded rect whose width, height, radius, position and color are each a chain of springs morphs through every state; its content swaps with a short blur (≈12 px over 0.12-0.15 s). Content enters after the container starts morphing and leaves before the next morph. Text inside a morphing container gets its own clip and timing. (`ui-morph-seek` template.)
- **Every shot is made from the previous one.** The last frame of one scene is the first frame of the next.
- **Handoffs are match cuts.** A shape becomes the next shape (the check badge becomes the toast's icon); a loader's mark lands on the hero's exact pixels, so the curtain opens onto the same image. Morphs pair elements by meaning and order them by destination (height, x or time).
- **The accent carries transitions.** Never fade black into the accent color; move an accent element between states, or flood the frame with a hard-edged accent shape (switch a flooding circle to a full-frame rect once it covers, or it shows edges when it moves).
- **Transitions carry identity and track real readiness.** A route cover carries the destination's mark or letter; while the next page loads the cover stays alive (a 1.0 to 1.02 push over 1.2 s, a hairline that fills as real fetches finish) and a spinner never appears; a warm route takes 1.0 s or less. A page crossfade through flat gray reads as a gutter.
- **Velocity matching:** at a cut, the outgoing and incoming motion share axis and speed, so the film reads as one camera move. Keep a *seam ledger*: for every cut, its axis and direction, so re-skinning never breaks continuity.
- **Lead by a beat:** the background or camera starts moving a beat before the cut; its move is larger than the foreground's.
- **Carried objects** land on exactly the same pixels on both sides of a cut.
- **Loops close by occlusion:** reset hidden elements while something fully covers them; match cursor position *and velocity* at the wrap; whole cycles for everything periodic.
- **Two edges, two springs:** a tab indicator or toggle knob whose leading edge rides a faster spring than its trailing edge stretches like a liquid.
- **Drag → release:** while held, the value follows the cursor; on release, a closed-form spring starts from the release position and velocity. Past a limit, rubber-band.
- **No dead space** between set pieces on a page: one continuous thread (a line that draws with scroll and branches into each section label) carries the eye.

## 5. Hierarchy and pacing

- **One hero per shot** (one per viewport on a page). Everything else waits, dims to ~40%, or holds. Secondary moves travel 50-70% as far and start 100-200 ms after the hero. Sibling items stagger 50-125 ms (letters 1 frame or ~30 ms, words 60-120 ms, list items 40-80 ms). Start the next element when the previous is 30-50% done: fully sequential looks robotic, all at once looks cheap.
- **Stagger by meaning, seeded.** The order comes from the content: distance from a source (`delay = T · (d / dmax)^0.8`), grid order, innermost ring first. Random order only from a seeded generator (`mulberry32`), so every render and every reload match.
- **One pop per beat:** 1.0 → 1.04 → 1.0 on ease-out-back for a mark, 1.0 → 1.3 → 1.0 for a small node. Two pops on one beat cancel each other.
- **Hold, then move.** Readers get their hold before ornament starts (a 0.6 s hold before a camera descends); the densest form gets the longest hold.
- **Ambient motion** stays under 5% of the hero's travel, on slow sines (8 to 14 s).
  - *Video:* ambient never stops; a held frame keeps breathing.
  - *Web:* ambient that starts by itself stops within 5 s, or the page ships a visible pause control (WCAG 2.2.2); with a pause control it may run until 12 s after the last input. Canvases render on demand and draw 0 frames off screen or in a hidden tab (`always-web.md`).
- **Every alive-hold states its cost and its off-switch:** "sweep: 8 s cycle, 4.8 s travel, 3.2 s dark, capped at 0.8 of the hero line's luminance, 30 fps; off on scroll, off screen and under reduced motion". The cost line keeps a page from burning battery; the off-switch keeps it inside 2.2.2.
- **Events on the beat, continuous motion off it.** Cuts on beats, layout changes on bars (every 4 beats). Something lands on every beat for the first ~16 beats, then every other beat is fine. Rotations, drifts and pushes are never quantized (a pattern that rotates one notch per beat stutters).
- **Anticipate the beat:** moves start ~0.05 s before their beat so they *land* on it.
- **Holds:** text ≥ 0.3 s per word + 0.5 s; cap holds near 0.5-1.5 s by keeping copy to ≤ 7 words; every hold carries a 1-3% push (1.03-1.07 over a scene); one deliberate 400 ms stillness is allowed as punctuation; a final hold of 1-2 s is fine and measured. Budget frozen screen: about 1 s per 30 s.
- **Density:** ~1 idea per 1-1.5 s in a fast launch film; 12-15 compositions per 30 s at 1.4-3.5 s each. Fast films still need one calmer beat before the payoff.
- **Speed:** the model's default camera and pacing run fast. When in doubt, half the speed you would default to.

## 6. Camera

- Camera gets the softest curves (ease-in-out-quart, inOutSine); objects get snappier ones. The camera starts on the beat and **settles slower than the subject** (subject zeta 0.72 / 0.35 s settle; camera zeta 1.0 / 0.6 s).
- Pick a camera language and keep it: **locked** ("like a drafting table; objects turn, the camera never moves"), **constrained** (only punch-ins 1.0→1.08 and smash-pans on beats), or **always drifting** (a slow push on every scene). Never zoom in and out on consecutive moves.
- 3D: fov 30-50; product and architecture at 35-55° elevation; never exactly overhead (gimbal flips the view); bring velocity to zero at stops or interpolation overshoots; one rig keyed by [time, zoom, x, y], zoom interpolated in log space; never zoom into an off-centre dot (it swings sideways), open the dot instead.
- Frame by measurement at the real window size. When copy sits beside the subject, shift the lens (a projection offset) to leave it room.
- Parallax speeds: foreground 1.0, middle 0.5, background 0.2.

## 7. Cursors, text, counters, captions, labels

- **Cursor-driven UI:** a cursor causes every state change with real clicks and drags; that causality is what makes a demo read as a demo. Aim at where the target will be when it lands; keep speed under ~65 px/frame; the tip stays locked to what it drags; press dip ~15% on click; use `t mod T` at the loop wrap.
- **Text reveals:** letters or words rise through a mask line; destination text revealed through a mask cut from the outgoing word; typing as `floor(progress × length)` with a real keystroke rhythm and a caret that blinks only when idle. Per-glyph animation suits kinetic bumpers; premium product films move whole lines "as designed objects". Line swaps: out 0.24 s ease-in-expo, in 0.5 s ease-out-expo, behind line masks.
- **Typing UI labels** runs 2 characters per frame; at 1 per frame a long label dragged to 1.6 s.
- **Glyph geometry:** use real glyph paths for structural words, preserve counters; between unrelated words use occlusion or matched edges, never interpolate arbitrary path points.
- **Counters:** tabular numerals; linear on the global clock so they keep running through cutaways; rolling digits only while moving, then settle sharp; read frame time (subframe time smears the digits under motion blur).
- **Counts land whole.** Type the name, then land the number in one step: a count typed digit by digit reads as a different number on the way ("2" on the way to 27). An element stays hidden until its own entrance; an empty box or "000" before the data never shows.
- **Captions:** ≤ 7 words, one idea per shot, hand-placed line breaks, one text layer at a time, burned in (most viewers are muted), measured in the real font to fit the safe zone (`numbers.md` §8).
- **Labels follow the picture.** A label changes when the camera arrives at its subject, so tie it to the camera: `label k = stage(t - travel / 12)`. In video, captions cut on the picture.
- **Every data form ships its labels:** axes, units and tags appear before or with the data. A figure without labels reads as decoration.
- **Hover moves media, and text stays put.** Only the cover tilts (at most 7°), magnetic pulls stay small (8 px, or 30% toward the center), and the text body stays flat and still.
- **Lines draw with a leading head** (a 4 px ink dot, a pen nib, a scan plane), so the eye follows the drawing point. Progress lines run linear.
- **Corner labels and HUD:** a HUD is allowed when every element on it is live or data-bound (the current bar, the frame, a value read from data). Static corner text and decorative frames stay banned: they are a recognized "AI giveaway".

## 8. Look

- **Look by roles.** Palette as ground, ink, accent and neutral: 3-5 hex values plus "no other hues"; a paper or ink ground; ONE saturated accent per view, the only saturated thing (it marks the hero and carries transitions). Gradients are banned on UI chrome; atmospheric brand gradients behind the stage are a choice made per piece. The chosen template's TOKENS are the default palette; repo or brand tokens win.
- **Type:** name the font, weight, size and tracking per role. Common systems: Geist for UI films; three roles (display + grotesque + mono) with tracking stated (display −40 to −80, mono +20 to +160 in thousandths of an em); at most two typefaces for short pieces; tabular numerals for counters. A font without a license file in the repo is swapped to Geist.
- **Texture:** seeded grain 1.5-2.5% per frame, vignette 7-10%, halftone, pencil (lines pushed off true by slow sines, stroked twice), papery collage. Choose one and commit.
- **Glow is a budget.** Bloom only on named elements with stated numbers (threshold 0.9, intensity 0.6, luminance pass at half resolution; the data points and one hero marker), and a sweep reaches 0.8 of the hero line's luminance at most. Everything else stays matte.
- **Layout:** an empty border (nothing at rest within ~150 px of the sides, ~90 px of top and bottom at 1080p); each state fills ~50% of the frame or the camera zooms so it does; one centered hero is fine, symmetric title-card stacks are banned.
- **References as a cross-product:** "Apple launch film × premium fintech × editorial motion". Take each reference's philosophy and leave its shots.
- **Real assets:** rebuild the product's UI as components from its CSS tokens and fonts; never place raw screenshots; never redraw or approximate a logo.

## 9. The ban list

Start every B8 (or BANNED line) from `$LIB/prompts/ban-list.md`, the canonical list. Anthropic's own advice: name the exact defaults; "avoid a generic AI look" only swaps one default for another.

Every line carries a tag:
- **(hard)** covers legal, safety, disclosure, brand and truth, and nobody overrides it: invented taglines, copy, claims or numbers; more than 3 flashes per second or saturated red flashes (WCAG 2.3.1); a redrawn, recolored or distorted logo; unlicensed fonts, music or footage; client names or figures, research data, personal contact data or credentials in anything saved to the gallery (the library repo is public); every EXCLUDED fact of the piece, repeated by name in its B8.
- **(default)** covers taste. Gleb lifts one for a piece with a dated Revisions line in that piece's director prompt. A taste ban that fits one piece blocks the next: two absolute bans on a past site ("columns", "3D charts") needed overrides later, and the tag says up front which bans can move.

Baseline (default): purple or blue gradients · glow, lens flares, neon · bloom · floating particles as decoration, particle bursts · everything fading in at once, fade-and-slide-up on every element · symmetric centered title-card stacks · text that moves while being read · crossfades between unrelated scenes · bouncy/elastic easing on text and UI · camera shake (except scaled impact feedback) · spinning logos and turntables · fake dashboards, stock futuristic HUD, corner labels and frames with no live meaning · tiny code nobody can read, animator jargon on screen ("easing", "stagger") · wobbly "worm" graph lines, white flashes, random glitches, pop-in slams · beat-snapped rotations · generic AI clichés (brains, robots, neural nets, sparkles) · dark-space backgrounds by default · holds over 1.5 s without a push.

Exceptions written into the defaults:
- **Bloom** is allowed as a stated budget on named elements (threshold and intensity in B2 or PERF).
- **HUD** is allowed when every element on it is live or data-bound.
- **Particles** that form the subject are allowed.

**The list grows with reasons.** After each first render, name what the model did anyway and add a row under "Learned" with the date, the piece, the tag and what went wrong. The reason lets the next piece judge whether the ban applies to it.

## 10. Animation principles as numbers

| Principle | Write it as |
|---|---|
| Anticipation | 11-frame crouch to 1.2x0.75; lid presses 1.5° shut and holds 3 frames before the spring |
| Squash and stretch | stretch 0.85x1.28 at takeoff, squash 1.25x0.7 on landing; preserve volume (sx = 1/√sy) |
| Overlapping action | arms lag 4 frames, legs 6 |
| Follow-through | arms settle at 2.2 Hz, damping 0.22 |
| Arcs | positions travel parabolas or arcs (x linear, y ease-in), never straight diagonals for thrown things; morph flights bow on seeded quadratic arcs (toward the camera in 3D) |
| Slow in / slow out | spring back at zeta 0.55; eases on every non-mechanical move |
| Easing by role | expo for type and logos, quint for panels and cards, quart for camera, curtains and wipes, inExpo for fast exits, back for one pop (`numbers.md` §1) |
| Timing | 25 frames of air per hop; 18 frames of crouch before a big jump |
| Staging | one hero per shot (section 5) |
| Exaggeration | push key poses 10-30% further than feels right: the feed shrinks everything |
| Appeal / identity | a line that says what may never change ("keeps its 14x10 voxel proportions exactly") |

Pin labels or events to the frames they should happen on; a move that runs late then shows up as a label that lights before its move.

## 11. Genre recipes

**UI morph product loop** (most copied): 1440x1440 or 1080x1080, 60 fps, 120 BPM, 7 bars = 28 beats = 14 s. One rounded rect, a cursor causes every change, warm-gray ground, black/white + one accent, Geist. Chain: button → loader → check → island → player (play/pause morph) → scrub → slider that rubber-bands past max → toggle on the beat → knob becomes a liquid tab indicator → tabs open into a chart that draws itself with a hover tooltip → ⌘K → type to filter → enter → toast → button. Last frame = first frame, cursor velocity included.

**Product launch trailer (15-30 s):** hook by 1-2 s (cursor, prompt, glint; no five-second logo intro) → problem or thesis line → the mechanism in 3 steps where each transition demonstrates a feature → proof (counter, chart drawing, calendar filling) → CTA click → wordmark held long enough to read → fold back to frame 0. Arc "chaos → control → clarity → brand". 3-4 words of copy per beat.

**Animated ad (30 or 60 s, with cutdowns and aspects):** the production track (SCENES and CUTS as data, `LAYOUT[aspect]`, captions, VO, licensing, render by scene, sequential variants) is `ads.md`; word budgets and safe areas are `numbers.md` §5 and §8. Product visible by 3 s for performance ads; end card held 2 s or longer. A 60 s ad asks Gleb for a licensed track first, with a synthesized score as the fallback: synthesized scores hold up at 30 s and thin out over 60 s.

**Brand film (~55 s):** sells one feeling and one idea and leaves features out; one hero object is the only saturated color; the brand appears at the end and nowhere before; the music drop lands on the hero's color frame.

**Kinetic type / spoken word (~20 s loop):** locked lines in exact order; a central visual rule gives key words physical roles; reveals follow phrase cues in reading order and ignore the beat; a 400 ms stillness; loop closed by occlusion. **Bumper variant:** a few locked hits, cold open slams in from below with spring overshoot, letters scramble then snap on the beat, misregistration (2-4 px) on impact frames only, micro-breath settle (scale 1.000→1.012→1.000).

**Explainer:** one core question; the mechanism demonstrates the idea, and decoration over a narration teaches nothing ("every mechanical action corresponds to a step of the proof"); one worked example with real numbers; simulate the real process (an actual random walk, stepped from a seed); real numbers with stated uncertainty; captions burned in. Business explainer: problem → what I do → how it works in 3 steps → one proof point → name.

**Data viz:** real data; counters on the global clock; charts draw on as a hover follows the line; a scale ruler tracks one-shot zooms; current period solid, past hatched, future outlined; axes and labels arrive before the data.

**Logo sting (≤10 s):** draw the mark as a wireframe, assemble it from shards or strokes, bring in the background, type the name; settle with a micro-breath (a bounce reads cheap here). A sting has a fixed length. (`motion-sequence` template.)

**Music video / lyric:** analyse first (BPM, first beat, bar heads, section energy); cut every beat with a rotation of framings, never the same on adjacent beats; effect intensity by section (intro 40%, verse 70%, chorus 100%).

**Showreel loop (15 s):** 0-2 s a hook that catches the eye in the first 0.5 s; 2-10 s switch technique every 1.5-2 s; 10-13 s densest climax; 13-15 s the name lands. At least 6 techniques with a 0.3-0.5 s wind-up before each highlight. Pass line: any paused frame is a beautiful still.

**3D product shot:** MODEL with real dimensions and bevels; materials as numbers; key/fill/rim with color and intensity; reflections from an environment built in code; contact shadow ~0.5; camera never parked; one push-in; anticipation before the hero move. (`three-studio` template.)

**Interactive piece or game that must become a video:** give it a deterministic DEMO path (scripted input from t = 0 at fixed dt, or kinematic motion that is a pure function of t), a `?t=` jump, and design for the recording (square 1080, readable at phone size). A fixed-timestep simulation is stateful: replay it from 0 in the capture loop or make it kinematic. Game feel: impact → impulse → debris → sparks → smoke → shake scaled to impact → 50-100 ms hit stop → sound → score popup; never continuous shake.

**Website effects inside a codebase** (load intros, scroll scenes, 3D heroes, transitions, cursors, loaders): the codebase track is `web-effects.md`, and every live piece meets `$LIB/prompts/always-web.md`. A piece that ships as a site effect and a film is TYPE both: one `drawFrame`, `renderAt(t)` for frames, a live loop for the site, one cue table both import.

## 12. Honesty guardrails

- Locked copy is locked: do not soften it or add slogans. The builder changes neither L (locked) nor D (draft) lines; Gleb edits D lines.
- Use only facts and numbers from Gleb, his repo or his site, each with an ID and a source in A5. No invented results, percentages, multipliers, customer names or roadmap features presented as shipped. A retracted fact becomes EXCLUDED (X1) and a (hard) ban.
- **Counts are data-bound.** Write `{PLAN_COUNT from src/content/plans.ts}` in the prompt and read the number from that file in code. A typed count drifted from its data within days on a past site.
- **Disclosure tiers** (A5): `Named <...> · Anonymized as <phrase> · Withheld <revenue, pricing, ...> · Never shown <...>`. The tiers bind alt text, aria-labels, metadata, filenames and posters as well as visible copy; that is where leaks happened.
- **The library is public.** Client names and figures, private or research data, contact data and credentials stay in the project: the prompt points at them by path, and Receipts mark them `[client]`, `[figure]`, `[contact]`. `save-piece.mjs` refuses `--push` on a scan hit.
- If required material is missing (logo, footage, a fact), stop and say so; never fake it. Missing assets are PLACEHOLDER, which blocks publishing.
- Music must be licensed for the use (CC0, generated, or Gleb's own track); for ads the license covers paid placement on the named platforms ("royalty-free" alone does not). Log source, license, BPM and first-beat time in A6. If no legal music exists, deliver the visual master plus a cue sheet.
- Ask before any paid API spend (TTS, music generation).
- **Honest time.** A loader follows real progress (weighted: fonts, scene data, first frame) through a damped lag, never runs ahead, and caps at 1.4 s; a progress line moves only when progress happens; a sting has a fixed length.

## 13. Reviewing

**Named stills: what "the viewer should see".** Write the QA set (B9) as a table where each row states, in one sentence a still can prove or disprove, what a viewer sees at that moment:

| ID | When (f, t, u, vh or state) | Device or aspect | The viewer should see |
|---|---|---|---|
| H01 | f 0 | 16:9 | A finished composition: the product card at rest, the headline readable |
| H02 | t 1.25 s | 9:16 | The check badge halfway into the toast icon; the toast text still hidden |
| H03 | u 0.48 (third 311 px swipe) | desk1536 | Hold B: the second form settled, its caption readable, nothing moving |
| H04 | hover, card 2 | desk1920 | The cover tilted 5°; the card's text flat and unmoved |

Write "should" as a viewer would say it (what is where, what reads, what has stopped). The table converts one to one into `stills.json` (`[{"id":"H01","t":1.25,"should":"..."}]`) for `stills.mjs --named`; frames convert with `t = f / fps`, and u, vh, hover and state rows convert through the component's LAB line. The gate shows 4 to 6 of them; the rest are checked from labeled contact sheets (JPEG, ≤ 1600 px wide). Read at most 6 single stills per round.

**The director's pass.** After every render: the named stills + a contact sheet; describe each still in one sentence as a viewer would; compare it with its "should" line; list problems by impact with frame numbers (or u) and the exact code change; fix the top 3 (web: 1 or 2 per round, per `always-web.md` test 2); re-render only what changed. Always look at three moments: the start, the key change, and the settled state.

**Follow-ups that work** (one or two per round; seven at once turns a fix into a rewrite):
- Render stills at frames 0, 24, 48, 72, 96. Describe each in one sentence as a viewer would. Does that match the shot list? Fix what does not.
- Make a contact sheet of every 12th frame. Mark every frame where two things move at once, then fix the hierarchy.
- Onion-skin frames 24-47. Spacing should tighten near the keys. Adjust the easing until it does.
- Graph the hero's x and scale per frame. Show where motion is linear or stops dead, then fix it with the tokens.
- Review like a senior motion designer: 10 notes by impact, each with a frame number and the exact code change. Apply the top 5.
- It is too busy. Remove 30% of the motion and keep only the moves that guide the eye.
- The ending is abrupt. Add a 36-frame hold with a 2% push, then settle on a spring at zeta 0.8.
- The fix at frame 84 did not hold. Compare frames 83 and 85, list every difference, find the line that causes it, fix only that line.

**Gleb's notes during a build** arrive as feelings. Translate each to numbers (table below; the full feel tables are in the motion-director skill's `references/interview.md`), apply it in place in the director prompt with the old value inline, add a Revisions line with his exact words and the numbers, bump the version, and copy his words into Receipts.

**Feelings to numbers:**
| Note | Translation |
|---|---|
| make it pop | scale 1.0 → 1.08 → 1.0 over 6 frames, peak on the beat |
| more premium | ease-out-quint entrances, springs at zeta 0.8, no overshoot on text, slower camera |
| it drags | shorten each hold by one beat (12 frames at 120 BPM / 24 fps) so cuts stay on the grid |
| too busy | one hero at a time; others start 150 ms later at 60% travel |
| too fast / bumpy | half the camera speed; longer holds with a push; fewer events per beat |
| looks like AI | list the defaults it used by name, ban each, render again |
| feels like a slideshow | add a connective element; every transition must be caused by an object |
| robotic | replace linear moves with eases; add overlap (2-6 frame lags) and follow-through |
| an eternity (loader, intro) | keep every beat, run the clock about 2.4x shorter, cap at 1.4 s, skip on any input |
| looks frozen (long hold) | a cheap alive-hold with its cost and off-switch stated (section 5) |

## 14. Long pieces and agent workflows

- One prompt per piece. A whole site gets a motion-system prompt (global tokens, rank, bans, chrome) plus one prompt per set piece; a site brief that names centerpieces in passing leaves the builder to invent each one.
- Storyboard first (`STORYBOARD.md` with timed scenes), wireframe pass (boxes and outlined text, no color, one still per beat) to lock timing, then skin it without moving the layout.
- Timeline as data: a table of beat times drives everything, so retiming is one edit. Content (copy, data) lives in a data block separate from motion code.
- Build scenes as separate functions or files; re-render only the scene that changed.
- Keep a ledger of every review round (Part C, C4). Fix the biggest problem first. Keep the builder and the judge separate when you can (a fresh subagent critic sees what the builder cannot); when reviewers disagree, pick one and write down why.
- Back up before each round; roll back anything that cannot be fixed.

## 15. Where sources disagree, and the call this skill makes

| Topic | One source | Another | Call |
|---|---|---|---|
| Sound timing | Article: each hit lands 1 frame after its picture | Community: transients on the event frame; motion moves 0.05 s early | Default +1 frame (`offsetFrames: 1`); use 0 when motion already anticipates the beat. Either way, measure. |
| Sound source | Article: everything synthesized in code | Community: licensed SFX placed by measured peak | Support both; synthesize when assets are not allowed or not provided; 60 s ads ask for a licensed track first |
| Centering | Article: ban centered-everything | Community: one centered hero is standard in UI films | Ban symmetric title-card stacks; one centered hero is fine |
| Stagger | Article: secondaries 100-200 ms later | Community: siblings 50-125 ms apart | Two different parameters: hero→secondary lag and sibling stagger |
| Holds | Article: 0.3 s/word + 0.5 s | Community: capped 0.5-1.5 s with a push | Cap copy at ≤ 7 words so both hold |
| Gradients | Article: banned | Community: banned on UI chrome, allowed as atmosphere | Same as the community |
| "Never parked" | Article: camera always moves | Community: final hold 1.2-2 s still | Camera drifts in holds; one measured final hold is allowed |
| Ambient motion | This skill and past site scripts: ambient never stops while on screen | WCAG 2.2.2: self-starting motion over 5 s needs a stop within 5 s or a pause control | Video: never freezes (about 1 s of frozen screen per 30 s at most). Web: stops within 5 s or ships a pause control; the 12 s ambient window runs only with a pause control |
| Frame-time pass rule | Site briefs: p99 ≤ 17.5 ms | QA on Iris Xe: an empty rAF control loop ran an 18.0 ms median, and the fixed rule failed 214 of 302 frames the control dropped too | p99 ≤ max(17.5 ms, control p99 + 1 ms); main-thread and GPU ms judge the effect itself (`always-web.md`) |
| HUD and bloom | Ban list: stock HUD, glow and bloom | Gleb asked for "Iron Man HUD" surfaces; a shipped hero used bloom on its data points only | Both stay (default) bans; a HUD is allowed when every element is live or data-bound, bloom when it is a stated budget on named elements |
