---
name: motion-design
description: Build motion design in code for video and the web. Takes a director prompt (.director.md) from the motion-director skill or a direct request and builds short animations and loops, 30 and 60 s animated ads with cutdowns and aspect versions, launch films, explainers, logo stings, kinetic type, 3D product shots and GIF or MP4 for social; website and UI motion inside real codebases (Next.js and React with motion/react, GSAP, Lenis, three.js, R3F, vanilla) such as load intros, scroll scenes, page transitions, loaders and micro-interactions; and dual-mode pieces that ship as a site effect and a video. Use it whenever something should move, even when nobody says motion design, including transitions, hover or scroll effects, springs, easing and Remotion or GSAP timelines. It runs a frame-exact render lab and a motion library at C:\Users\alikh\Desktop\Vibecoding\motion-design; check the library first and save finished pieces to its gallery. Not for static images or AI video-generation models.
---

# Motion design

Code paints the pixels. Every frame is a pure function of time, every adjective becomes a number, and nothing is finished until the frames have been looked at. This skill builds what a director prompt describes, in three tracks (video, web, both), backed by a library on this machine that grows with every piece.

The model's defaults are the generic look: dark navy, purple gradients, glow, particles, everything fading up at once. Each number in a director prompt is a decision taken back from those defaults. That is the whole craft.

## The library: check it first, save to it last

**Path:** `C:\Users\alikh\Desktop\Vibecoding\motion-design` (Git Bash: `/c/Users/alikh/Desktop/Vibecoding/motion-design`). If `MOTION_DESIGN_HOME` is set, use that. Below, `$LIB` means this folder: in Git Bash run `LIB=/c/Users/alikh/Desktop/Vibecoding/motion-design` once per command line; in PowerShell write the full path (`$LIB` is undefined there).

| Folder | What is there |
|---|---|
| `CATALOG.md` | Index of every template, saved piece and directed prompt. Read it first on any motion task. |
| `templates/` | Start points, each with a BRIEF comment, a TOKENS block and the inline player: `ui-morph-seek`, `ad-scenes`, `kinetic-type-css`, `halftone-canvas`, `three-studio`, `motion-sequence`, `motion-ui`, `motion-react`, `dual-mode` |
| `gallery/` | Finished pieces: code, `prompt.md` (the director prompt with its build log), `PROCESS.md`, poster, contact sheet, `piece.json` |
| `prompts/` | The contract both skills read: `director-prompt.md` (the format), `always-web.md` (the web floor), `ban-list.md`, `directed/` (one director prompt per piece); plus exemplars, follow-ups and the one-screen brief |
| `lab/` | The toolchain (Node + Playwright + ffmpeg, installed): status, heavy, render, encode, stills, sheet, onion, compare, graph, probe, audit, perf, score, lint-director, save-piece, clean |
| `kit/` | `motion-tokens.js` (easing, closed-form springs, beats, seeded noise), `player.js` (preview HUD + `?t=` freeze), `score.js` (synthesized sound) |
| `skills/` | A mirror of this skill and motion-director, written by `lab/sync-skills.mjs` before every push. Edit the installed copies under `~/.claude/skills/`; they are the source of truth. |
| `reference/`, `vendor/` | Research behind both skills; Motion 14.6.0 UMD build for offline use |
| `index.html` | Visual browser of templates and gallery (open in Chrome) |

**At the start** of a motion task: read `$LIB/CATALOG.md`, open the closest gallery piece or template, and reuse its structure and numbers. When the genre matches an exemplar in `$LIB/prompts/exemplars/README.md`, read that prompt too.

**At the end**, save to the gallery ("Save to the gallery" below). Also save good parts built along the way inside a bigger project (a hover effect, a transition, a loader): the next piece starts ahead.

If the library folder does not exist (another machine, or claude.ai), work from the references in this skill; they hold every snippet you need. Offer to set the library up (`references/lab.md`, "Bootstrap").

## Step 0. Input: a director prompt

Every build starts from a director prompt: one markdown file per piece at `$LIB/prompts/directed/<yyyy-mm-dd>-<slug>.director.md`, written by the motion-director skill, edited by Gleb in Part A, built here, and saved as the gallery entry's `prompt.md`. The format is `$LIB/prompts/director-prompt.md`; read its sections 7 to 9 once per session.

**A `.director.md` was given.** Read it in this order: the header (TYPE, STATUS, MODE), the newest Revisions line, all of Part A, all of Part B, then Part C when resuming. It replaces the brief: write the template's TOKENS from B2 and B3 and its SCENES or component specs from B4, so no number is typed twice. Set STATUS to `building`. A GATED prompt Gleb has not approved (he was away) goes from `draft` to `building` at the build start and to `approved` only with his words at the gate, logged in C1.

| Binding: change only through Gleb (a C3 row marked "Needs Gleb") | Direction: tune it and report each change in C3 |
|---|---|
| A2 goal, A3 output, A4 copy (L and D lines), A5 facts, A6 asset rules, B2 brand values, B5 sound mode and license, B6 versions and devices, B7 budget, B8 bans, B9 gate and checks | B1 concept, B2 template defaults, B3 motion tokens, B4 timing, B5 cue placement, B10 start point |

The builder adds no copy, facts, scenes or components the file does not name, keeps the gate in GATED mode, never passes `--force`, and runs one heavy job at a time. Copy and facts are Gleb's word and the gate is his checkpoint; the last two protect the machine ("Machine budget" below). When a section the TYPE requires is missing, fill it, log it in C2, and in GATED mode show it at the gate.

**No director prompt.** Run the motion-director skill first (Skill tool, `motion-director`) when the request is director-worthy: a ramble over about 100 words; an ad, launch film or explainer; a video over 10 s; a site hero, scroll scene, loader or page transition; any piece with copy or facts; or Gleb asks for a prompt. It asks at most three questions per batch, each with a default, and hands back the file path. Continue from that file.

When Gleb says "just build it" (or is away), or a small request will end up in the gallery, write a compact director prompt yourself so every gallery entry has a `prompt.md` in the one format. Copy the blank template from `director-prompt.md`; fill A1 with his words, A2 with one goal sentence, A3 to A5, A8 with the decisions you made; then Part B in numbers:

```
B2 LOOK:   3 to 5 hex colors on a paper or ink ground, one accent ("only on: ..."); per type role: family, weight, size, tracking
B3 MOTION: enter / exit / move as cubic-bezier; springs as zeta + Hz (or visualDuration + bounce); durations in frames or ms
B4 TIME:   s x fps = frames; loop yes/no; BPM (frames per beat = fps x 60 / BPM); SHOTS or COMPONENT blocks, one hero move each
B5 SOUND:  none / synthesized cues / licensed track.  B8: start from $LIB/prompts/ban-list.md.  B9: named stills + lab checks
```

Decide anything with a sensible default and state it in A8. Ask only for what you cannot know: exact copy, brand assets, product facts, whether sound is wanted, the deliverable. For 3D add MODEL (dimensions, bevels, what never changes) to B2 and CAMERA (fov, angles, moves with numbers) to B3. A tweak inside a codebase that will not be saved ("press scale 0.97") needs no prompt.

Check any prompt with `node "$LIB/lab/lint-director.mjs" <file>.director.md` (light, no browser): PASS/WARN/FAIL with line numbers for sections by TYPE, frame math, beats, holds, contrast, unbound adjectives and banned characters.

## Three tracks

| | **Video** (loops, ads, films, stings) | **Web** (live effects in a codebase) | **Both** (one dual-mode piece) |
|---|---|---|---|
| Clock | Time `t` you control; frames rendered offline | The real clock; responds to people | `renderAt(t)` in lab mode, an on-demand loop live, one `drawFrame` |
| Must be | Frame-exact, deterministic, seekable | Interruptible, fast, accessible, inside the `always-web.md` budgets | The site inside the web budgets; the film frame-exact |
| Start from | `ui-morph-seek`, `kinetic-type-css`, `halftone-canvas`, `three-studio`, `motion-sequence`, `ad-scenes` | The repo's own tokens and components; `motion-ui`, `motion-react` | `dual-mode`; `motion-react` with its cue bridge |
| Read | `directing.md`, `numbers.md`, `ads.md`, `engines.md`, `sound.md`, `lab.md` | `web-effects.md`, `motion-js.md`, `motion-react.md`, `numbers.md`, `always-web.md` | `web-effects.md` (dual-mode), `director-prompt.md` "BOTH: the bridge" |


### Video: pieces, loops, films

1. **Gate.** For pieces over about 10 s, pieces with locked copy, and every GATED prompt: show the beat map with computed frames and the named stills of a greybox build on one labeled sheet, then stop for Gleb. AUTONOMOUS prompts and "just build it" skip the stop and log the gate in C1.
   - **The greybox** is every scene laid out in the master aspect with its final copy, the key poses held at the named frames, and the cut points on their beats. Moves between poses may be linear or missing; no sound, grain or blur yet. It costs a fraction of the polished master, and a wrong layout or hold shows at the gate instead of after the polish.
   - **The beat map** lives in C1 (and in chat at the gate) as one table: `| Scene | Beats | Frames | Hero event (f) | Copy (ID, frames on screen, hold s / need s) |`. For `ad-scenes`, `probe.mjs piece.html --expr "AD.beatmap()" --query "cut=30"` prints every number in it.
2. **Pick the engine and copy a template.**

   | The piece | Engine | Template |
   |---|---|---|
   | UI demo, product film, one element morphing through states | Plain DOM/SVG with `renderAt(t)` | `ui-morph-seek` |
   | 30 or 60 s ad with cutdowns and aspects | DOM/SVG/Canvas scenes, SCENES and CUTS as data | `ad-scenes` |
   | Type-led loop under about 10 s, no JS needed | CSS `@keyframes` | `kinetic-type-css` |
   | Generative, halftone, particles-as-structure, data art | Canvas 2D | `halftone-canvas` |
   | Anything 3D, product shots, materials, light | three.js (pinned, importmap) | `three-studio` |
   | Timeline-heavy title cards, staggers, SVG drawing | Motion `animate()` sequence, manual timing | `motion-sequence` |
   | A series, data-driven variants, long films | Remotion | `engines.md` |
   | Designer-led HTML + GSAP compositions | HyperFrames or GSAP with seek | `engines.md` |

   Copy the template folder into the project (or a standalone folder), then edit its BRIEF comment and TOKENS block from B2 and B3 before anything else. Numbers live in TOKENS, so a retime is one edit.
3. **Build under the render contract.**

   ```
   One self-contained HTML file. Only the libraries the prompt names, pinned to an exact version.
   No network requests except fonts and those pinned libraries.
   window.MOTION = { width, height, fps, duration, loop, poster }  declares the canvas, timing and poster time.
   window.renderAt(t) draws exactly time t (seconds). seek(t) is accepted as an alias; it may be async.
   Every frame is a pure function of t: no Date.now, no timers, no unseeded Math.random, no CSS transitions,
     no state carried from the previous frame. Pure CSS/WAAPI animations need no renderAt: they are seeked.
   window.__ready = false while fonts/assets load, true when frame 0 can be drawn.
   Loops: render frames 0..N-1 only, and frame N-1 flows into frame 0 (whole cycles, matched velocity).
   Frame 0 is a finished composition (it is what shows while a GIF loads).
   ?gif=1 in the URL: drop per-frame grain, vignettes and soft gradients (GIF passes).
   Keep the inline player block (<!-- motion-kit:player --> ... <!-- /motion-kit:player -->): it gives the
     preview HUD, ?t=2.5 freeze, and stays idle under ?render=1. Refresh it with lab/inline-kit.mjs.
   ```

   Motion (the library) is frame-exact only under manual timing: `MotionGlobalConfig.useManualTiming = true; processFrame(0)` before any `animate()`, then `renderAt = t => { tl.time = t; processFrame(t * 1000) }`. Verified with 14.6.0; details and traps in `references/motion-render.md`.
4. **Review** 2 to 4 rounds ("Review: look, then fix" below).
5. **Sound** when B5 asks for it. Declare cues as data (`window.MOTION_SCORE`) and synthesize with `node "$LIB/lab/score.mjs" piece.html` (it writes `score.wav` and measures where every hit peaks), or place licensed SFX by their measured peak. The picture works muted first. Details: `references/sound.md`.
6. **Render and export.** Renders stream frames straight into ffmpeg, so only the MP4 touches the disk.

   ```bash
   node "$LIB/lab/status.mjs" --class heavy                     # before a heavy render: exit 0 green, 1 amber, 2 red
   node "$LIB/lab/render.mjs" piece.html --scale 0.5            # low-res preview pass (960x540 from 1080p), light
   node "$LIB/lab/render.mjs" piece.html                        # streamed MP4 -> out/piece/anim.mp4, prints an ETA
   node "$LIB/lab/render.mjs" piece.html --audio out/piece/score.wav    # mux + two-pass loudness, -14 LUFS / -1 dBTP
   node "$LIB/lab/render.mjs" piece.html --from 0 --to 299      # one scene -> seg_00000-00299.mp4 (re-render it alone)
   node "$LIB/lab/encode.mjs" out/piece --concat --audio out/piece/score.wav   # join segments, then mux the score
   node "$LIB/lab/encode.mjs" out/piece --loopcheck             # anim.mp4 three times back to back: watch the seam
   node "$LIB/lab/render.mjs" piece.html --gif --query gif=1 --fps 25 --gif-width 800   # GIF: its own pass
   ```

   `--gpu` for three.js/WebGL, `--scale 2` for crisp text, `--blur 4` for motion blur on finals: each makes the render heavy. MP4: H.264 High, yuv420p, faststart. GIF: one palette, 25 fps exact, 15 MB and 350 frames at most for X (grain alone can make a GIF 100x larger). Renders run 3 to 9 frames/s at 1080p, divided by N with `--blur N`; run long ones in the background. Segments, GIF mode, frames mode and platform specs: `references/lab.md`.
7. **Part C, then save** (sections below).

### Ads: 30 and 60 s with cutdowns and aspects

Full track: `references/ads.md` (SCENES and CUTS as data, `LAYOUT[aspect]`, safe areas, hooks, captions, VO, licensing log, deliverable specs).

1. Read the prompt; confirm canvas, fps, BPM and master aspect (9:16 for social by default) before frame 1.
2. Copy `ad-scenes`; TOKENS from B2 and B3, SCENES from the SHOTS table, CUTS from the deliverables, one `LAYOUT[aspect]` per version. Beat frames are computed from beat indices, so a BPM change retimes everything.
3. Gate: the greybox build (Video step 1), its beat map in C1 (`probe.mjs ad.html --expr "AD.beatmap()"` per cut) and the named stills on one labeled sheet (`stills.mjs ad.html --named page --sheet-only`). Stop in GATED mode.
4. Build the master. Review 2 to 4 rounds: audit, `sheet --count 15`, 5 frames around each key beat, `graph` on the carrier, `onion` on the hero landing; fix the 3 worst notes per round.
5. Sound: 30 s ads synthesize from `MOTION_SCORE` or place licensed SFX. 60 s ads use the licensed track A7 asks Gleb for, with the synthesized score as the fallback: synthesized scores hold up at 30 s and thin out over 60. With VO, word timestamps drive captions and cuts.
6. Checks: copy inside the safe area per aspect (`probe.mjs ad.html --expr "AD.extent()" --named page --query "aspect=<A>"`), contrast on the stills, a 2-sentence muted summary that matches A2, at most 3 flashes per second (`audit --flashes`).
7. A low-res pass of the whole master, then the final: streamed, by scene segments (`--from/--to`), joined with `encode --concat`. Motion blur on finals only.
8. Cutdowns from CUTS, then aspect versions, one at a time: 9:16, then 16:9, then 1:1. Each is a heavy render, and the lab lock queues them anyway.
9. Per deliverable: poster per aspect, contact sheet, `score.wav` (the `MOTION_SCORE` cue table in the source is the cue sheet for a later track swap), `.srt` when there is speech.
10. Part C, then save: code, prompt and PROCESS (the MP4s stay out of the gallery).

### Web: effects inside a real codebase

Full track: `references/web-effects.md` (module recipes, the `__fx` contract, step-down ladder, loaders, App Router transitions, live-page fixes).

1. Read the prompt and the repo: `package.json` (versions of next, react, motion, gsap, lenis, three, R3F), token files, existing motion components, copy rules in `CLAUDE.md`. Add no second animation library without an A8 line: two libraries fight over frames and both ship.
2. **Prototype standalone first** (the project's `qa/<piece>-proto/` or a scratch folder) under the render contract plus the live contract: one `drawFrame`, `renderAt(t)` for frame-exact stills, an on-demand live loop. This keeps the dev server out of the iteration loop; on the last site it was the biggest disk and RAM consumer.
3. Gate on named stills from the prototype (`stills --named`) at desk1536, desk1920 and phone390, plus `?reduced=1`.
4. Integrate into `src/` after approval. Dev server rules: `references/machine.md`.
5. Live QA on a production build, through `heavy.mjs` (`references/machine.md` has the sequence): the dev server once served truncated chunks that looked like hydration bugs. `perf.mjs` for timing (`--scroll`, `--device phone390 --throttle 4`, `--idle 5`); `audit --reduced --overflow` on the prototype.
6. Acceptance: the 14 tests in `$LIB/prompts/always-web.md` plus the prompt's overrides, one C5 line each ("not run" where no lab command exists yet), numbers into `perf.json`.
7. Save the standalone prototype as the gallery entry (it renders a poster and contact sheet), the integrated component files via `--also`, with prompt, PROCESS and `--perf perf.json`. Stop every server this run started.

### Both: one dual-mode piece

One piece serves the site and the film. The spine (goal per deliverable, concept, copy, facts, look and motion tokens, bans) is written once in the prompt; B4 holds COMPONENT blocks with LAB lines, the CUES table, FILM SHOTS and the FILM block.

- One `drawFrame(state)`. `renderAt(t)` maps t to intro, u, r or state through the LAB line and calls it in lab mode; an on-demand loop calls it live. Same pixels in stills, film and site.
- CUES live in one data file both deliverables import (`cues.ts` or JSON), so retiming the site retimes the film.
- Build order follows A3's primary deliverable. Site first (the usual case): the component with lab mode from day one, ship the site, then direct the film on the cue table. Film first (an ad with a deadline): build under the render contract, then wire the same tokens and cues to the live clock.
- Film-only moves (shake, white flashes) stay in the film. The 9:16 film is recomposed from the phone tier poses, because a crop of the 16:9 loses the copy column.
- QA both halves: the web acceptance tests on the site, the video review on the film. Save once with `--kind both`.

```
Render contract: window.MOTION = { width, height, fps, duration, loop, poster }; window.renderAt(t); window.__ready.
Live contract (optional): window.__fx = { frames, tier, step, ladder: [{t, why, rung, p75, pr, n}], layouts,
                                          stats(n) -> { dt: [], cpu: [], y: [] } }   // ring buffer of the last n frames
URL keys: ?render=1 (lab mode) ?t= ?u= ?r= ?tier=phone|still ?reduced=1 ?nostep=1 (freeze the ladder for QA stills)
Seek hooks for live components that are not pieces: window.__<name>Seek(t)
```

## Machine budget (16 GB RAM shared with Iris Xe, small SSD)

This laptop ran out of disk during a past site build: RAM filled, Windows grew the pagefile onto the SSD, and free space fell to 2.3 GB. Dev servers, builds and headless browsers from parallel agents did it together. So:

- **Before every heavy step** run `node "$LIB/lab/status.mjs" --class heavy` (exit 0 green, 1 amber, 2 red). Heavy lab tools also check for themselves.
- **Heavy:** `next build` and dev servers (through `heavy.mjs`), WebGL or three.js renders, stills and audits (`--gpu`), renders with `--blur`, `--scale 2` or over 30 s of 1080p, variants, `perf.mjs`, WebKit runs. **Light:** 2D stills, sheets and audits, 2D streamed renders of 30 s or less, encoding, `lint-director.mjs`, `status.mjs`, `clean.mjs` listing.
- **Floors** (`lab/lib/guard.mjs`; Gleb may move the heavy floors with `MOTION_MIN_DISK_GB` and `MOTION_MIN_RAM_GB`):

  | Signal | Light job needs | Heavy job needs | Amber at |
  |---|---|---|---|
  | Free disk C: | 8 GB | 12 GB | under 20 GB |
  | Free RAM | 1.0 GB | 2.0 GB | under 4 GB |
  | Commit headroom | | 5 GB | under 8 GB |
  | Pagefile on disk | | 14 GB at most (warns above 12) | over 10 GB |

- **One heavy job at a time, machine-wide.** Every lab browser takes the lock at `%LOCALAPPDATA%\motion-design-lab\heavy.lock`, so parallel agents queue behind each other; builds go through `heavy.mjs` so they queue too.
- **Never pass `--force`.** Only Gleb can, in chat; forced runs are logged.
- **Heavy refused while other sessions run.** Gleb often has other Claude Code sessions and Cowork open (Cowork's VM alone holds 4 GB of commit), so heavy is often red. That is expected: name what holds the memory, do every light part now (code, 2D, greybox stills, low-res previews), and ask Gleb to pause a session before the heavy final.
- **Long runs get the 10-minute ping.** Before anything that may pass 10 minutes (a long render, a batch, a workflow or several agents), run `node "$LIB/lab/watch.mjs"` once and read it, then start `node "$LIB/lab/watch.mjs" --every 10 --only <wf_ run ID>` with run_in_background (drop `--only` for plain subagents). It reads every subagent's transcript, lab beats and the machine, logs to `$LIB/out/pings.log`, costs nothing while healthy, and exits (waking you) only when a worker is quiet 10 minutes, a lab job died, memory or disk newly runs low, the pagefile grows 2 GB, disk drops 3 GB, or everything finished. On an alarm, investigate before anything else (the report names the worker, its last tool call, vitals, commit holders and long-running PIDs), fix only the stuck piece, then restart the watcher. Ask long-running subagents to report each step with `node "$LIB/lab/watch.mjs" beat "<name>" "<doing>" --next "<then>"`. Details: `references/machine.md` section 6.
- **Renders stream to MP4.** `--frames` only for a range you will inspect, as `--jpeg`, deleted after.
- **Review from contact sheets** (next section).
- **Next.js:** follow `references/machine.md` (one dev server per project, restart it above 3 GB, production QA on one build that is deleted after).
- **Stop and tell Gleb** when a red threshold is hit, disk drops over 3 GB in 10 minutes for no known reason, a job would keep over 2 GB of frames, the lock waits over 10 minutes, or a step would need `--force`. Name the biggest consumers and ask; his apps (Edge, VS Code, Word, Claude Desktop) are his to close. Shape: "Paused before the 60 s render: C: has 9.8 GB free (floor 12) and RAM 1.7 GB (floor 2). Biggest users: dev server 3.4 GB, Edge 2.9 GB. I can restart the dev server and clear this run's previews (0.6 GB, listed below). Close Edge tabs if you can. Go ahead?"
- **At the end** stop every server, browser and helper this run started, delete this run's temp frames and superseded previews, and record disk and RAM before and after in C7. Older output goes through `clean.mjs`: it lists first, and `--yes` runs only after Gleb approves the list.

## Review: look, then fix

The first render is a draft. Run the lab from the piece's folder (outputs go to `./out/<name>/`; keep `out/` in `.gitignore`):

```bash
node "$LIB/lab/audit.mjs" piece.html                          # contract: determinism, seam, errors, clocks, network
node "$LIB/lab/stills.mjs" piece.html --named stills.json --sheet-only  # B9's named stills on one labeled sheet
node "$LIB/lab/sheet.mjs" piece.html --count 12               # storyboard of the whole piece
```

- **Read labeled JPEG contact sheets (1600 px wide at most) and at most 6 single stills per round.** Full-size PNGs pushed review transcripts to 18 to 31 MB on a past project, while one sheet carries 12 frames for less than a single still. B9's named-stills table can be any length: it converts one to one into `stills.json` (`[{"id":"H01","t":1.25,"should":"..."}]`, frames as `t = f / fps`), and the sheet captions carry each "should" line. A piece that exposes its own rows (`AD.named()` in `ad-scenes`, or `window.MOTION_NAMED`) takes `--named page`, so nothing is hand-copied. `--sheet-only` skips the full-size PNG per still (about 1.2 MB each at 1080x1920).
- Describe each still in one sentence as a viewer would and compare it with its "should" line or SHOTS row. Notes point at frames: "f 84: the punch peaks 2 frames late". Fix the 1 to 3 worst notes per round and re-run only what checks them.
- When the motion feels off and the stills look fine:

  ```bash
  node "$LIB/lab/graph.mjs" piece.html --track "#hero" --props x,scale   # linear moves and dead stops show up as corners
  node "$LIB/lab/onion.mjs" piece.html --range 24-47                     # spacing tightens near the keys when easing works
  node "$LIB/lab/compare.mjs" piece.html --frames 83,85                  # what exactly changed, with a diff heatmap
  ```

- Review like a harsh motion director: name what the model's defaults did anyway and add each to B8; general ones also go to `$LIB/prompts/ban-list.md` "Learned" with the date and piece. Check the start, the key change and the settled state, and check readability at phone size (push key poses 10 to 30 percent further than feels right).
- When a round passes, delete the previous round's stills.

## Part C: write the build log back

The director prompt is also the build log. Write Part C into the same file as you go (format: `director-prompt.md` section 8), so the direction, the build and every follow-up stay together in the gallery's `prompt.md`.

- **C1 Status:** gate shown, approved (with Gleb's words), built, rendered or integrated, saved. Keep the header's STATUS in step: `building` → `built` → `saved`.
- **C2** decisions you added; **C3** deviations from Part B (anything touching Part A is marked "Needs Gleb"); **C4** each review round with sheet paths, still IDs and frame notes; **C5** QA results (web: one line per `always-web.md` acceptance test); **C6** deliverables with spec and size; **C7** resources (`status.mjs` before and after, the heaviest step, guard refusals, cleanup, servers stopped); **C8** what needs Gleb and the one obvious next note.
- **Follow-ups.** Gleb reacts in chat, usually in feelings. Translate the note to numbers, change the value in place with the old one inline (`HOLD C 1.2 s (v1: 1.5 s)`), add a Revisions line with his exact words and the numbers, bump the version, and copy his words into Receipts. These are the receipts the gallery keeps, so there is no separate RECEIPTS.md.

## Save to the gallery

Save every finished piece without asking; it is a copy. Fill Part C first (save-piece warns when it is empty).

```bash
node "$LIB/lab/save-piece.mjs" piece.html --title "Liquid Chrome" --kind video \
  --prompt "$LIB/prompts/directed/2026-11-01-liquid-chrome.director.md" --process PROCESS.md \
  --project "$PWD" --engine three --tags "loop,3d" --notes "why it is worth keeping" \
  --stills stills-sheet.jpg
```

- `--kind video|web|both` is required. Web and both add `--perf perf.json`; component files go in with `--also a.tsx,b.ts`; `--poster img` covers pieces that need their app to run. Without `--prompt`, save-piece picks up a sibling `*.director.md`.
- **PROCESS.md** is the bare minimum another agent needs to rebuild or adapt the piece: start point (template or gallery piece), engine and pinned versions, build steps, review rounds with frame numbers or u, the render or ship commands, how to adapt it (where copy, colors, timing and data live), gotchas, resources used. save-piece warns when it is a stub.
- **What stays out:** frame folders, MP4 and GIF masters (the HTML is the master), more than about 1 MB of code and data (save-piece warns over 1 MB and refuses over 10 MB without `--big`), font files without a license file (swap to Geist and note it in PROCESS.md). Copy becomes props or sample data.
- **The repo is public** (github.com/GlebSoftware/motion-design). Do not pass `--push`: it commits to the checked-out branch (normally `main`), pushes, and adds an AI co-author line (`lab/lib/git.mjs`), all of which the global software guide forbids. Save locally, then commit the piece on a feature branch and open a pull request; Gleb merges. save-piece scans every save for contact data and secrets and lists each hit; fix the hits before committing, or tell Gleb. A scan cannot know which names belong to clients, so client names, client figures, research data, personal contact data (email, phone, vCard, resume, portrait) and credentials stay out of the code and the prompt from the start. Gleb's GA monogram is his own public mark and may appear.
- Set the prompt's STATUS to `saved` and its GALLERY line to the gallery path.
- Report: what was made, the gallery path and the pull request link, which frames you reviewed and what you fixed, your decisions if Gleb was away, the follow-up count. Offer the one obvious next note.

## Direction in one screen

- **One hero per shot.** Secondary moves travel 50 to 70 percent as far and start 100 to 200 ms later; siblings stagger 50 to 125 ms; ambient motion stays under 5 percent of the hero's travel on a slow sine.
- **Ambient by track.** In videos it never freezes (one deliberate stillness is allowed as punctuation). On the web, motion that starts by itself and runs over 5 s stops within 5 s or ships a pause control (WCAG 2.2.2), and canvases render on demand: zero frames when nothing changes or nothing is on screen.
- **Continuity beats cuts.** One element that morphs through states, objects that carry the next shot in, an accent element that moves between states in place of a crossfade. Transitions are decisions; with no carrier, default to a hard cut on the beat.
- **Ease by intent.** Enter ease-out (`0.16,1,0.3,1` / `0.22,1,0.36,1`), exit ease-in and 40 to 50 percent shorter (`0.7,0,0.84,0`), move ease-in-out (`0.76,0,0.24,1`). Linear only for rotation, progress and loop phase.
- **Springs by damping ratio.** 1.0 no bounce, 0.7 to 0.85 premium, 0.4 to 0.6 playful. Position and size may bounce; opacity and color never do. Retargeting values are a sum of closed-form springs (`kit/motion-tokens.js` `springTrack`).
- **Holds still breathe.** Text holds at least 0.3 s/word + 0.5 s, capped near 1.5 s with copy of 7 words or fewer; a 1 to 3 percent push runs through every hold in a video.
- **Beats:** events on the grid, continuous motion never quantized; compute each beat from its index, never by adding rounded frames.
- **Phone first:** big type, 4.5:1 contrast or more on every frame, at most 3 flashes per second, important content in the 9:16-safe center.
- **Translate feelings:** "pop" = scale 1 → 1.08 → 1 over 6 frames on the beat; "premium" = ease-out-quint, springs at 0.8, no overshoot on text; "drags" = cut each hold by one beat; "busy" = one hero at a time, others 150 ms later at 60 percent travel; "looks like AI" = name the defaults it used and ban each one.

Full detail with sources: `references/directing.md` (prompt anatomy, continuity recipes, genre recipes, review phrases) and `references/numbers.md` (every number in one place, plus library conversions).

## Live interface motion (Motion in a product)

- Name the trigger first; it picks the API: **entrance** (mount or in view: `animate`, `inView` / `initial`+`animate`, `whileInView`), **gesture** (`hover`, `press`, `drag` / `whileHover`, `whileTap`, `drag`), **scroll** (`scroll()` / `useScroll` + `useTransform`), **layout** (state change: `animateLayout` / `layout`, `layoutId`, `AnimatePresence`), **timeline** (choreography: sequences / `useAnimate`).
- Springs for anything a person touches (interruptible), tweens for things that arrive. Feedback within 150 ms.
- Animate transform and opacity on the live path; route layout changes through `layout`/`layoutId` (React) or `animateLayout` (vanilla).
- Respect reduced motion: `<MotionConfig reducedMotion="user">` at the root, or skip positional travel and keep short fades. Every web component gets a static twin (B6).
- Motion 14 traps: `visualDuration` needs `bounce` (or `duration`) beside it; `staggerChildren` is deprecated, use `delayChildren: stagger(0.06)`; vanilla options name the curve `ease` with camelCase names (an `easing` key is silently ignored); `scroll()` callbacks get `(progress, info)`; `inView` callbacks get `(element, entry)`; `stagger({ from: "random" })` uses `Math.random`.
- The floor for every web piece (transform and opacity, tokens, one hero and one canvas per viewport, no scroll-jacking, WCAG 2.2 AA, LCP and INP, touch and Safari rules) is the ALWAYS block in `$LIB/prompts/always-web.md`.
- API references verified against 14.6.0: `references/motion-js.md` (vanilla) and `references/motion-react.md` (React). Starting code: `$LIB/templates/motion-ui` and `$LIB/templates/motion-react`.

## Reference map

| Read | When |
|---|---|
| `$LIB/prompts/director-prompt.md` | The format: blank template, rules, sections by TYPE, timeline grammars, what binds you, Part C, BUDGET block |
| `$LIB/prompts/always-web.md` | Every web or both piece: the ALWAYS block, budgets per device, the 14 acceptance tests with their lab commands |
| `$LIB/prompts/ban-list.md` | B8 baseline, tagged (hard) or (default); add "Learned" lines after each first render |
| `references/ads.md` | 30 and 60 s ads: SCENES and CUTS, `LAYOUT[aspect]`, safe areas, hooks, captions, VO, licensing, render by scene, deliverable specs |
| `references/web-effects.md` | Effects in real codebases: module recipes, dual-mode, `__fx`, step-down ladder, loaders, App Router transitions, live-page fixes |
| `references/machine.md` | Job classes, thresholds, the lock, Next.js dev and production rules, stop-and-tell, cleanup tiers |
| `references/lab.md` | Every lab command, streamed and segmented renders, GIF mode, save-piece flags, guard and lock, fixes for common failures, bootstrap |
| `references/directing.md` | Writing or rewriting direction, choosing transitions, reviewing frames, translating vague notes |
| `references/numbers.md` | Any timing, easing, spring, stagger, beat, hold, camera, contrast or format number |
| `references/engines.md` | CSS, seek DOM/SVG, Canvas, three.js (r186 traps), GSAP, Remotion, HyperFrames; interactive pieces that record |
| `references/sound.md` | Scoring a piece, sync measurement, licensed SFX, loudness |
| `references/motion-render.md` | Making Motion (vanilla or React) frame-exact for rendering |
| `references/motion-js.md` / `motion-react.md` | Motion API details |
