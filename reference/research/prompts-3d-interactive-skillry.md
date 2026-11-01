# Opus 5.5 prompts: 3D scenes, games and interactive, Latest prompts, and skillry.dev

Scope: the awesome-opus5-5-videos README sections "3D scenes" (14), "Games & interactive" (12) and "Latest prompts" (30), plus the 24 longest non-partial 3d/interactive prompts in `data/videos.json` that the README does not feature. That is **80 prompts read in full** (list in `scratchpad/tools/readset.txt`), plus about 12 shorter ones skimmed for corroboration. I also read 13 skillry.dev pages: the gallery, 3 guides, the skills list, 5 skills, 1 install.md, and 5 remake pages.

Counts below are "n/80" over the read set unless marked "/703" (the whole dataset). Regex counts were checked by hand.

**Dataset caveats, worth knowing before copying anything into a library**
- **Truncated at the source:** everestchris6-399895 (the quality bar stops at `</`), agioyaz-397647, youwareai-300653 and spacyapps-157886.
- **Duplicates:** raphaelaubryy-687877 is twoclipping-000267 word for word. rossaxbt-312793 is a lightly reworded twoclipping-762046. op7418 appears three times (814408, 818226, 021491). The twoclipping XML template is the most copied format in the corpus.
- **Not real prompts:** many "prompts" are post text that describes a result. Examples: 0xkarmi-129839 (a curator's tweet-style summary), thusatharan-433543, shunshu32385143-944719, chang-200908, mrkindey-267498, curieuxexplorer-016717, n01ennn-597182. Read these as feature lists, not as direction.
- **Loose category labels:** three "3D scenes" entries are explicitly 2D. twoclipping-496100 says "2D only", morse-369333 is a UI morph, and twoclipping-000267 was remade in SVG and CSS. 9 of the 30 "Latest prompts" are motion or explainer items.

---

## 1. Recurring methods, ranked by use across strong prompts

"Strong" here means about 30 directed prompts: the twoclipping family, everestchris6, gdgtify, op7418, froessell, niegramotny, zacxbt, godsboy, tanabe, xanares, agioyaz, flxrnc, ultimaxbt, rossaxbt-707651, okazaky, kopert0x, aichrislee and a few others.

| # | Method | Count | Why it works | Example slugs, with a paraphrase or short excerpt |
|---|---|---|---|---|
| 1 | **One self-contained deliverable, with everything built in code**: one HTML file, no images, meshes or HDRIs, and every generator written in code | 29/80 single file; 19/80 "procedural / no assets" | The model owns every pixel. The same file works as the live player and as the render source, and a fix means editing and re-rendering. | zacxbt-944604 ("No external assets, libraries, or network requests"), alexalbert-274839 ("No downloaded meshes, textures or HDRIs"), aichrislee-938609 ("No images"), xanares-738984 ("One HTML page is both the live player and the render source"). Reinforces the render contract. |
| 2 | **A Banned list of the model's default effects** | 21/80 | It blocks the effect salad models fall back on. The weakest prompts do the opposite and list every effect they want (lukasersil-726495). | twoclipping-000267 bans "shockwave rings, particle bursts, RGB split, camera shake, lens flares, neon glows, grid floors… bouncy easing". twoclipping-496100 bans "crossfades, blur-ins… holds longer than 1s, anything that looks like a template". gdgtify bans "rockets, astronaut illustrations, starfield wallpaper". Missing from our template. |
| 3 | **An explicit interaction mode**: either "ask me for the inputs (with defaults)" or "do not ask, just build" | about 16 ask-first, 5 no-ask | Either way, the agent does not stall or guess at the wrong moment. | Ask-first: twoclipping ×6, morse, flxrnc, ultimaxbt, rossaxbt ×2, tanabe, op7418 and froessell, with "If I skip any, use the defaults: …" in 4 of them. No-ask: aichrislee ×3 ("Do not ask me any questions. Just build it."), everestchris6 ("i'm away and won't answer questions… keep going until the video passes every check"). |
| 4 | **Explicit camera direction**: an angle range, a few named moves, a look-ahead, or rules against reversing | 21/80 | Without it the camera either sits still or wanders. | gdgtify uses only "pullback, roll, velocity match", each with a stated purpose. everestchris6 keeps the camera at 35 to 55° and never ends tight on a flat surface. ultimaxbt allows "one eased move per scene, never zoom in and out consecutively". The games put the camera at 50° (niegramotny) or 55 to 70° with look-ahead (froessell). |
| 5 | **Music as the timing skeleton**, with the audio measured rather than assumed | 16/80 use a beat grid or BPM; 7 to 9 run real analysis | Cuts, hits and UI events snap to real kicks, so the edit feels intentional. | Methods seen: numpy beat grid "calibrate[d] to the real kick hits" (twoclipping-000267), a JSON beat map of kick, snare and hat onsets (xanares), faster-whisper word timestamps (twoclipping-041659), Demucs stems plus mlx_whisper (okazaky-084783), S3M analysis (gandamu), and dance hip height time-warped so each dip lands within ±0.5 frame of the kick (oab10don-457273). Sound placement: "its measured peak, not its file start, lands on the event" (5+). |
| 6 | **A deterministic seek(t) function, rendered headlessly and encoded with ffmpeg** | seek/frame API 11/80; headless capture 11/80; ffmpeg 14/80; 30/703 use `seek(` but only 1/703 `renderAt` | This is the render contract, and the community names it `seek(t)`. | See the additions table below. |
| 7 | **Preview gates before the full render**: storyboard or beat map before code, then probe stills | 13/80 storyboard; 14/80 probe frames | Problems are fixed while they are still cheap. The human approves the plan, not the final file. | "show me the beat map and 4 stills (open, glass, stage, wall) before you write the full film" (twoclipping-496100). Other gates: "8 stills before you render" (twoclipping-041659), "one frame per beat" (morse), "check 5 frames around every beat" (flxrnc), "probe 20 or more frames" (twoclipping-000267), frames at 0, 3, 5, 7.5, 10.5, 13, 16 and 19 s (gdgtify), and a Japanese script approved before building (tanabe). |
| 8 | **Seamless loop, last frame equals first** | 15/80 | Loops play natively on social feeds. The requirement also forces every motion to be periodic. | "Make the last frame identical to the first, cursor position and speed included" (morse). The cursor jump at the wrap is fixed with `t - 14*floor(t/14)` (flxrnc). "One changed pixel means some motion isn't periodic" (0xkarmi seam check). |
| 9 | **Subframe motion blur** | 9/80 | It turns a code render into something that reads as filmed. | 3 subframes at t−1/240, t and t+1/240 (twoclipping-000267). 4 subframes (morse, flxrnc), 8 (ultimaxbt, twoclipping-041659), 16 samples per pixel offline (xanares). gdgtify adds a limit: blur "may affect trailing geometry, never the active text". |
| 10 | **Motion given as numbers, not adjectives** | 8/80 | The output becomes reproducible and tunable. | "Use hex codes, seconds, damping ratios and pixel sizes instead of adjectives" (flxrnc). Shape springs at damping 0.72 with a 0.35 s settle, the camera at 1.0 with 0.6 s, so "the camera… settles slower than the shape". Cursor under 65 px/frame. Every morph 0.8 s on cubic-bezier(.45,0,.15,1), with the camera riding the same curve (twoclipping-762046). GSAP timings of 280, 220 and 160 ms with a 60 ms stagger (fleyta88). |
| 11 | **One continuous take, built from shared elements** | 7/80, plus everestchris6's principles 1 and 2 | Continuity reads as craft. Fades and cuts read as a template. | "Every scene is made out of the previous one: nothing fades, blurs or cuts" (twoclipping-496100). One orange dot connects every scene (rossaxbt-707651). "carried objects land on exactly the same pixels on both sides of a cut" (everestchris6). "the lime flood carries a copy of the bubble's words" (ultimaxbt). |
| 12 | **One source of truth for derived visuals** | 7/80 | Things that should match cannot drift apart. | "Draw the graph from the same spring function that moves the dot" (rossaxbt-707651). One stained-glass pattern drives the window, the light shafts and the floor projection (agioyaz-986461). The adder's answer is read from the toggles, with no JS arithmetic (godsboy-150194). One timeline drives the music and the hands that hit the sounding keys (kopert0x-098349, 0xcodez-474136). The image only supplies tile colours (tanabe). A sourced fact file drives every building (alexalbert). **New compared with the article.** |
| 13 | **A gotchas section of hard-won browser bugs** | 7/80 (19/703) | It carries expert debugging knowledge into the first attempt. | See §3 and §4. Examples: preserve-3d with opacity flattens; backdrop-filter url() misreads displacement maps; python http.server can't range-seek video; a child with `visibility: visible` shows through a hidden parent. |
| 14 | **Narrative of staged construction**: lines, then massing, then detail, then finished | about 8 (some outside the 80) | A cheap, legible arc for 3D that shows how something is built. | cryptowluha-060792 (four stages), shunshu (pencil line drawing, then colour, then gold leaf), mrkindey and techartist-021472 (foundation, skeleton, systems, envelope, finished), tanabe (tiles assemble outward), juancarlos17626-429530 (pieces fly in and assemble), agioyaz (blocks seal the window, then fall away). |
| 15 | **Interactive anatomy template**: orbit and zoom, an Explode button, hover labels | 7/80 | One reusable recipe for any mechanism, and it records well. | aichrislee-938609 (Saturn V), -476025 (watch), -922082 (V8). mrkindey adds X-ray mode, a section-plane cut and a dusk switch. theparuchh scrolls to disassemble the watch "while it keeps running". |
| 16 | **A built-in DEMO or autoplay path for recording** | 8/80 | Playable pieces become reproducible videos. | "A DEMO button runs 5+6, then 9+7, then 15+15… so it can be screen-recorded without touching anything" (godsboy). op7418: "one click plays it all the way through" (translated). demitiyageekzen has in-page recording. |
| 17 | **Synthesized audio** (Web Audio or numpy) | 11/80 | Zero assets and exact sync. | Karplus-Strong guzheng with slides and vibrato (demitiyageekzen). A piano with harmonics, hammer noise and reverb (0xcodez). numpy kick, snare, bass and synth (oab10don). Init on first click plus a mute toggle (op7418). **Contradicts the article in part:** see the end of §1. |
| 18 | **Facts only, from a real source** | 5/80 | No invented numbers or claims. | "every number and label on screen comes from the recordings" (bilimfili1). A source file with a confidence level for every fact (alexalbert). A "facts file… the only source" (everestchris6). "do not present invented mission data" (gdgtify). |
| 19 | **A fresh-critic or parallel sub-agent loop** | 3/80 (9/703 mention "critic") | It separates building from judging and parallelizes scenes. | everestchris6: "the builder never judges its own work". okazaky: "4 parallel Opus sub-agents write scene programs". aayush4soni ran sub-agents with 185 unit and 56 browser tests over two days. |

**Additions to our render contract that the article does not have**
- **seek(t) as the main entry point:** make it async so it can await image decodes and video `seeked` events. It must pause playback and render correctly when called out of order. Also expose `window.ready` and `window.frame(n)` for n = 0…1199 at n/60, and render t = end as the held final frame (gdgtify).
- **Footage:** re-encode all-intra (`ffmpeg -g 1`) and load it as a blob URL, or extract it to 30 fps JPEG sequences (twoclipping-496100 and -000267).
- **Bundling:** use npm plus esbuild to produce one file (tanabe).
- **Checking for flicker:** scan the frame-difference series for "single-frame pops (frame-difference spikes 3x their neighbours)" (twoclipping-496100).
- **Smoke test:** "six yes/no gates before a human looks", then a seam check that diffs frame 0 against frame N (0xkarmi).

**Where these sources contradict or refine the article**
- **Sound.** The most-copied template asks for downloaded, licensed SFX, "never synthesized", each placed by its measured peak (twoclipping-496100, ultimaxbt). everestchris6 likewise prefers "clean library music and sound effects over generated ones". Synthesis appears where no assets are allowed. The skill should support both modes and align SFX by measured peak, which refines "hits 1 frame after picture".
- **Loudness.** -14 LUFS in 6 prompts; tanabe uses -16.
- **Holds.** "Never parked" needs a carve-out. gdgtify holds the final 1.2 s completely still, and skillry's Claude Motion guide says "hold the last frame for two seconds". everestchris6 caps frozen screen at about 1 s per 30 s, with no still stretch over about 0.5 s. twoclipping-041659 keeps the camera pushing through text holds. Reconcile it as: the camera drifts during holds, and the final hold is allowed but measured.
- **Material numbers.** No 3D prompt in scope gives roughness, F0 or clearcoat values. Lights are described in words, such as "a soft key light from one side and a rim light behind", or one hard sun at top-left. Our numeric materials remain an edge, not community practice.

---

## 2. Prompt structure patterns

1. **XML director template** (twoclipping family; 28/703 use `<direction>` or `<build>`). The sections are `<inputs>` (ask for these, or use the defaults), `<direction>` (look, plus the Banned list), `<structure>` (beat by beat, "something happens on every beat"), `<build>` (a numbered technical recipe), `<gotchas>` and `<start>` (ask, then show the storyboard or beat map and stills, then write code). This maps directly onto our GOAL / LOOK / MOTION / SHOTS / BANNED / QA template. Worth adding: a `<gotchas>` block and a `<start>` gating block.
2. **Autonomous studio brief** (everestchris6-399895). The sections are `<role>`, `<brief>` (placeholders, a facts file, references), `<kit>` ("clone and read SKILL.md first… its rules… override your defaults"), `<setup>` ("render a 5 second test first"), `<study_the_references>`, `<motion_principles>` (8 rules), `<storyboard>`, `<build>`, `<3d>`, `<audio>`, `<critic_loop>` and `<quality_bar>`. This is the closest existing analogue to a Claude Code skill.
3. **PRD or game design document with gated milestones** (froessell-562325, niegramotny-197521). The parts are vision, design principles, MVP scope and out-of-scope list, systems, tunable variables, architecture tree, performance target, and milestones with success criteria. froessell's first milestone ends with "Do not continue until it does". niegramotny ends with acceptance criteria plus Vitest tests and "After each stage run `npm run build`".
4. **Bracketed `【section】` spec** (op7418 in Chinese, agioyaz in English and Japanese, tanabe with Japanese `#` headings). The parts are world and style, then the subject ("build it as true 3D"), then choreography phases. op7418 has "five phases, none may be missing" (translated), plus lighting rules, materials and UI, animation principles, audio and engineering. It closes with a **pre-delivery self-check**: screenshot each key moment and answer fixed questions. Is the hero blocked? Blown out to white? Stray outline lines? Small text legible? Anything still shaking after the settle? It ends by asking for a report of each phase's duration and which parameters tune intensity.
5. **Timecoded storyboard plus a central visual rule** (gdgtify-989608, agioyaz). The parts are exact display text, hex palette, one governing rule ("The baseline of the sentence is a trajectory"), second ranges, choreography constraints (minimum 64 px reading height, no ornamental travel before the reading hold ends), implementation, and a quality gate at fixed timestamps.
6. **Capitalized technical spec** (zacxbt-944604). RENDERING / CHARACTER / ANIMATION / SCENE / QUALITY BAR, all with hard numbers.
7. **Interactive-object one-pager** (aichrislee ×3). The parts are the subject, then "Make it look real:" followed by a parts list, then the moving parts, then controls, Explode, hover, and finally "No images. Do not ask me any questions. Just build it." It is short, but the parts list makes it specific.
8. **Pipeline as numbered steps** (okazaky-084783, oab10don, xanares "Sync" and "Tech"). These spell out the toolchain, such as Suno, Demucs, whisper, storyboard, sub-agents, contact sheet, render and LUFS.
9. **Batch micro-briefs** (nft-chen-068069). Fifteen one-line briefs of style × topic × duration × payoff line, for example a 10 s "3Blue1Brown-style" circle area that ends frozen on πr². This makes a good library of seeds.
10. **Iteration instructions.** "fix the biggest problem first… keep a ledger of every round" (everestchris6). "patched until it passes the checks without rewriting everything" (fleyta88). "propose a plan and file structure, then implement in stages" (niegramotny). saltyaom needed "13 revisions". techartist-786274 meta-prompted: Opus listed ideas, the author picked one, and Opus wrote the build prompt.

---

## 3. 3D-specific craft

**Scene construction**
- **Code generators driven by data.** alexalbert builds reusable Blender-Python generators (Victorian facade, mansard roof, cable car…) and assembles the street from a sourced data file. 0xwast3 works in five stages: PARSE (parts list with real dimensions), MASS (quads only), RIG (pivots where the object bends), SKIN (materials per surface), PACK (named hierarchy).
- **Primitive, low-poly assembly.** BoxGeometry and CylinderGeometry with no models or textures (niegramotny). Real geometry for plank seams and rivets, "not painted black lines" (op7418).
- **Instancing at scale.** tanabe places about 190k tiles (576×324) as instances, varying position, orientation, thickness, bevel and colour per tile, with about 12 materials assigned by luminance and saturation. mrkindey uses instanced olive trees "that cost almost nothing to render".
- **SDF and raymarching.** xanares uses "One WebGL2 fragment-shader raymarcher" for a Mandelbox that gains one fractal level per hit, then carves the title letters "from the same fractal… with the same light". demitiyageekzen computes the whole frame per pixel in WebGL2: sun and moon paths for a given latitude, procedural mackerel-sky clouds, and 9 summed wave sets for the reflections.
- **Simulations.** A Navier–Stokes smoke sim in WebGL2 (pagustafsson). Sand as a heightmap that the drag carves into "5 grooves and 6 ridges per stroke", with a low golden-hour sun so the grooves cast shadows (arixxbt). Metaball wax that rises, stretches and splits (juancarlos lava lamp). Soft-body dice in raw WebGPU/WGSL with a fallback card (spacyapps).
- **Newer stacks.** Three.js with TSL or WebGPU in 8/703 (cryptowluha, thebuggeddev, mrkindey, techartist). Raw WebGPU without three.js in 2/703.

**Materials, lighting and post**
- **Toon pipeline** (op7418). MeshToonMaterial with a 3 to 4 step gradient map, and three lights: key, sky, and a rim light in the tier colour.
- **Outlines from a post-process.** op7418 detects edges from normal and depth buffers: thick silhouettes, thin seams, constant width, with 1.5× supersampling plus MSAA. Inverted-hull outlines are banned for their uneven width and broken corners. A gotcha: loosen the depth threshold and use normals for seams, or oblique faces get hatching artifacts. Another: hide other meshes when a backdrop appears, or the outline pass draws their edges onto it.
- **Glow placement.** The glow sits behind the subject and spills only at the edges. Additive flashes stay at or below 0.8 intensity, with no full-white frames. Light rays are 2 to 3 conic-gradient layers at different densities and speeds (op7418).
- **Product-shoot rules** (everestchris6). "a soft key light from one side and a rim light behind". The list also bans floating parts, gaps where parts meet, "flat black glass" and repeating textures. Labels are HTML positioned from the 3D scene every frame, never text inside 3D. Measure the rendered background pixel and adjust until it matches the brand colour. Motion that mimics a real product is measured from real footage frame by frame.
- **Lighting as storytelling.** agioyaz keeps the first half cold and achromatic, then switches to jewel-coloured light; the floor projection reflects exactly which holes are open. tanabe uses one hard sun at top-left, a plaster floor, a defocused red chalk line, and a homemade bokeh depth of field whose aperture starts wide and ends narrow.
- **A path-traced look list for a raymarcher** (xanares). Soft shadows, AO, glossy reflections, fog with light shafts, DOF, motion blur, bloom. Kicks pulse the light and hats add surface detail.

**Camera language**
- **Elevation.** 35 to 55° for product and architecture work, never straight down on a large surface (everestchris6). Games use about 50° (niegramotny) or 55 to 70° (froessell), with look-ahead, pulling back at speed and closing in at low speed.
- **Moves.** Only three camera moves, each with a purpose, and the active phrase counter-rotates during a 70° roll so it stays readable (gdgtify). The camera follows "the busiest part of the machine" (godsboy). It spirals up through light shafts to a top-down reveal (agioyaz). Constant handheld float plus a slow push in every scene (twoclipping-041659).
- **Overhead-camera gotcha** (tanabe). Never place the camera exactly overhead, or the view rotates 90°. Bring velocity to zero at stops, or interpolation overshoot flips it.
- **One camera rig.** A single container transform keyed by [time, zoom, x, y], with zoom interpolated in log space (ultimaxbt).

**Physics and determinism in 3D**
- "Use no accumulated physics or runtime randomness" (gdgtify). "You may script motion along paths, but every toggle flip must be caused by a marble arriving at it" (godsboy). Both describe kinematics that only look like physics, as pure functions of t.
- Step time in exact 1/30 s increments when exporting (agioyaz). Test determinism by rendering the same frame twice and comparing pixels (aayush4soni).
- Separate live from offline quality: 60 fps live, 16 samples per pixel offline (xanares).
- Fall through a head: mask the ring scene with the head scaled about a point on a cubed curve. The inner ring zooms less than the head, so it reads as depth (twoclipping-041659).

**Performance budgets**
- About 12 active vehicles, about 100 debris pieces, simple shadows (froessell). Zero allocation in the loop with pooled particles (zacxbt). Bake sprites and glyphs once to offscreen canvases (twoclipping-041659, gdgtify).
- Compute the heat effect at quarter resolution through a 256-step LUT, then cut it with the full-resolution mask (twoclipping-041659).
- Canvas textures at least 1.5× their largest displayed size (op7418). "60 fps… no console errors" (godsboy). The first open must show a finished idle frame, never a blank one (op7418).

---

## 4. Interactive and game craft

**Input**
- **Steering.** Relative drag steering with automatic acceleration, plus a hold-left/right variant to compare on a real phone. froessell later added a joystick: "I moved away from this after testing it".
- **Shared control interface.** One interface (throttle, brake, steer, boost) so the player and the AI drive the same Vehicle class (niegramotny).
- **Direct manipulation for recorded UI.** While the cursor holds a value, the value follows the cursor; on release it springs back from wherever it was. Aim the cursor at where the target will be when it lands (morse, flxrnc).

**Game feel and juice**
- **Collision stack** (froessell). "IMPACT → physics impulse → debris → sparks → smoke → camera shake → hit stop → sound → score popup". Hit stop is 50 to 100 ms. Shake scales with severity: tiny for light hits, strong and short for heavy ones, and zoom impulse plus shake for pileups. The rule is "Don't overdo continuous shaking". Game over brings brief slow motion and a restart in under 2 s.
- **Reward-reveal choreography** (op7418). Five phases: ready, level-up, charge (about 1 s of shake building, light leaking through seams, particles pulled inward, rising pitch), burst, reveal and settle. Coins fly along Bézier paths to the balance counter, which bumps on each arrival. Confetti is used once, at the climax.
- **Pixel-art feel** (zacxbt). Animate pose parameters smoothly, quantize them to the grid, and step at an 8 to 12 fps feel inside a 60 fps loop, with a 1 to 2 px screen shake.
- **AI as a weapon** (froessell). Police aim at "playerPosition + playerVelocity * predictionTime" with deliberately poor avoidance ("aggressive, predictable and slightly stupid").
- **Racing rules** (niegramotny). Light rubber-banding, boost used sensibly (not before sharp corners or on ice), and a failsafe that returns a vehicle stuck for more than 4 s to the last checkpoint.
- **Character differences** (niegramotny). Data-driven vehicles with deliberately different personalities, balanced against each other: "The handling differences must be clearly noticeable".

**UI and HUD**
- Minimal HUD with edge indicators for off-screen threats (froessell). A boost meter styled as a battery that shifts red, then yellow, then green and pulses at 100% (niegramotny).
- Don't cram small numbers onto cards; show them in the reveal panel with rolling counters (op7418).
- A mute toggle, with audio started on the first click. Honour `prefers-reduced-motion` with no shake and fewer particles (op7418).

**State machines and robustness**
- IDLE → CHARGE → CAST → RECOVER (zacxbt). Ignore clicks while an animation plays (op7418).
- op7418 gotcha: cancel and zero looping tweens on state change. Otherwise they finish a frame late and overwrite the reset.
- Fixed 60 Hz timestep with rAF rendering (zacxbt, niegramotny).
- Track as data: a centreline spline, width and zones generate the road mesh and the AI waypoints (niegramotny).

**Turning a playable demo into a video**
- **A deterministic demo path.** A DEMO button with scripted inputs (godsboy). A one-click full playthrough (op7418). A free-view mode with a timeline scrub and in-page recording (demitiyageekzen). `?t=90` to jump to any moment (0xcodez). The design target can be the recording itself: "look good in a square 1080x1080 recording" (godsboy).
- **"A real-time simulation, not a slideshow"** (egeberkina-949521). The video should look like someone exploring a live sim.
- **Recording real use.** Record each feature being used in the simulator, give each feature at least 2.5 s on screen, and keep text clear of the TikTok and Instagram interface (bilimfili1-459762).
- **Gap to note (my inference).** A fixed-timestep simulation is stateful, so it does not satisfy seek(t). For video, either replay the scripted DEMO input from t = 0 at a fixed dt in the capture loop, or make the motion kinematic, as godsboy and gdgtify do.

---

## 5. skillry.dev findings

**Gallery** (`/ai-videos/opus-5-5`)
- 418 remakes: Motion 229, Explainers 68, 3D 56, Games 65. There is no sorting by popularity and no view counts, and prompts are "free to copy… no account needed".
- The only methodology statement is in the FAQ: Skillry "recreated each video with Claude Opus 5.5 from the prompt the creator shared".
- The five remake pages I opened (heyiamnick-119558, twoclipping-496100, froessell-562325, alexalbert-274839, gandamu-ml-220530) disclose nothing about the process: no model settings, tools, iteration count or render time. Every page upsells four skills ("Install one of these Skills, then ask your agent").
- Durations usually match the original (0:29/0:29, 0:59/0:59, 0:08/0:08), but gandamu's 6:23 demo was remade as 1:00.
- **Inference from the README "Remake built with" tags:** remakes are rebuilt in browser stacks even when the prompt targets native tools. Blender became Three.js·GLSL·Canvas (alexalbert). Unity became Three.js·Canvas·Physics·Playable (froessell). C++/OpenGL became Three.js·GLSL·Canvas·Web Audio (gandamu). Raylib-cs became Canvas·Web Audio·Playable (nolit64). This supports keeping our skill browser-only.

**Guides**
- **claude-motion.** Claude Motion is a Team and Enterprise beta. Its four steps are: start (/motion or Output → Motion), add content, "edit by asking", export MP4. The tips: one idea per animation, use exact numbers and labels ("The animation uses exactly what you provide"), state length, aspect and light or dark background, name the audience and "the one change the viewer should notice", and "hold the last frame for two seconds". There is no QA checklist.
- **remotion-vs-hyperframes.**
  - Remotion: React, each frame a function of the current frame, source-available, free for teams of up to 3 people, official agent skills at remotion-dev/skills. Best for many data-driven variants.
  - HyperFrames: HeyGen's Apache-2.0 tool. Compositions are plain HTML with data attributes, rendered to deterministic MP4 by a CLI, with optional Lambda rendering. Best for design-led launch films. The page gives no seek or determinism rules.
  - Advice: pick the framework the team knows. Claude can use ffmpeg to trim and join, but neither tool replaces an editor for footage-heavy work.
- **claude-motion-alternatives.** The page is vendor-biased.
  - LaunchMotion has 208 scenes as skills. The agent "picks a scene per beat, rewrites text… renders each scene in one look, and joins them". Each scene is its own editable project, so only the changed scene is re-rendered.
  - Its dependencies are Node, `npx hyperframes` and FFmpeg, with output up to 4K.
  - Troubleshooting: for clipped text, "shorten the line or use the smaller title size".
  - Prompting tip: name the beats (hook, demo, proof, CTA) plus the exact text, numbers and resolution.
  - It compares Jitter, Canva, After Effects, Runway and claudemotion.design.

**Skills**
- **The list.** The page shows 24 of 358 skills. The families are CreatorMotion (122+ effects), LaunchMotion (208 scenes), one-off HyperFrames films, and "X Style" brand imitations (Manus, Linear, Notion, Cue). HyperFrames is the common engine, and the page never mentions Remotion.
- **Common anatomy**, from what is visible:
  - Named input slots plus brand tokens. The velocity sting asks for "a ground, an ink, one accent, and a hairline".
  - A bundled generator CLI: `--out --data --media --images --matte --zh-font --resolution landscape-4k`.
  - `references/image-policy.md` and an included "motion specification".
  - Semantic colour tokens and 4 named palettes.
  - Fonts bundled locally: Inter, Noto Sans SC, Smiley Sans, and IBM Plex Mono for measurements.
  - A Prepare / Generate / Refine workflow: change content at the input and motion in the effect source, rebuild, "run HyperFrames checks", then render.
  - Review "the beginning, the key change, and the settled state".
  - "Good fit" and "Not for" scope lists.
  - Requirements: Node 22+, HyperFrames CLI 0.8.30, FFmpeg.
- **Velocity-Matched UI Sting** (986 installs, $4.99). A 10 to 13 s piece with about seven slots (lockup, entry surface, number, navigation, one action, endcard). Every cut is velocity-matched so the piece reads as one camera move. It uses "one ease family for every arrival, with its mirror… for every exit", nothing sits still at a cut, and a **seam ledger** records each cut's axis and direction so rebranding doesn't break the motion.
- **Living-Halftone Canvas Film** ($4.99). 1920×1080, 20 to 30 s. One dot-raster canvas carries the whole film. The technique is **lead-by-a-beat**: the background moves a beat before every cut, and the canvas move is larger than the foreground move. The page does not give the numbers. The storyboard has a column for what the canvas does.
- **Plush Crew Launch Video** (free, 196 installs). It takes a product URL, reads the site and "checks each claim against it", matches the crew's colours to the brand, and outputs a 40 s video at 4K or 1080p in English, Chinese or both. Capture uses playwright-core with Chrome. Music comes from a provider, and the skill asks for approval before paid submission. It includes a QA script.
- **Title Takeover and Action Checklist** ($4.99 each). Presenter matte via HyperFrames `remove-background`. The checklist completes at timestamps you supply and stays synced to the screen recording.
- **Paywalled or not visible:**
  - Pricing: $4.99 per skill, $9.99/month, $79/year, $169 lifetime.
  - The install.md, even for the free skill, requires a Skillry account plus browser authorization through `npx skillry-cli@latest install <slug> --agent claude-code`.
  - Hidden: the SKILL.md text, motion specs, timing numbers (including the lead-by-a-beat offsets), scripts, FAQ answers and reviews.

**Worth adopting**
- The seam ledger.
- Lead-by-a-beat.
- One ease family for arrivals and its mirror for exits.
- Slots plus four brand tokens.
- Content in a data JSON, motion in the effect source.
- One project per scene, re-rendering only the scene that changed.
- Claim-checking against the source.
- A three-moment review (start, key change, settled).
- Asking before any paid API spend (tanabe asks the same before ElevenLabs credits).
- A "Not for" list in the skill description.
- Bundled CJK fonts.

---

## 6. Exemplars for the reference library

| # | Slug | Category | Why | What to steal |
|---|---|---|---|---|
| 1 | twoclipping-496100 | 3d (actually a 2D UI film) | The XML director template at full strength; the source of many copies | The `<start>` gate (beat map plus 4 stills), the liquid-glass recipe (cloned scene, feImage SDF, 3 feDisplacementMaps for chromatic edges), goo from blur plus alpha threshold, the frame-diff pop scan, and the gotchas |
| 2 | everestchris6-399895 | 3d | The most complete agent workflow (truncated at the end) | The critic loop with a fresh critic and a ledger, reference study by frame-difference and contact sheets, a measured quality bar (≤1 s frozen per 30 s, 4.5:1 contrast), the `<3d>` rules, and 12 to 15 compositions per 30 s at 1.4 to 3.5 s each |
| 3 | op7418-814408 | interactive | The best true-3D craft spec (Chinese) | The normal-plus-depth outline pass, toon ramp with 3 lights, five-phase reveal, soft-light rules, state-machine and tween-cancel gotchas, self-check screenshot questions, and a report of the tunable parameters |
| 4 | gdgtify-989608 | 3d | A timecoded storyboard governed by one central visual rule | Reading holds before ornament, 3 camera moves each with a purpose, analytic curves with arc-length sampling, the seek/ready/frame(n) API, and a quality gate at fixed timestamps |
| 5 | froessell-562325 | interactive | A game PRD with real game-feel doctrine | The juice stack with 50 to 100 ms hit stop, interception AI, tunable variables, and milestones with success criteria ("Do not continue until it does") |
| 6 | niegramotny-197521 | interactive | An engineering-grade build brief | Track and vehicles as data, a shared control interface, a stuck failsafe, a staged workflow with build checks, Vitest and acceptance criteria |
| 7 | zacxbt-944604 | interactive | A compact, all-numbers sprite spec | 128×96 logical resolution with integer scaling, a 24-colour palette, quantized pose at an 8 to 12 fps feel, a state machine, and pooled zero-alloc particles |
| 8 | godsboy7777-150194 | interactive | "The mechanism is the computer", the honesty rule | The DEMO button for recording, numbered hard rules, "Output only the complete HTML file", and the 1080² recording target |
| 9 | tanabe-fragm-322001 | 3d | 190k-instance reveal ad (Japanese) | The camera gotchas, flood-fill background colour for text tiles, colour-matching the final frame to the reference, SFX that quiet with distance and merge into "rain", and script approval first |
| 10 | xanares-738984 | 3d | A demoscene raymarcher cut to the beat | The JSON onset map mapped to parameters, live vs offline sample counts, one page as both player and renderer, and contact sheets |
| 11 | aichrislee-938609 | interactive | A reusable anatomy template (also -476025, -922082) | Parts list, Explode, hover line and "Do not ask me any questions" |
| 12 | twoclipping-041659 | interactive | A word-timing-driven film | faster-whisper word timestamps, the distance-transform heat camera, the handoff rule ("the last frame of one scene is the first frame of the next"), and the pixel-morph cell pairing |

Honourable mentions: morse-369333 (springs summed per target change, edges on separate springs), agioyaz-986461 (one pattern drives all the light), ultimaxbt-549714 (log-space zoom), flxrnc-251921 (numbers instead of adjectives).

---

## 7. Anti-patterns

- **Superlatives instead of direction.** "Pixar-level quality" (anilraok), "Push your creativity to the limit. Go all out" (airobertdaily), "You fail if the video does not get at least 100 likes" (syntheticbeef), a stack of celebrity-expert roles (kewai386772). These give no look, timing or bans.
- **Effect inventories.** lukasersil asks for "kinetic typography… fluid simulations, particles, distortion…" all at once. Strong prompts ban effects and pick one idea per shot.
- **No subject, or no scale.** "Show me what goes on inside an AI data centre." (mdaman010-111079), "navigate in a pagoda in 3D" (buildfastwithai). A 2-minute history told in one sentence (michaelzsguo). Some of these went viral because the model filled the gaps, but none of them can be taught.
- **Scope that can't be recorded or shipped.** Multiplayer with proximity chat and destructible environments (ved-cj). A multiplayer X-wing squad (0xchuckstock). "Build a MapleStory clone" (nolit64). By the tags, the remakes shrank these to single-player canvas demos.
- **Native-tool lock-in.** Blender, Unity, C++/OpenGL and Raylib prompts don't fit the render contract, and every remake moved them to the browser.
- **Interactivity with no recording path.** A playable piece needs a DEMO or autoplay mode, or it can't become a reproducible video.
- **Mixed deliverables.** anirockshady combines a 3D animation with "discuss… also list major use cases". redpersongpt is 10 phases of marketing strategy, 12 ad concepts and copy banks, and the video is incidental. Its "inspect the real product first" phase is the part worth keeping.
- **Post text pasted as a prompt.** Outcome lists like "Built a golden-hour manor…" (thusatharan-433543) describe the result without directing it.
- **Unadapted copies.** raphaelaubryy duplicates twoclipping-000267 verbatim, which signals the template's value but adds nothing.
- **Asking for everything native and long without gates.** The 3:47 Middle-earth journey (mdaman010-207866 and -610173) is a feature list with no storyboard, preview gate or QA.
