# Opus 5.5 motion-graphics and explainer prompts: what the strong ones share

Source: yihui-dev/awesome-opus5-5-videos (MIT), shallow clone. Scope: `motion` + `explainer` only.

**Corpus and how it was read**
- 485 motion/explainer entries; 346 unique non-partial prompts once exact reuses are merged. 173 of the 346 are under 200 chars.
- Read in full: all 74 README-featured Motion/Explainer prompts, about 70 of the longest non-featured ones (every unique non-partial prompt of 330+ chars), and about 20 partial posts in which creators describe workflow or results. About 160 in total.
- **"Strong set" = 65 unique, non-partial prompts of 500+ chars.** Counts below are "n/65" over that set.
- Viral and directed are different things. Most featured prompts are short "go all out" one-liners (median about 200 chars); the heavily directed prompts are newer and many have no remake yet.
- Remake rate by prompt length: under 150 chars 51%, 150-500 40%, 500-1500 51%, over 1500 70%.
- Best social signal: the twoclipping "one shape, never cut" UI prompt (twoclipping-402193) was reused or adapted about 19 times (7 verbatim copies plus annacher, thegrootdev, okapi-fukugyo, 0xnicc0, flxrnc, verbove, diamai, yankis0x, thejohnnyhuy). The moritzkremb "SaaS launch video" prompt was reused 6 times.

---

## 1. Recurring methods (ranked by use in the strong set)

**1. Exact output spec: resolution, fps, duration (27-30/65).** Pixel size, fps and an exact duration ("exactly 15 seconds", "20.00 s").
- Corpus durations: 15 s (48), 30 s (31), 20 s (16). Formats: 1920x1080, or square 1440x1440 / 1080x1080 for X.
- Why it works: it fixes the frame budget and pacing math before any creative decision. Examples: howdevelop-733090, brainextends-606193, techhalla-498547.
- Refinements: "keep important content within a 9:16-safe central area" (howdevelop); "Export all aspect ratios in parallel" (verbove-268381); "a deliberately recomposed vertical variant. Do not merely crop" (daniel-haida-636937).

**2. Ban list (22/65).** A "Banned:" line in the direction block. It works by removing Opus's defaults one by one (item frequencies in section 4). Examples: twoclipping-402193, heyiamnick-119558, techhalla-498547, notdwd-998633.
- Excerpt: "Banned: bouncy easing, particle bursts, glows, gradients on UI chrome, mismatched icon strokes, dead time, anything that looks like a template."

**3. A beat grid is the master clock (21/65).** 120 BPM in 31 of the 34 BPM mentions; "something happens on every beat" in 10/65. It turns "cut to the music" into an event schedule the model can index.
- The math is written out: "120 BPM x 7 bars = 28 beats = 14 seconds" (yankis0x-174321); "B = 60/BPM, the song placed so its drop lands on beat 8" (twoclipping-551116).
- New vs the article: anticipation ("Moves start 0.05 s before their beat so they land on it", heyiamnick); stagger as a note value ("1/16 note at 120 BPM (125ms)", techhalla); decaying density ("something must land on every beat for the first 16 beats; after that, every other beat is ok", techhalla).
- Counter-rules: "nothing snaps to the beat (patterns rotate continuously)" (twoclipping-551116); "Only the key hits on the beat" (elkrispis-872980); for speech, "Do not force the speech onto a dance beat. Use a cue sheet based on phrases, pauses, and emphasis" (gdgtify-929495).
- **Rule:** discrete events go on the grid; continuous motion (rotations, drifts, pushes) is never quantized.

**4. Pure function of time (20/65).** `seek(t)`, `renderAt(t)`, `draw(t)` or `draw(f)`, usually with "no CSS transitions, no timers, no state carried between frames" (14/65) and seeded randomness (6/65). Reinforces the article's render contract and adds:
- An **async** `window.seek(t)` for frames that need image decode (brainextends).
- "Counters read the frame's time, not the subframe's, or the digits smear" (twoclipping-551116/747965).
- "Set every from-state at t=0 (seek-safe); never cover an exit" (ik-builds-585923, for GSAP/HyperFrames).
- "Provide fixed-step access at n/60 for 1200 export frames" (gdgtify-929495).
- flxrnc-251921 has the article's `?t=` freeze rule nearly verbatim ("?t= must freeze the exact moment").

**5. Preview stills before the full render, then critique (18/65 gate, 16/65 explicit self-critique).** Reinforces the article's render→stills loop and makes the sampling rule concrete:
- "one frame per beat as a contact sheet" (verbove, the twoclipping family).
- Named stills: "show me the beat map and 6 stills (open, box, brief, casting, phones, poster) before you render" (twoclipping-551116).
- "Show me 5 stills first ... critique them like a harsh motion director, fix the 3 worst problems, then render" (notdwd-766641).
- Fixed intervals: frames every 0.25 s (egawa-ai-design-092323); "check 5 frames around every beat" after the first render (flxrnc).
- Scored: "one still per beat, scored 1-10, fixes the lowest" (ulyssexbt-205279).
- "Inspect multiple exact decoded frames from the final MP4, not only browser screenshots" (daniel-haida).
- Automated checks: "Scan for single-frame pops, then compare its motion against a reference video (hard jumps per second, share of still frames)" (twoclipping-551116); a seam check of frame 0 vs frame 720, where "One changed pixel means some motion isn't periodic" (0xkarmi-129839); "measure the audio mix numerically" (astrothewizard-618782).
- **Wireframe-first** (archiveexplorer-560622): each beat as boxes and outlined text, no colour; one still per beat; lock timing; then skin from DESIGN.md "without moving the layout".

**6. Holds and dead time are budgeted (18/65).**
- Hold caps: half a second (heyiamnick), 1 s (twoclipping-747965), 1.5 s (notdwd-998633).
- The hold is never frozen: "the camera never stops (a slow 1.03-1.07 push on every scene)" (twoclipping-551116); "nothing ever freezes (slow push on every hold)" (notdwd-766641); "micro-breath (scale 1.000→1.012→1.000)" (techhalla).
- One deliberate stillness as punctuation: "Allow at least one 400ms moment of absolute stillness" (gdgtify-929495); "Hold the final frame long enough to read it" (howdevelop).
- Tension with the article's text holds (0.3 s/word + 0.5 s): short holds work because copy is tiny ("≤7 words", 3-4-word headlines, "Readable things stay on screen >= 8 clean frames", notdwd-998633).

**7. Named type and strict palette (18/65 fonts, 10/65 hex palettes).** 3-5 hex values plus "No other hues", and a font per role (details in section 4). Works because Opus's default is the purple-gradient look; hex values leave nothing to interpret.

**8. Continuity: one element, no cuts, no crossfades (16/65 ban cuts or fades; 14/65 demand one continuous element).** **The biggest method the article lacks.**
- "One shape, never cut: every state is the same element morphing its size, radius and color while its content swaps with a short blur" (twoclipping-402193, about 19 entries).
- "Every shot is made out of the previous one" (heyiamnick); "Of course the next scene came from that" (daniel-haida).
- Why it works: it forces object-driven transitions instead of title-card swaps, which reads as "edited by a designer".

**9. Synthesized or measured audio, sound at a measured peak (16/65 synth, 10/65 peak placement, 5/65 loudness).**
- Analyse beats with numpy, place "every UI sound by its measured peak" (twoclipping family), "loudnorm -14 LUFS".
- Mix numbers: "-14 LUFS, -2 dBTP, re-measured after AAC encode" (ik-builds); "narrator 10-15dB over the music, duck -18dB while speaking" (notdwd-998633).
- "make every sound match a movement you can see" (adrianduta96-992248).
- Differs from the article: transients land **exactly** on the event frame and the **motion** moves earlier to anticipate the beat (the article offsets audio by +1 frame).

**10. Cursor-driven UI (15/65).** "A cursor drives every change with real clicks and drags." It gives every state change a visible cause, so it reads as a demo, not a slideshow.
- Rules: "Aim the cursor at where the target will be when it lands"; "Keep cursor speed under 65 px/frame"; "The cursor tip stays locked to whatever it drags" (all flxrnc); "the real macOS pointer" (747965); "oversized macOS cursor" (jake11moran-414633).

**11. Ask for inputs first, with defaults and an approval gate (15/65).**
- `<inputs>Ask me for: ...</inputs>` plus `<start>Ask me for the inputs, then show me the state list on the beat grid before you write any code.</start>`.
- twoclipping-551116 and 747965 add **defaults** ("If I skip any, use the defaults: ... Mixkit 'Cat Walk' (129.6 BPM, drop at 29.7s)").
- flxrnc tells the *user*: "Use hex codes, seconds, damping ratios and pixel sizes instead of adjectives."
- The opposite, autonomy mode: "I'm stepping away ... Don't stop to ask me questions; make the calls yourself and tell me what you decided at the end" (astrothewizard); "Do not ask me any questions. Just build it" (aichrislee-961335).

**12. Temporal-subframe motion blur (13/65).** Not in the article. "Render with Playwright: 4 subframes per frame, blended with ffmpeg tmix for motion blur at 60fps."
- Variants: "4 subframes ghost on fast whips, so use 8" (twoclipping-551116); "3-5 temporal subframe samples ... Keep stationary text and artwork sharp" (brainextends); "averaging 6 subframes" (verbove); "blur only on fast moves" (notdwd-766641).

**13. Closed-form springs (11/65), summed per retarget (6/65).** Reinforces the article's damping-ratio springs and adds the retarget sum and the per-edge trick (section 3).
- "a critically damped spring, 1 - (1 + w t) e^(-w t) with w between 12 and 40, so nothing ever passes its target" (heyiamnick).
- "Shape damping 0.72, settle time 0.35s. Camera damping 1.0, settle time 0.6s" (flxrnc); "overshoot below ~2%" (daniel-haida).
- "arrive fast, land soft (cover 12-19% of the remaining distance per frame)" (notdwd-766641); closed form `1-(1-k)^f`.
- "A value that changes target many times is the sum of one spring per change, so it stays a pure function of time" (twoclipping family, techhalla, 0xnicc0).

**14. Loop closure (10/65).** "Last frame = first frame", strengthened by:
- "cursor position and speed included, or the loop stutters" (twoclipping family).
- "Export the interval [0, duration) without duplicating the endpoint frame" (thegrootdev-966114).
- "pick each ring's speed so it lands on the same pattern at the last frame" (551116).
- "Under full occlusion, return hidden elements to their initial positions" (gdgtify-929495); "t - 14*floor(t/14)" for the cursor wrap (flxrnc).

**15. A gotchas section of learned failures (10/65).** Hard-won bug lists (quoted in section 7); the clearest sign the author iterated.

**16. Locked copy (8/65) and accuracy guardrails (8/65).**
- Locked: "MESSAGE (locked — do not soften, do not add filler slogans)" (techhalla); "ORIGINAL SPEECH — EXACT WORDS, EXACT ORDER" (gdgtify).
- Guardrails: "Do not call it a stable v1 release. Do not present planned orchestration features as already shipped" (howdevelop); "Use only facts and numbers that are on the site" (wani-shola-459278); "No invented results: no %, multipliers, customer names or figures" (ik-builds); "Real UI. Real data. No placeholders." (verbove).

**17. One idea per shot / one hero (6/65).** Reinforces the article's "one hero move"; ik-builds says "One primary move per transition".
- "ONE SHOT = ONE IDEA" and "3 extraordinary visual moments > 10 mediocre feature animations" (daniel-haida).
- "One hero object ... the ONLY saturated colour in the film" (notdwd-998633); "one strong formal idea per scene" (astrothewizard).

**18. Works muted (6/65).** "The story must also work muted" (howdevelop); "Burned-in captions, since most people watch on X with the sound off" (astrothewizard); "Captions are measured in the real font and shrink to fit the 9:16 safe zone" (l3d1c-632524).

**19. Role and stakes framing (59 of 469 corpus prompts; 13/65 strong).**
- Base line: "shows what an incredible motion designer you are, like it's your showreel for a résumé. go all out".
- Strong prompts turn it into stakes or a target reaction: "Showreel stakes: if this is weak, you don't get hired" (techhalla); "If the button isn't the most memorable thing in the film, start over" (notdwd-998633); "The desired reaction is: 'Wait, this is a German bookkeeping app?'" (daniel-haida); "Make everyday AI users think 'I want my AI connected to my inbox.'" (federicoaltepo1-312496).

**20. Real assets: research the product, rebuild its UI (11/65).**
- "avoid using screenshots as raw; instead, break them down into components/icons so we can animate those too" (ho-ba-761062, featured).
- "build a product promo from our own UI, not generic components" (annacher-433425); inspect `_00-tokens.css` and "Do not redraw or approximate the logo" (daniel-haida).
- From creators' posts: it "imports my site's CSS tokens and fonts" (l3d1c-632524); it "rebuilt our desktop app's UI in React straight from the XAML and design tokens. Zero screenshots" (proanaliteg-458642).

---

## 2. Prompt structure patterns

**A. XML-tagged spec (14/65; the twoclipping lineage).** Canonical order: `<inputs>`, `<direction>`, `<structure>`, `<build>`, `<gotchas>`, `<start>`.
- `<direction>`: one paragraph of concept, canvas and colours, font, motion feel, camera rule, loop rule, and a Banned list.
- `<structure>`: BPM and bar count, then an **arrow chain of states** ("Button → loader → check → dynamic island → ...") or beat-indexed paragraphs ("Beats 16-22: ...").
- `<build>`: 7-10 numbered engineering rules. `<gotchas>`: 3-5 sentences of failure modes. `<start>`: the approval gate.
- Variants: verbove-268381 uses `<inputs><rules><structure><motion><export>` with terse one-line rules ("One HTML file. One canvas / One draw(t) function"); heyiamnick-119558 uses `<direction><structure><mascot><storyboard>`; brainextends-606193 uses `<deliverables><art_direction><artwork><timeline><persistent_player><motion_quality><audio><implementation_and_validation>`, where `<persistent_player>` shows how to specify a recurring connective element as its own block.

**B. ALL-CAPS section spec (gdgtify-929495, gdgtify-393073, techhalla-498547).**
- Headers: DELIVERABLE / PALETTE / TYPE SYSTEM / LOCKED COPY / CENTRAL EXAMPLE / IMPORTANT LOGIC / CENTRAL VISUAL RULE / STORYBOARD / CHOREOGRAPHY / REQUIRED MOTION / CONCRETE TECHNIQUES ("required — implement, don't approximate") / ENGINEERING / BANNED / QUALITY GATE.
- **CENTRAL VISUAL RULE** is one sentence that governs every scene, e.g. "Words have assigned architectural roles. WAIT is a lintel ... FLOOR is a platform."

**C. Ruled long-form brief (daniel-haida-636937, about 15k chars).** Sections in order:
- SOURCE OF TRUTH (repo paths) → VISUAL LANGUAGE (tokens plus a "NOT:" list) → CORE CREATIVE RULES (numbered 1-19) → FORMAT → STORY/EMOTIONAL ARC ("CHAOS → CONTROL → CLARITY → TAXTELLO").
- → SUGGESTED STORYBOARD ("a strong starting point, not a rigid template") → TRANSITIONS (Good and Bad lists) → MOTION → LIGHTING → TYPOGRAPHY → SOUND (with an Avoid list) → REAL PRODUCT ONLY → IMPLEMENTATION.
- → "DO NOT STOP AFTER FIRST IMPLEMENTATION" (10-step workflow) → QUALITY BAR ("Reject your own result if it feels like ...") → FINAL DELIVERABLES (10 items, incl. contact sheet, "remaining visual compromises", reproduce commands).

**D. Compact one-paragraph spec, about 1,100 chars (notdwd-766641, koushikde-937635).** The most teachable format, and the right default for a skill's "prompt rewriter".
- `Make a 12s motion video in code (1920x1080, 30fps, one HTML file drawing every frame from a single seek(t) function, rendered with Playwright + ffmpeg, with original synthesized sound).`
- Then `Idea:` in one line, `Story: a → b → c`, `Rules:` with numbers, and `Show me 5 stills first ... fix the 3 worst ... then render.`

**E. Timecoded shot list.** By seconds: brainextends (about 1 s per idea), howdevelop (`On-screen: "..."` per segment), gdgtify (locked line per segment). By bar: heyiamnick ("Bar 4, SHAPE MORPH, 6-8 s, paper. 6.1: the line curls into a circle of radius 235"), where bar names double as on-screen labels.

**F. Process-ordered prompt (tanabe-fragm-706979, thewevr-681887).**
- tanabe: (1) concept in one sentence; (2) 3-4 colours and at most 2 typefaces, each with a one-line reason; (3) a 0.5 s storyboard table of time / what happens / technique / intent; (4) implement; (5) self-check against a pass line.
- thewevr adds file artifacts: "Write STORYBOARD.md with timed scenes ... Save the project brief and rerender instructions in CLAUDE.md."

**G. Other recurring devices**
- **One-line concept:** "one pencil line gets promoted three times (graphite on paper, wire on a blueprint, light on black) and never leaves the screen" (heyiamnick); "Idea: a blank résumé fills itself in, one skill per bar" (koushikde).
- **Style reference as a cross-product:** "Apple product launch film × premium fintech × editorial motion design × restrained Stripe-like product presentation", with "Capture the philosophy ... not shot-for-shot" (daniel-haida).
- **Template variables:** `{{PRODUCT}}`, `{{BANNED_WORDS}}`, `{{LOGO_FILE}}`, `{{COLOR_ACCENT_1}}` (ik-builds-585923).
- **Deliverables list** including source, storyboard and contact sheet (daniel-haida, astrothewizard, qianqiongge-246969); qianqiongge adds "if required material is missing, stop and say so; never use fake material".

---

## 3. Code architecture patterns the prompts demand

**Timeline as data**
- "One element morphs through every state (size, radius, colour, material) from a table of beat times, so retiming is one edit" (twoclipping-747965).
- "Record these in a shared timeline and drive animation from that timeline" (thewevr); the time table is stored separately so retiming only touches it (pluvio9yte-662953).
- "the 30s, 15s and 6s cuts in 16:9 and 9:16 are each a different list of scenes" (l3d1c-632524); product, text and shot timing configured separately so each can be swapped (qianqiongge).

**Springs**
- Closed-form step responses, summed per retarget: `pos(t) = Σ_i (target_i - target_{i-1}) · step(t - t_i)`.
- "The main shape is one rounded rect whose width, height, radius, position and color are each a chain of springs" (0xnicc0-516612).
- **Per-edge springs:** "The tab indicator's two edges ride different springs, so the leading edge stretches ahead of the trailing one. Same trick for the toggle knob" (twoclipping family).
- **Camera vs subject:** "The camera starts on the beat and settles slower than the shape" (flxrnc).
- **Drag→release:** "while the cursor is held, the value is computed from its position. On release, use a closed-form spring matching the release position and velocity" (thegrootdev). **Rubber-band:** "volume slider that stretches when dragged past max."

**Morph container and content swap.** Swap with "12px blur and fade over 0.15s" (flxrnc). "Text inside a morphing shape needs its own clip and separate enter/exit timing" (0xnicc0). "Content enters after its container starts morphing and leaves before the next morph" (verbove). "Start draw-on after blur-in" and "Roll word swaps vertically" (flxrnc).

**Text handling**
- Typing from time: "characters shown = floor(progress × length), with a caret that blinks only when idle" (0xnicc0); "a real keystroke rhythm" (notdwd-766641).
- Mask reveals: "letters rise through a mask line one by one" (551116); "destination text revealed by animating a path mask derived from the outgoing word's outlines" (techhalla). Per-glyph springs on (y, opacity, blur) plus a "seeded Fisher–Yates" scramble (techhalla).
- **Glyph geometry:** "Use actual glyph paths for structural words. Preserve counters ... For transitions between unrelated words, use occlusion or matched structural edges; do not interpolate arbitrary path points" (gdgtify-929495); "analytic rotation of whole glyphs, never path morphing" (gdgtify-130294).
- **Contradiction:** "Avoid generic motion-graphics behavior where every word animates independently. Typography should move as designed objects" (daniel-haida). Per-glyph suits kinetic bumpers; whole-line suits premium product films.
- Captions: "<=7 words, one idea per shot, hand-placed line breaks, one text layer on screen at a time. Grey to white over 0.2s on the word timestamps (ElevenLabs /with-timestamps)" (notdwd-998633).

**Counters and data.** "Counters: linear on the film's global clock, so they keep running through cutaways. Tabular numerals, fixed unit label" (notdwd-998633). "Use rolling numerals only during movement; settle the final value sharply" (gdgtify-393073). Chart state encodes time: "The current second's bar is solid cyan, earlier ones hatched, later ones outlined" (heyiamnick).

**Offscreen layers and compositing recipes (twoclipping-551116/747965)**
- Inside world: render into an offscreen canvas, reveal through a circular mask; "Never zoom the camera into the dot."
- 3D box: orthographic projection, "each face is a 1440px offscreen canvas drawn with an affine transform and shaded by its normal."
- Glass: "a pre-blurred copy of the photo clipped to the shape, then a tint and a gradient rim." Goo: "blur + alpha threshold on an offscreen layer." Sticker die-cut: "dilating their alpha."
- Video in the design: "Cut the clips to 30fps JPEG sequences with ffmpeg, draw frame floor(t*30)", black and white via `ctx.filter`.

**Hand-drawn rendering**
- Pencil (heyiamnick-119558): lines "resampled and pushed off true by slow sine waves whose phase changes 8 times a second, stroked twice (full width at 90%, half width at 40% with more wobble), with paper tooth knocked out ... multiplied onto the paper." Fills are hatching drawn one line at a time; big type is hatching cut to the letter shapes.
- Hologram (heyiamnick): cyan lines "with a white core 30% of the line width", scan-line fills on an 8 px pitch whose thickness follows how lit the surface is, "No blur halo anywhere."
- Pixel art (majidmanzarpour-927543): 128x96 logical canvas at integer scale, about 24 colours, pose parameters quantized to the grid "so motion reads at an 8-12 fps pixel animation feel".

**Seeded randomness and simulation.** "no Math.random (seeded hash)", filings "hash-seeded per id and time" (gdgtify-130294). Explainers demand the real mechanism: "the random walk should be an actual random walk, not a drawing of one" (astrothewizard); "Every block it hits plays a note" (adrianduta96); "FFT on its own mix, the bars are the real track" (ulyssexbt).

**Render and post pipeline**
- Playwright per frame (for headless WebGL: "Chromium with --use-angle=swiftshader", notdwd-998633); N subframes averaged with tmix or numpy; H.264, yuv420p, CRF 16, -14 LUFS.
- Film finish in numpy: "fresh grain per frame, halation, vignette ~0.65x at the corners, 1px chroma fringe with EDGE-CLAMPED shifts."
- Alternatives: Remotion (90 corpus mentions, mostly creators' posts; only 12 in non-partial prompts); HyperFrames (18) with registry components such as `colorama-wipe` (jake11moran); GSAP with seek (egawa); Manim (linearuncle).

**Code-structure hygiene.** "Prefer reusable primitives for: camera surface, product frame, masked transitions, text reveals, UI region reveals, ambient lighting, shared-element transitions. Avoid one 1,500-line component" (daniel-haida). "Package artwork and fonts inside the HTML so rendering does not depend on network requests" (thegrootdev).

**Contradiction, live demos:** tanabe-fragm uses requestAnimationFrame plus a replay button; majidmanzarpour uses a fixed 60 Hz timestep. Fine for live pages, but frame-exact export breaks. A skill should keep `renderAt(t)` and let rAF only drive the preview.

---

## 4. Aesthetic direction patterns

**Palettes: 3-5 hex values, one saturated accent, paper or ink ground**
- UI morph family: light warm-gray canvas, black and white components, one accent (annacher #FD9543); in Japanese, Noto Sans JP plus Geist (okapi).
- techhalla: `#0A0A0A / #FF2BD6 / #B8FF00 / #F5F5F5`, "No other hues ... Magenta/green may misregister (print offset) by 2-4px on impact frames only."
- gdgtify-929495: `#102820 / #F4E9D5 / #F2B544`. gdgtify-393073: porcelain `#F0EEE6`, graphite `#222522`, industrial green `#416B53`, warning orange `#E78636`.
- heyiamnick: paper `#EDE6D5`, blueprint `#1B3ED2`, hologram `#45F0DD`; "Each stage's accent is the next stage's colour."
- notdwd-766641 and koushikde: "off-white, ink and one orange only"; "one orange accent carries every transition."
- daniel-haida: navy `#0c0f1a` with gold `#e8b84b`; "gold should feel like a precious accent, not a yellow UI flood."
- **Accent as carrier:** "Never fade black directly into the accent color. Move an accent element between states instead" (verbove); "Do not cross-fade orange into ink" (flxrnc).
- **Flood transitions:** "a shape that floods the frame with a hard edge" (heyiamnick); "the camera pushes into the orange bullet until it floods the frame" (koushikde); "colour changes fade over about 0.35s" under a flood (551116).

**Type**
- Geist (8 prompts, carried by the UI family). heyiamnick: "Weight 900 for big words, 600 to 800 for small labels (24 to 28 px, tracked 0.14 to 0.3 em)."
- **Three-role systems** (display, grotesque, mono): techhalla's "Archivo Black ... Syne ExtraBold ... IBM Plex Mono", "Tracking: display −40 to −80; mono +20", "never one font for everything"; gdgtify's "high-contrast serif for the speech, a heavy grotesque for load-bearing words, and a restrained monospace for small timing marks".
- Others: Archivo 900 extra-condensed for names, expanded for headlines (551116); "Anton for kinetic type; Caveat handwriting via stroke-dashoffset" (ik-builds); at most 2 typefaces (tanabe); tabular numerals for every counter.

**Layout**
- "Empty border: nothing at rest within 150 px of the sides or 90 px of the top and bottom" (heyiamnick).
- "Each state fills 50% of the frame" (flxrnc), or "The camera zooms so each state fills the frame" (UI family).
- Stage at "roughly 80% of the canvas width and 75% of its height" with "substantial negative space; not oversized presentation headings" (brainextends).
- Lyrics left, characters right; lyric size varies from subtitle to huge (anabology).
- **Contradicts the article's "centered everything" ban:** the strongest UI prompts centre a single hero ("key objects centred", wani-shola). Ban symmetric title-card layouts, not one centred subject.
- **Corner labels:** vague-prompt outputs add HUD corners, called "typical ai made giveaways" (souravbhar871, 1littlecoder: "avoid the border text or frames!"; koushikde: "no corner labels, no fake HUD numbers"). heyiamnick and pound75423 use them deliberately with live data ("BEAT 27 / 60", current bar number). **Rule:** corner text only if live and meaningful.

**Camera language**
- Locked: "locked and front-on for the whole film, like a drafting table. Objects turn; the camera never moves" (heyiamnick).
- Constrained: "one orthographic camera; only punch-in (1.0→1.08) and horizontal smash-pans timed to beats — never random drift" (techhalla).
- Always moving: "slow 1.03-1.07 push on every scene" (551116).
- Slow: "Camera pushes, pulls and pans run like 1.5 to 3 seconds on gentle ease-in-out curves ... aim for half the speed you'd default to" (jake11moran). This implies Opus's default camera is too fast.
- Product shoot: "like a high-end macro product shoot ... filming a physical premium object", "No constant zooming" (daniel-haida).
- Easing named: `cubic-bezier(0.16, 1, 0.3, 1)` (daniel-haida, iamtanzil); "Every morph glides 0.8s on cubic-bezier(.45,0,.15,1) and the camera zoom rides the same curve" (747965).

**Texture.** "papery feel" (anabology, anjmaxx, thewevr, superalesha); "hand-drawn pencil style with a little bit of tasteful chromatic aberration" (groundcontrol, featured); halftone xerox (leowenai); colored-pencil storybook (woojinrad); media varying by scene, "torn-paper collage, chalk on black paper, tissue paper underwater ... sand on a light table and a pop-up book" (superalesha); op-art sunburst plus grain (551116); film grain plus CRT (johnsavage-ai).

**References named.** Apple (keynote, 1984, "Apple-tier"), Dribbble, Stripe, Studio1, a16z, YC videos, "Claude social videos", The Pudding and 3Blue1Brown (astrothewizard), Grand Budapest Hotel (itsolelehmann), Yuri Norstein (superalesha), K-pop (anabology), iOS Dynamic Island and liquid glass, macOS. Real brands appear as *subjects* with their real identity: Spotify `#1ED760`, TanStack, Pokémon ("Use accurate Pokémon artwork, names, types, shiny colors").

**Ban-list frequency (strong set)**

| Banned item | Prompts | Note |
|---|---|---|
| Crossfades and hard cuts | 16 | |
| Glows, lens flares, camera shake | 10 | |
| Particles | 9 | Exception: gdgtify-130294 allows "particles are atmosphere only" |
| "Anything that looks like a template" | ~10 | |
| Bouncy/elastic easing | ~8 | |
| Gradients on UI chrome | ~7 | brainextends and howdevelop allow atmospheric brand gradients behind the stage |
| Dead time / long holds | ~7 | |
| Stock footage | ~5 | |
| Purple / blue neon / "generic AI purple" | 3 | |
| Glassmorphism | 2 | 747965 *requires* iOS glass panels, so it is a style choice |

- Newer items not on the article's list: "mismatched icon strokes", "fake dashboards / stock futuristic HUD", "spinning logos", "tiny code nobody can read", "wobbly 'worm' graph lines", "random glitches", "white flashes", "pop-in slams", "beat-snapped rotations", "camera zooms into tiny points", "cropped type", "animator jargon on screen ('squash', 'stagger', 'easing')", "generic AI clichés (brains, robots, neural nets, sparkles)".

---

## 5. Recipes by genre

**UI-morph product loop (most copied).** 1440x1440, 60 fps, 120 BPM, 7 bars = 28 beats = 14 s. One rounded rect; a cursor causes every change; light warm-gray ground; black/white plus one accent; Geist.
- Beat chain: button → loader → check → island → player (play/pause morph) → scrub → volume slider (rubber-bands past max) → toggle on the beat → knob becomes a liquid tab indicator → tabs open into a self-drawing chart with hover tooltip → ⌘K → type to filter → enter → toast → button.
- Re-skins: an ad tool (annacher-433425), a Pokédex (thegrootdev-966114), a pixel mascot (flxrnc), a prompt bar → progress ring → preview window (0xnicc0).

**Product launch trailer with a story (15-30 s).**
- Beats: (1) hook by 1-2 s via cursor, prompt or glint, "No five-second logo intro"; (2) problem or thesis line; (3) the mechanism in 3 steps, where "every transition should visually demonstrate a feature, rather than simply replace one title card with another" (howdevelop); (4) proof, e.g. counters, a calendar filling, a chart drawing, "$48,200 counts up" (747965); (5) a CTA click; (6) a wordmark lockup held to read; (7) fold back to frame 0.
- Arc "CHAOS → CONTROL → CLARITY → BRAND", about 4 visual ideas in 15 s, one calmer beat before the payoff (daniel-haida). On-screen copy 3-4 words per beat.

**Brand film (about 55 s, notdwd-998633).** "sells one feeling and one idea, never features"; real archival media; one hero object. "The brand appears at the end, never before"; the music drop lands on the hero's colour frame. Ending: "[Brand] is live." → "ONE cream frame on the kick" → logo plus URL in silence.

**Kinetic typography / spoken word (20 s loop).**
- Locked lines in exact order; a CENTRAL VISUAL RULE gives each key word a physical role built from its real letterforms; reveals follow phrase cues in reading order; at least 400 ms of stillness; one perfect horizontal saved for the emotional turn; loop closed by occlusion (gdgtify-929495; electromagnetic re-skin gdgtify-130294).
- **Bumper variant** (techhalla): 6 locked hits; a cold open that "slams in from below with spring overshoot"; letters scramble then snap on the beat; mask wipe through outgoing letterforms; misregistration on impact frames; brand lock; micro-breath settle.

**Explainer (science, math, product, recipe)**
- Science: "Explain one core question" with a hook, counter-intuitive points and analogies; "facts must be accurate and sourced" (cryptoxorz-359201).
- Photon journey (astrothewizard): give the subject a personality, simulate the real process, use real numbers "and be honest about uncertainty", gags and callbacks, a parallel context timeline ("what was happening on Earth during those 100,000 years"); VO, burned-in captions, per-scene score, SFX on "every bounce, pop, whoosh and ding".
- Math (gdgtify-393073): "The mechanism must demonstrate the proof rather than decorate a narrated explanation"; one worked example (2·3·5·7·11·13+1 = 30031 = 59×509); an IMPORTANT LOGIC block that blocks the common misstatement; "Every mechanical action must correspond to an operation in the proof."
- Business: 5 scenes, "The customer's problem, what I do, how it works in 3 steps, one proof point, and my name at the end" (alex-prompter-997524, featured).
- Process/recipe: "empty glass to completed cocktail ... ingredients + measurements as they're going into the cup", 30 s (ror-fly-880547, featured; remade as sarut0bisasuke); add "live counters and a checklist" (n01ennn).
- Repo explainer: what and why → code map → "life of a query" → core abstractions → a real trace (deedydas-407965).
- Self-referential (emollick-019567, featured): "every explanation about recursion has a radically different video style."

**Data viz and documentary.** Pull real data and compare against other years, hand-drawn pencil plus chromatic aberration, synthesized melody (groundcontrol-230877, featured, 3 min). Counters run continuously on the global clock; charts draw on as hover follows the line. A scale ruler tracks a one-shot zoom "from about a metre down to about 2 nanometres" (acoramaa). Ban "wobbly worm graph lines".

**Logo sting (10 s).** "Draw the logo as a wireframe first, then fly in faceted low-poly shards one by one until they assemble the logo. Finish by bringing in the app icon background and typing out the brand name" (mounnna-497266, featured). Settle with a micro-breath, not a bounce.

**Music video / lyric**
- Pre-pass: BPM, first beat, bar heads, section energy (pound75423-464968).
- Cut rules: cut every beat, rotating full body, bust, extreme eye close-up, two poses side by side, five same-pose copies in different hues, and a scene shot; never the same pose on adjacent beats; low-energy sections get quiet "breathing" cuts.
- Effect intensity by section: intro 40%, verse 70%, chorus 100%. Flash strongest on bar downbeats; tear and RGB split recover before the next beat.
- Planning: STORYBOARD.md for the whole song (thewevr); obscure lore as visual references (doubleunplussed); "Do not make a slideshow, a generic audio visualizer, or one animation loop repeated."

**Showreel loop / abstract.** One formal concept carried through; every shot built from the previous one; bars named after techniques (heyiamnick).
- 15 s skeleton (tanabe): 0-2 s hook that "catches the eye in the first 0.5 s"; 2-10 s switch technique every 1.5-2 s; 10-13 s densest climax; 13-15 s the name lands.
- At least 6 techniques (kinetic type, shape morph, mask transitions, depth/parallax, particle gather and scatter, counters/line draw), with a "0.3-0.5 s wind-up before each highlight". Pass line: "any paused frame is a beautiful still."

**Narrative short.** Exact character specs ("flat black silhouette, round ears with grey insides, big round white-ringed eyes ... white V moon mark", eric-khun-667455); a recurring sound motif ("short, short, long. It means 'I'm here'", superalesha); cinematography in the shot list (over-the-shoulder, focus pull, "on twos" timing, zhu185178). songkeys-384673 (featured) adds "no spoken language ... different civilizations to be able to understand it."

**Particle reconstruction of footage (pluvio9yte-662953).** Show the source first, then the effect; alternate fast and slow. Tier hit reactions: light on every hit, medium on heavier ones, "time freeze + orbit" for only the 1-2 biggest. Keep them "weak and short", touching only some particles.

---

## 6. Exemplars (copy these into the reference library)

| # | Slug | Cat. | Why it is here | What to steal |
|---|---|---|---|---|
| 1 | twoclipping-402193 | motion | Canonical and most reused (about 19 entries); remade | The whole XML skeleton, sum-of-springs, per-edge springs, drag→release, one frame per beat preview, gotchas |
| 2 | twoclipping-551116 | motion | A loud launch trailer with real media and a beat map | Inputs with defaults, song drop on beat 8, a motion-rules line (1.03-1.07 push, 0.55 s glides, 0.35 s colour fades), 8 subframes for whips, motion metrics vs a reference |
| 3 | heyiamnick-119558 | motion | Highest-craft loop showreel; remade (source text truncated) | One-line concept, the three-ink rendering spec, the ω-range spring formula, the 0.05 s anticipation, empty-border pixels, bar-named storyboard |
| 4 | brainextends-606193 | motion | A timecoded brand-UI film; remade | About 1 s per idea, the `<persistent_player>` connective element, "outgoing titles disappear before incoming", sharp static text under subframe blur |
| 5 | howdevelop-733090 | motion | Featured dev-tool launch | Exact 15 s sequence with `On-screen:` copy per segment, accuracy guardrails, "works muted", 9:16-safe centre |
| 6 | daniel-haida-636937 | motion | Apple-tier brief taken from a real repo; remade | SOURCE OF TRUTH paths, Good/Bad transition lists, a numbered restraint list, a self-rejection quality bar, a 10-item deliverable list |
| 7 | notdwd-766641 | motion | Best compact template (about 1.2k chars) | A spec parenthetical, an arrow-chain story, numeric rules, "5 stills, harsh-director critique, fix 3 worst" |
| 8 | notdwd-998633 | motion | A brand film that sells a feeling | One hero object as the only saturated colour, brand last, word-timestamp captions, numpy film finish, mix numbers, "if a counter freezes, the render is broken" |
| 9 | techhalla-498547 | motion | A kinetic identity bumper; remade | Strict palette, three-role type with tracking values, locked message, required CONCRETE TECHNIQUES, the 16-beat-then-every-other density rule |
| 10 | gdgtify-929495 | motion | Kinetic spoken word; remade | A CENTRAL VISUAL RULE (words as structure), phrase cues instead of the beat, 400 ms stillness, glyph-path rules, occlusion-reset loop, QUALITY GATE |
| 11 | gdgtify-393073 | motion | A math proof as a machine (source truncated) | LOCKED COPY plus CENTRAL EXAMPLE plus IMPORTANT LOGIC: the explainer accuracy pattern |
| 12 | astrothewizard-618782 | explainer | Featured, autonomous science explainer | "Simulate the real thing", real numbers with uncertainty, VO plus captions plus score plus SFX, ducking and loudness, audio measured numerically |
| 13 | tanabe-fragm-706979 | motion | Process-ordered 15 s self-intro (Japanese) | Concept sentence → palette/type with reasons → 0.5 s storyboard table → build → pass line; the 0-2/2-10/10-13/13-15 structure; at least 6 techniques |
| 14 | pound75423-464968 | motion | Featured music video built from song analysis | Pre-pass of BPM, bars and energy; per-beat cut rotation rules; effect intensity scaled by section; screenshot review before final |
| 15 | verbove-268381 | explainer | Featured terse rules variant of #1 | The `<rules>` block ("One draw(t) function / No timers"), "never fade black into the accent", export all aspect ratios |

Honorable mentions: twoclipping-747965 (glass, goo and iris recipes; "whole film inside the period"), ror-fly-880547 (short but concrete process explainer), ho-ba-761062 ("break screenshots into components"), flxrnc-251921 (numbers instead of adjectives, cursor rules).

---

## 7. Anti-patterns and what came out of them

**Vague "go all out" showreel prompts (59 in the corpus; most featured entries).** No subject, beats or palette, so the output is Opus's house style. Creators then had to add negatives that reveal those defaults: "Avoid the frames and texts on the corners which are typical ai made giveaways!" (souravbhar871-477361, 1littlecoder-914649); "avoid the border text or frames!" (1littlecoder-378066).

**Superlatives instead of criteria.** "Think big. Think amazing ... Don't disappoint" (miaai-lab-774895); "best of the best of the best of the best video" (sudo-kiran-335993); "World-class. You are very capable" (dhanrajdc-602284); "make it emotional" (marklaunches-041046). No test can be derived from any of them.

**Slideshow outputs.** Creators: "a stupid glorified powerpoint presentation" (nolkeeg-635633, about another model); "i kept giving notes like 'make it less like a powerpoint'" (leowenai-125931). Strong prompts preempt it: "not a slideshow of feature bullets" (howdevelop); "five screenshots sliding around" (daniel-haida). **Root cause:** feature lists with no connective element or object-driven transitions.

**Follow-up complaints after vague first passes**
- sachaarbonel-673648: "choose a royalty-free song online? You are clearly not a good song maker ... not a professional-looking video ... a bit too fast and bumpy." Synthesized music from a vague brief is weak and pacing defaults too fast (matches jake11moran's "half the speed you'd default to").
- elkrispis-872980: "This is horrible. More movement. Use components, not a recording ... Some parts too fast, some too slow. Only the key hits on the beat. Make it readable." Named failures: screen-recording look, uneven pacing, over-syncing, illegibility.
- iammxfschr-955831: "where is the video? I only see a .config file." No render deliverable was specified; tak3sh8-441895 likewise needed "Prompt 2: build the mp4 version with narration."
- doubleunplussed-181894: a procedural singing mouth "is jittery ... Best to just not make him be singing", and "arms look a bit unnatural." Fake lip-sync and complex limb poses fail; use expressions instead.
- apoorvjain25-150112: "the first cut was weak until I pushed back." fr-sorrentino-871017: "storyboard first, one still per beat, then many rounds of notes."

**Raw screenshots.** "avoid using screenshots as raw" (ho-ba); "Not just a screenshot placed on screen. Reconstruct/crop/layer it" (daniel-haida).

**Cargo-culted mega-prompts.** anabology-491441 (9.6k chars, featured) is mostly a tool and budget inventory ("two grand in foul credits") ending in "make no mistakes." anjmaxx-459455 pasted most of it into an unrelated two-protagonist brief, carrying over references that no longer apply ("Navi Stokes", "the Shinji meme", "the reference that is created"). Length is not direction: strong long prompts are dense with numbers, not context dumps.

**Licensing.** Some prompts point at copyrighted songs (YouTube links, an Oppenheimer theme "as inspiration"). Strong prompts guard against it: "Confirm that the song's license permits the intended use" (thegrootdev); "CC0 or generated only; log sources" (ik-builds); "If there is no legally safe music ... deliver the visual master ... and a concise cue sheet" (daniel-haida).

**Gotchas: failures the strong prompts had already hit and encoded**

| Symptom | Fix | Source |
|---|---|---|
| A pattern rotating one notch per beat stutters | Rotate continuously | twoclipping-551116 |
| 4 subframes ghost on whips | Use 8 | twoclipping-551116 |
| A flood circle still covers the screen after sliding one frame-height | Switch it to a full-frame rect once it has flooded | twoclipping-551116 |
| Counters reading subframe time smear | Read frame time | twoclipping-551116 / 747965 |
| A morph jumps when outside the scene's camera transform | Morph inside the same camera transform | twoclipping-551116 |
| Zooming into an off-centre dot swings sideways and spikes | Open the dot instead | twoclipping-747965 |
| A closing iris eased by radius jumps in its first frames | Ease by area | twoclipping-747965 |
| A helper that sets `globalAlpha` without restoring it makes fading cards pop | Restore the caller's `globalAlpha` | twoclipping-747965 |
| `will-change` on camera-scaled elements blurs text | Never set it on scaled elements | 11 entries |
| Text inside a morphing container overlaps | Give enter and exit separate timing | UI family |
| Loop stutters at the wrap | Match cursor velocity, not just position | UI family |
| Cursor jumps at the loop wrap | `t mod T` | flxrnc |
| The narrator pauses and the visuals stop | "the visuals must not stop" | notdwd-998633 |

**Live-only timing.** rAF or fixed-timestep loops (tanabe-fragm, majidmanzarpour) are fine for interactive demos but cannot be frame-exported deterministically.

**Where the prompts disagree with the article (flag these in the skill)**
1. Centring: one centred hero is standard in the best UI films; ban symmetric title cards instead.
2. Sound offset: the prompts land transients on the event frame and move motion 0.05 s early. The article adds +1 frame to audio.
3. Stagger: sibling stagger in the prompts is 50-125 ms ("0.05 s per letter", "60 ms", "2-4 frames", "1/16 note = 125 ms"), shorter than the article's 100-200 ms secondary lag. Keep both, as separate parameters.
4. Holds: capped at 0.5-1.5 s but with a micro-push running. Reconcile with 0.3 s per word by capping copy at about 4-7 words.
5. Gradients: banned on UI chrome, allowed as brand atmosphere behind the stage.
6. Per-glyph animation: good for kinetic bumpers; daniel-haida bans it for premium product films.
