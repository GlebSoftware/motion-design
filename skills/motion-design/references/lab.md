# The lab: render, look, fix, export

The toolchain lives in `$LIB/lab/` (Node ESM; `playwright-core` drives the system Chrome, then Edge, then Playwright's Chromium; `ffmpeg-static` ships ffmpeg; nothing to install on this machine). Every script prints usage when run without arguments. Outputs go to `<piece dir>/out/<piece name>/` unless `--out` is given. `$LIB` = `C:\Users\alikh\Desktop\Vibecoding\motion-design`.

## Contents
1. [Command reference](#1-command-reference)
2. [Light and heavy jobs, the guard and the lock](#2-light-and-heavy-jobs-the-guard-and-the-lock)
3. [status, heavy, clean](#3-status-heavy-clean)
4. [The review loop in practice](#4-the-review-loop-in-practice)
5. [Renders: streamed MP4, segments, GIF mode, frames](#5-renders-streamed-mp4-segments-gif-mode-frames)
6. [Rendering details](#6-rendering-details)
7. [Export recipes and platform specs](#7-export-recipes-and-platform-specs)
8. [Posters](#8-posters)
9. [Saving to the gallery](#9-saving-to-the-gallery)
10. [Fixes: failures you will hit](#10-fixes-failures-you-will-hit)
11. [Bootstrap the library on a new machine](#11-bootstrap-the-library-on-a-new-machine)
12. [Without the lab (claude.ai or no Node)](#12-without-the-lab-claudeai-or-no-node)

---

## 1. Command reference

Run from anywhere; paths resolve from the current directory. Class: **L** light, **H** heavy, **L/H** light for 2D and heavy with `--gpu` (WebGL), **none** opens no browser. Section 2 has the rules behind the classes.

| Command | Class | Does |
|---|---|---|
| `status.mjs [--json] [--class light\|heavy]` | none | Machine snapshot and a green/amber/red verdict per job class. With `--class` it exits 0 green, 1 amber, 2 red, so scripts can gate on it |
| `watch.mjs [--every 10] [--only <id>] [--stall 10] [--max 240]`; `watch.mjs beat <name> "<doing>" [--next ".."] [--done]` | none | The 10-minute ping: subagents, lab jobs and the machine on a timer; logs to `out/pings.log`, exits only on a stall, a dead job, new low memory or disk, or finish. `references/machine.md` section 6 |
| `heavy.mjs [--label x] -- <command ...>` | H | Heavy preflight, takes the lock, runs the command (a production build, a `tsc` pass), releases the lock when it exits |
| `render.mjs <piece.html> [--mp4 \| --gif \| --frames [--jpeg]] [--fps --secs --size WxH] [--scale 2] [--blur N --shutter 0.5] [--gpu] [--from a --to b] [--audio score.wav] [--query k=v] [--out dir]` | L/H | Renders every frame, frame-exact however slow the machine. MP4 is the default and streams (no frames on disk). Prints an ETA. Section 5 |
| `encode.mjs <out/piece> [--concat] [--audio score.wav] [--mp4\|--gif\|--webm] [--loopcheck] [--gif-width --gif-fps --gif-denoise]` | L | Finishes a render folder: joins segments, muxes audio, encodes a kept `frames/` folder, builds the loop check |
| `stills.mjs <piece.html> (--t a,b \| --frames a,b \| --count n \| --named stills.json \| --named page) [--sheet] [--sheet-only] [--png] [--webp 78] [--size WxH] [--query] [--out dir]` | L/H | Exact frames; `--sheet` lays them out labeled on one JPEG (`--png` for PNG). `--named` reads `[{"id":"H01","t":1.25,"should":"..."}]` and captions each still with its ID and "should" line; `--named page` takes the rows from the piece (`AD.named()` or `window.MOTION_NAMED`). `--sheet-only` writes no single files; `--webp q` writes singles as WebP (posters, plates). A `--query` or `--size` run lands in its own subfolder named after them |
| `sheet.mjs <piece.html> [--count 12 \| --every n \| --range a-b] [--cols 4] [--query]` | L/H | Contact sheet: the whole piece as a storyboard, a JPEG 1600 px wide at most (the review format). `--range` takes `--step 2` to thin it |
| `onion.mjs <piece.html> --range 24-47 [--step 2] [--mode darken\|lighten] [--query]` | L/H | Onion skin: spacing between poses (even = robotic; tightening near keys = eased) |
| `compare.mjs <piece.html> --frames 83,85 [--query]` | L/H | Two frames side by side + diff heatmap + numbers (changed px, bounding box). `--other b.html --t 2.5` compares two versions |
| `graph.mjs <piece.html> --track "#hero" [--props x,y,scale,rotate,opacity] [--expr "window.debug.v"] [--marks 60,84] [--query]` | L/H | Motion graph per frame from the live DOM, with velocity, plus a CSV. Corners = dead stops, straight lines = linear moves |
| `probe.mjs <piece.html> --expr "AD.beatmap()" [--named page\|stills.json \| --t a,b \| --frames a,b] [--query]` | L/H | Evaluates a JS expression once or at each named moment and writes the JSON: an ad's beat map and cue sheet, `AD.extent()` at every named still, any debug value |
| `audit.mjs <piece.html> [--flashes] [--copy] [--overflow] [--reduced] [--size WxH] [--query k=v]` | L/H | Contract check (below); `--query` applies to every pass, so an ad cut or aspect audits on its own. Exit 1 on FAIL |
| `perf.mjs <piece.html \| url> [--sweep \| --scroll \| --idle 5] [--device desk1536\|desk1920\|phone390] [--throttle 4] [--json out.json]` | H | Frame timing judged against an empty rAF control loop; long tasks; LCP and CLS for pages (below) |
| `score.mjs <piece.html> [--query k=v] [--out dir]` | L | Synthesizes `window.MOTION_SCORE` into `score.wav` and prints where every hit peaks against its target. `--query "cut=15"` scores that cut into `out/<piece>/cut-15/score.wav` |
| `lint-director.mjs <file.director.md> [--json] [--all]` | none | The rubric's auto rows: sections by TYPE, unbound adjectives, banned characters, one value per token, frame math, beats on the grid, holds and words per shot, palette and contrast, complete component blocks. PASS/WARN/FAIL with line numbers (`--all` lists every finding); exit 1 on FAIL |
| `save-piece.mjs <piece\|folder\|file> --title "..." --kind video\|web\|both [flags]` | L (H for WebGL posters) | Copies a piece into the gallery with prompt, PROCESS, poster and contact sheet; scans for PII first; `--push` commits and pushes. Section 9 |
| `catalog.mjs` | none | Rebuilds `CATALOG.md` + `catalog.js` (templates, gallery, directed prompts) |
| `posters.mjs [slug ...]` | L/H | Re-renders video and dual-mode template posters and contact sheets; heavy only when a picked template runs three.js. Section 8 |
| `inline-kit.mjs piece.html \| --all` | none | Refreshes the inline player block from `kit/player.js` |
| `build-react.mjs entry.tsx [--out bundle.js] \| --demo` | none | Bundles a React + motion/react entry into one browser script (React 19, motion 14.6.0 from the lab) |
| `clean.mjs [dirs] [--older n] [--yes]` | none | Lists disposable render output folder by folder (a folder in `out/` holding `index.html` or `.keep` is kept); deletes it only with `--yes`. Section 3 |
| `sync-skills.mjs [--install]` | none | Mirrors `~/.claude/skills/{motion-design,motion-director}` into `$LIB/skills/` (runs before every push); `--install` copies the mirror back on a new machine |

**audit.mjs** checks, statically: clocks, timers, `Math.random`, CSS transitions, rAF outside the player, unpinned CDN imports, missing `window.MOTION`. At runtime: console errors, network hosts, determinism (same t after different seek histories and after a reload), loop periodicity (frame N == frame 0), seam step against normal steps. Anti-aliasing noise of 1 to 2 levels on a few pixels is a warning. Flags: `--flashes` counts WCAG 2.3.1 flashes (3 per second at most); `--copy` fails on U+2013 or U+2014 in visible copy; `--overflow` fails when `scrollWidth > clientWidth`; `--reduced` loads under reduced motion and fails on a blank frame or a tier that never commits.

**perf.mjs** measures pieces with `--sweep` (renderAt over the whole timeline) and pages with `--scroll` (311 px swipes, Gleb's measured wheel step) or `--idle 5` (frames drawn while nothing happens; the budget is 0). `--device` sets the viewport and DPR from the WEB table (desk1536@1.25 is Gleb's Surface Pro 9); `--throttle 4` applies CPU throttling after load. Every run also times an empty rAF loop on the same browser, because on this machine the control loop alone ran an 18 ms median: a fixed 17.5 ms rule failed 214 of 302 frames that the effect never touched. Pass rule: p99 interval ≤ max(17.5 ms, control p99 + 1 ms); the full budget table is in `$LIB/prompts/always-web.md`. `--json` writes the numbers for `save-piece --perf`.

Preview in Chrome: open `piece.html` (plays scaled to fit; Space play/pause, ←/→ one frame, Shift ±10, Home/End, `[` `]` speed, G thirds + 5% safe-area guides, H hide HUD, C copies "frame N (t s)" for notes). `piece.html?t=2.5` freezes an exact frame at true size (add `&fit` to scale it). In the Claude desktop app, the built-in browser pane opens `file:///` pieces the same way.

## 2. Light and heavy jobs, the guard and the lock

This laptop has 16 GB RAM shared with an Iris Xe GPU and a small SSD. During a past site build RAM filled, Windows grew the pagefile from 9 to 17 GB onto the SSD, and free disk fell to 2.3 GB; a dev server then served truncated chunks that looked like code bugs and cost more fix rounds. The guard exists so that never repeats.

**Heavy:** WebGL or three.js renders, stills or audits (`--gpu`); any render with `--blur`, `--scale 2` or over 30 s of 1080p; variants; `perf.mjs`; WebKit runs; `next build` and dev servers (through `heavy.mjs`). **Light:** 2D stills, sheets and audits; 2D streamed renders of 30 s or less; encoding; `lint-director.mjs`; `status.mjs`; `clean.mjs` listing.

**Floors** (`lab/lib/guard.mjs`):

| Signal | Light job needs | Heavy job needs | Amber (warn) at |
|---|---|---|---|
| Free disk C: | ≥ 8 GB | ≥ 12 GB | < 20 GB |
| Free RAM | ≥ 1.0 GB | ≥ 2.0 GB | < 4 GB |
| Commit headroom (`FreeVirtualMemory`) | | ≥ 5 GB | < 8 GB |
| Pagefile allocated | | ≤ 14 GB (warns above 12) | > 10 GB |

Why these numbers: the worst 10-minute swing was about 8.7 GB of disk (a 5.6 GB step plus pagefile growth), so a heavy job starts with 12 GB free; a build or 3D render adds 3 to 5 GB of commit charge, and Windows grows the pagefile when commit runs short, long before it actually swaps. The RAM floor trips on an ordinary day (1.8 GB available with only Claude and Edge open), so a refusal names the biggest consumers and the agent asks Gleb what to close.

**What every browser launch does:** preflight for its class, then takes the machine-wide lock, then releases it on exit, errors and Ctrl+C. A refusal stops before the browser opens, names the floor it missed and the biggest memory users, appends one JSON line to `$LIB/out/guard.log`, and exits 3. Commit headroom and the pagefile cost one PowerShell call (about 1 s), so only heavy checks read them.

**The lock** is `%LOCALAPPDATA%\motion-design-lab\heavy.lock` (`LOCK_PATH` in `guard.mjs`), pinned there because `os.tmpdir()` differs between shells and sandboxes. It records PID, label, working folder and start time; a lock whose PID is dead counts as free. Lab browsers therefore queue one behind another: a second agent's stills wait for the first agent's render, which is the point. The wait gives up after `MOTION_LOCK_WAIT` seconds (600 by default) with exit 4; a wait that long goes to Gleb ("Stop and tell Gleb" in SKILL.md).

**Overrides:** `MOTION_MIN_DISK_GB` and `MOTION_MIN_RAM_GB` move the heavy floors, for Gleb. `--force` passes a refusal; it exists for Gleb alone, is logged to `guard.log` and as `FORCED` in `render.json`, and agents never pass it. Every refusal and every forced run lands in `guard.log`, so the floors can be recalibrated from real days. On top of the floors, render.mjs refuses `--frames` jobs that would keep over 2 GB or leave under 12 GB free.

**Playwright MCP and project scripts** do not take the lock themselves; check `status.mjs` for a lock holder first, and keep them off the machine while a heavy job runs.

## 3. status, heavy, clean

**status.mjs** prints free disk, free RAM, commit headroom, the pagefile (allocated and in use), the biggest process groups, headless browsers, dev servers listening on common ports, the lock holder, and a verdict per class. Run it before every heavy step and whenever the machine feels slow; its numbers go into Part C's C7 before and after a run.

```bash
node "$LIB/lab/status.mjs"                    # snapshot + verdicts
node "$LIB/lab/status.mjs" --class heavy      # exit 0 green, 1 amber (light jobs only, one at a time), 2 red
node "$LIB/lab/status.mjs" --json             # machine-readable
```

**heavy.mjs** puts a non-lab command under the same rules: heavy preflight, the lock, the command run with inherited stdio, the lock released when it exits, and disk, RAM and commit headroom printed before and after (copy them into C7). Its exit code is the command's own; 3 when the guard refuses, 4 when the lock wait times out. Ctrl+C reaches the command; a second Ctrl+C kills its process tree.

```bash
node "$LIB/lab/heavy.mjs" --label build -- npx next build
node "$LIB/lab/heavy.mjs" --label tsc -- npx tsc --noEmit
node "$LIB/lab/heavy.mjs" --label qa -- node qa/shoot.mjs     # a script that starts the server, runs lab tools, stops it
```

Lab tools started by a command under `heavy.mjs` inherit its lock (`MOTION_LAB_LOCK`), so a QA script that starts `next start -p 3100`, runs `perf.mjs` and stills against it, and stops the server runs whole under one lock. A lab tool started from another shell queues behind it instead; so a dev server run through `heavy.mjs` blocks every outside lab browser for its whole life, and you stop it before shooting. The full Next.js sequence (one build output, deleted after) is in `machine.md`.

**clean.mjs** follows Gleb's list-first rule: it lists, and deletes only with `--yes`.

```bash
node "$LIB/lab/clean.mjs"                          # list disposable output under the library
node "$LIB/lab/clean.mjs" "C:/path/to/project"     # ... and under a project
node "$LIB/lab/clean.mjs" "C:/path/to/project" --older 3 --yes   # delete exactly what the list showed, after Gleb approves it
```

Disposable: `out/` folders made by the lab (they hold `render.json` or `frames/`), stray `frames/`, `_sub/`, `_gifframes/`, `*.palette.png`. Never touched: `gallery/`, `templates/`, `kit/`, `prompts/`, source files, `node_modules`. Within a run, delete what the run itself created (temp frames, superseded previews, the previous round's stills) without asking; everything older goes through the list.

## 4. The review loop in practice

1. `audit` first: a determinism or seam failure poisons every later look.
2. `stills --named stills.json --sheet` (B9's table) or `stills --t <moments> --sheet`, then read the sheet. One sentence per still as a viewer would see it, compared with its "should" line or SHOTS row.
3. `sheet --count 12` for the whole arc. Mark frames where two things move at once (hierarchy), where nothing moves for too long (dead time), where text is small or low-contrast.
4. Motion quality: `graph` on the hero (corners and straight segments), `onion` across a move (spacing), `compare` around a glitch.
5. Write 3 to 10 notes by impact, each with a frame number and the code change. Apply the top 1 to 3. Re-run only what checks those notes.
6. Two to four rounds is normal. Log each round in C4; Gleb's creative follow-ups go into Revisions and Receipts.

**Review budget:** labeled JPEG sheets 1600 px wide at most and at most 6 single stills per round. Full-size PNGs pushed visual-review transcripts to 18 to 31 MB each on a past project. Delete the previous round's stills when a round passes.

Sampling rules that worked in the strong prompts: one frame per beat as a sheet; five frames around every beat after the first full render; frames every 0.25 s for short pieces; named stills at the hook, key change, payoff and last frame.

## 5. Renders: streamed MP4, segments, GIF mode, frames

**Streamed MP4 (the default).** The browser hands each frame (JPEG q95 by default, `--png` for a lossless pipe) straight to ffmpeg's stdin, so only the encoded file touches the disk: about 4 MB per 30 frames at CRF 18. The progress line shows seconds per frame and an ETA; `render.json` beside the output records the source, query, spec, scale, blur and mode.

```bash
node "$LIB/lab/render.mjs" piece.html                                  # -> out/piece/anim.mp4
node "$LIB/lab/render.mjs" piece.html --audio out/piece/score.wav      # mux + two-pass -14 LUFS / -1 dBTP, 48 kHz AAC
node "$LIB/lab/render.mjs" piece.html --scale 0.5                      # low-res preview pass: same layout, half the pixels
node "$LIB/lab/render.mjs" piece.html --blur 4 --scale 2 --gpu         # a heavy final (each of the three flags is heavy)
```

**Segments** for long pieces and ads. Render one scene at a time; a changed scene re-renders alone; join without re-encoding.

```bash
node "$LIB/lab/render.mjs" ad.html --from 0 --to 299        # -> out/ad/seg_00000-00299.mp4
node "$LIB/lab/render.mjs" ad.html --from 300 --to 899      # -> out/ad/seg_00300-00899.mp4
node "$LIB/lab/encode.mjs" out/ad --concat --audio out/ad/score.wav   # join -> anim.mp4, then mux the score over the whole
```

`--audio` on `render.mjs` applies to full renders only; segments get their sound after `--concat`. Segment boundaries sit on scene cuts, so a re-render never splits a move. The job class counts only the segment's own length, so 2D segments of 30 s or less at 1080p stay light.

**GIF mode** is its own pass. The piece reads `?gif=1` and drops grain, vignettes and soft gradients; render.mjs writes small temporary JPEG frames into `_gifframes/`, builds one palette for the whole clip (palettegen to a file, then paletteuse), writes `anim.gif` and deletes the frames.

```bash
node "$LIB/lab/render.mjs" piece.html --gif --query gif=1 --fps 25 --gif-width 800
```

`--gif-width` defaults to 800 px or the canvas width, whichever is smaller. GIFs over 15 MB get a warning with fixes.

**Frames mode** keeps numbered frames in `out/<piece>/frames/` for frame-level work: a range you will inspect or composite, never a whole film. Use `--jpeg` (5 to 10x smaller than PNG) unless the job needs lossless, and delete the folder after. The guard refuses estimates over 2 GB or that would leave under 12 GB free.

```bash
node "$LIB/lab/render.mjs" piece.html --frames --jpeg --from 120 --to 179
node "$LIB/lab/encode.mjs" out/piece --mp4      # or --gif (--gif-fps 25 resamples, --gif-denoise) or --webm, from frames/
```

**Loop check:** `encode.mjs out/piece --loopcheck` writes `loop_check.mp4`, three plays of `anim.mp4` back to back; watch the seam.

## 6. Rendering details

- **Frame-exact:** each frame is the page frozen at `t = i / fps` via `renderAt(t)` (or `seek(t)`), plus every CSS/WAAPI animation paused at `t·1000` ms, plus two rAFs before the screenshot. Set `window.MOTION.skipDocumentAnimations = true` if the piece seeks its own WAAPI animations.
- **Loops:** frames 0..N-1 only; the renderer never renders frame N.
- **Motion blur:** `--blur 4` renders 4 subframes spread over `--shutter 0.5` of a frame (a 180° film shutter) and averages them with ffmpeg `tmix` inside the stream. Use 8 for whips. Counters and static text read *frame* time, `Math.floor(t * fps) / fps`; subframe time smears them. Blur goes on finals only.
- **GPU:** `--gpu` asks Chrome for hardware WebGL (ANGLE/D3D11 on Windows). Without it WebGL renders in software (slower, same pixels in most scenes). three.js needs `preserveDrawingBuffer: true`.
- **Crisp text:** `--scale 2` renders at 2x deviceScaleFactor and scales back to the canvas size with lanczos (heavy). `--scale 0.5` is the cheap preview: the layout stays at canvas size, the pixels halve (1920x1080 gives 960x540) and the job stays light. The output is trimmed to even dimensions, so 1080x1350 gives 540x674.
- **Odd sizes:** yuv420p needs even dimensions; the renderer trims one pixel from an odd width or height.
- **Speed (measured here):** a 1080x1080 DOM piece without overlays renders about 9 frames/s; full-frame canvas overlays (grain) and blend modes drop that to about 3 frames/s; `--blur N` multiplies the work by N; WebGL is slower again; 1080x1920 costs about the same as 1920x1080. A 480-frame piece with grain and `--blur 2` took about 6.5 min. Run long renders in the background and review with stills and sheets first.

## 7. Export recipes and platform specs

`render.mjs` and `encode.mjs` wrap these; the raw commands for reference (`ffmpeg` = `$LIB/lab/node_modules/ffmpeg-static/ffmpeg.exe`):

```bash
# Streamed MP4: frames piped in as JPEG, H.264 High, yuv420p, starts playing at once
<frames on stdin> | ffmpeg -f image2pipe -c:v mjpeg -framerate 30 -i - -c:v libx264 -profile:v high -pix_fmt yuv420p -crf 18 -movflags +faststart anim.mp4
# Join scene segments without re-encoding
ffmpeg -f concat -safe 0 -i segments.txt -c copy -movflags +faststart anim.mp4
# GIF: one palette for the whole clip (no color flicker), from kept frames
ffmpeg -framerate 25 -i frames/%04d.jpg -vf "scale=800:-1:flags=lanczos,palettegen=stats_mode=diff" palette.png
ffmpeg -framerate 25 -i frames/%04d.jpg -i palette.png -lavfi "scale=800:-1:flags=lanczos[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle" -loop 0 anim.gif
# Loop check: three plays back to back, watch the seam
ffmpeg -stream_loop 2 -i anim.mp4 -c copy loop_check.mp4
# Music + effects mixed and normalized under the picture
ffmpeg -i anim.mp4 -i music.wav -i sfx.wav -filter_complex "[1:a][2:a]amix=inputs=2:duration=first,loudnorm=I=-14:TP=-1:LRA=11[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart final.mp4
```

- **MP4:** H.264 High, yuv420p, faststart (safe for X, LinkedIn, Slack, Instagram). Audio two-pass normalized to -14 LUFS / -1 dBTP at 48 kHz AAC, then measured and printed.
- **GIF pass:** per-frame grain and soft gradients make GIFs 10 to 100x larger (an 8 s 1080 px loop with grain: 80 MB; the same loop rendered with `--gif --query gif=1 --fps 25 --gif-width 800`: 0.8 MB). GIF ≤ 15 MB and ≤ 350 frames for X.
- **GIF timing trap:** delays are stored in 1/100 s, so 24 fps (41.7 ms) cannot be stored exactly; rounding every frame to 40 ms runs the loop 4% fast, off the beat grid. Render GIFs at 25 fps (or 50).
- **Banding in GIFs:** flat colors or dithered palettes only; pieces meant for GIF avoid soft gradients.
- **AAC padding:** the encoder adds about 16 ms at the seam; keep the seamless WAV as the master for loops and add a 2 ms raised-cosine fade at both ends for single-loop MP4s.
- **Masters:** no PNG or ProRes masters; the HTML re-renders any version. ProRes 422 HQ only when Gleb asks (about 1.6 GB per minute).
- Platform sizes, durations and limits: `numbers.md` §8; ad deliverables per aspect: `ads.md`.

## 8. Posters

A poster is the still that stands for a piece in `index.html`, `CATALOG.md`, the gallery README and social previews.

- **Which frame:** `window.MOTION.poster` (seconds) when set, otherwise mid-piece. Frame 0 is a finished composition anyway, because it shows while a GIF or video loads; on the web the poster is frame 0 on every tier (server-rendered at the exact pose, the canvas crossfades over it).
- **Gallery pieces:** `save-piece.mjs` renders `poster.png` and a 12-frame contact sheet from the saved HTML. Pieces that need their app to run pass `--poster shot.png`; `--no-render` skips both.
- **Templates:** `node "$LIB/lab/posters.mjs" [slug ...]` re-renders `poster.png` and `contact.png` for every video and dual-mode template (or the named ones) and rebuilds the catalog. It opens the browser with `--gpu` only when a picked template's engine is three (`three-studio`), so a run over 2D templates stays light.
- **Per aspect (ads):** one poster per deliverable aspect, taken at the end card or the hero frame with `stills.mjs --t <s>` and the `--size` or `--query` that selects that `LAYOUT` (`ads.md` has the convention).

## 9. Saving to the gallery

```bash
node "$LIB/lab/save-piece.mjs" <piece.html | folder | file> --title "..." --kind video|web|both \
  [--prompt x.director.md] [--process PROCESS.md] [--project "$PWD"] [--engine three] [--tags "loop,3d"] \
  [--notes "why it is worth keeping"] [--also f1,f2] [--poster img] [--stills sheet.jpg] [--perf perf.json] \
  [--update] [--no-render] [--push]
```

save-piece copies a single HTML file (plus every relative `src`/`href` asset it references), a whole folder (skipping `node_modules`, `.git`, `out`, `dist`, `.next`, `frames`), or any file (React components, data); renders the poster and contact sheet; writes `piece.json` + `README.md`; and rebuilds the catalog.

| Flag | What it does |
|---|---|
| `--kind video\|web\|both` | Required. Goes into `piece.json` and the catalog's kind column |
| `--prompt x.director.md` | The director prompt as built (Parts A, B, C, Receipts), saved as `prompt.md`. Without it, save-piece picks up a sibling `*.director.md` |
| `--process PROCESS.md` | Saved as `PROCESS.md`. Without it a stub is written, and save-piece warns while it stays a stub |
| `--also f1,f2` | Extra files: component files from the codebase, tokens, `score.wav`, a cue sheet, small data |
| `--stills sheet.jpg` / `--perf perf.json` | The named-stills sheet; perf numbers for web and both pieces |
| `--poster img` / `--no-render` | Use an existing image as the poster / skip the poster and contact render |
| `--update` | Overwrite today's folder with the same slug (keeps earlier files that are not replaced) |
| `--big` | Allows a save over 10 MB; Gleb's call |
| `--push` | Commits and pushes the library (mirroring the skills first with `sync-skills.mjs`) |

**Checks before saving:** a scan for personal data and secrets (emails, phone numbers, tokens, keys) lists every hit and refuses `--push` while any remain; a warning over 1 MB of code and data and a refusal over 10 MB without `--big`; a warning when PROCESS.md is a stub or the prompt's Part C is empty. The library repo is public, so pieces push by default once the scan is clean (Gleb's standing instruction), and client names, client figures, research data, personal contact data and credentials stay out of every sample (the scan cannot recognize client names). Font files need a license file; otherwise swap to Geist and say so in PROCESS.md.

**PROCESS.md** is the bare minimum another agent needs to rebuild or adapt the piece: start point (template or gallery piece); engine and pinned versions; build steps; review rounds with frame numbers or u; the render or ship commands; to adapt it (where copy, colors, timing and data live); gotchas; resources used.

Non-HTML pieces get no rendered poster: save the standalone prototype as the entry and add the codebase files with `--also`, or bundle a tiny demo with `build-react.mjs` so the piece previews in `index.html`.

## 10. Fixes: failures you will hit

Each line is a failure someone already paid for. When a new fix works, add it to the piece's PROCESS.md gotchas and, if general, to this table.

### Offline renders

| Symptom | Fix |
|---|---|
| Flicker or jitter between renders | Make every value a pure function of t. Replace `Math.random` with a seeded generator (`mulberry32`, `hash(frame)`). Remove timers and CSS transitions. |
| Wrong or fallback font in frames | Load with `display=block`, `await document.fonts.load('600 40px "Font"')` for each face, set `__ready` after `document.fonts.ready`. |
| Hiccup at the loop seam | Render frames 0..N-1 only. Drive periodic motion from `phase = t / duration` with whole cycles; match velocity as well as position; reset hidden things under occlusion. |
| Audio drifts off the beat | Compute each beat as `n × 60 / BPM`, round per beat; never add a rounded frame count. |
| Every sound hit peaks 6 to 7 ms late | Chrome's `DynamicsCompressorNode` has a fixed lookahead. Keep compressors off the master; normalize peaks and let ffmpeg `loudnorm` set loudness (found while building `kit/score.js`). |
| Tonal hits peak a few ms late | Start oscillators in cosine phase with an attack of 0.5 ms or less; avoid waveshapers on hits; measure with `score.mjs`. |
| Banding in the GIF | Flat colors, or dither the palette. |
| GIF far over 15 MB | Render a GIF pass with `--gif --query gif=1` (the piece drops grain and soft gradients), 25 fps, 800 or 640 px wide; `--gif-denoise` from a frames folder as a last resort. |
| Audio lands at -15 or -16 LUFS with a -14 target | The mix is too peaky to reach -14 under -1 dBTP: raise the bed level or trim the loudest hits and re-score (a limiter's lookahead shifts hit timing). |
| Audio comes out at 96 or 192 kHz | ffmpeg `loudnorm` resamples; add `-ar 48000` (render and encode do). |
| Blurry or shimmering text | Snap resting text to whole pixels; render `--scale 2`; keep `will-change` off camera-scaled elements (it rasterizes text once and blurs it). |
| Text moves before you can read it | Hold 0.3 s/word + 0.5 s; move only after the hold. |
| Everything moves at once | One hero at a time; others 150 ms later at 60% travel. |
| A CSS keyframe ease is ignored (motion looks linear) | Per-keyframe `animation-timing-function` takes a literal `cubic-bezier(...)`; Chrome silently ignores `var()` there. |
| A stroke shows a dot before it draws | `pathLength: 0` with round caps still paints a dot: fade the stroke in over its first 1 to 2 frames. |
| Motion sequence frames lag or differ by seek order | Use manual timing (`MotionGlobalConfig.useManualTiming = true; processFrame(0)` before `animate()`), seek with `tl.time = t; processFrame(t*1000)`. See `motion-render.md`. |
| `oklch()`/`color-mix()` colors jump under Motion manual timing | Use hex/rgb/hsl keyframes in rendered pieces. |
| three.js r186: soft shadows warning, hard shadows | `PCFSoftShadowMap` was removed; use `PCFShadowMap` with `light.shadow.radius`. |
| three.js text extrudes 50 units deep | `TextGeometry` takes `depth` in r186 (it took `height` in r160, where `depth` was overwritten with 50). Pin the version; name the right parameter. |
| WebGL frame is blank in screenshots | `new WebGLRenderer({ preserveDrawingBuffer: true })` and render synchronously inside `renderAt`. |
| A helper leaves `globalAlpha`/transform changed and things pop | Save/restore canvas state around every helper. |
| A morph jumps when it leaves the scene's camera transform | Morph inside the same camera transform. |
| Cursor jumps at the loop wrap | `t mod T` and match its velocity across the seam. |
| Counters smear under motion blur | Compute them from frame time `Math.floor(t * fps) / fps`. |
| A flood circle shows its edge after sliding | Switch it to a full-frame rect once it covers the frame. |
| A child with `visibility: visible` shows through a hidden parent | Hide with `display` or opacity on the parent, or leave visibility alone on children. |
| `preserve-3d` flattens when an ancestor has opacity < 1 | Put opacity on the leaves; keep the 3D container at opacity 1. |
| Footage can't seek precisely | Re-encode all-intra (`-g 1`) or extract to a 30 fps JPEG sequence and draw `floor(t*30)`. |
| "The fix at frame 84 did not hold" | `compare.mjs --frames 83,85`, list every difference, find the one line, fix only that line, compare again. |
| A long render filled the disk | Stream to MP4 (the default); `--frames` only for inspected ranges as `--jpeg`; segments for long pieces. |

### Live pages

From the alikhver.com build (Oct 2026). Recipes and code shapes: `web-effects.md`.

| Symptom | Fix |
|---|---|
| Jank in a live page | Animate only transform and opacity there. (Offline renders may animate anything: each frame is captured after layout.) |
| Hundreds of GSAP tweens (805 points) froze a throttled phone 6 to 14 s | One `tl.call` starting one WAAPI animation per point; rest pose in CSS. |
| A WAAPI color keyframe from `color-mix(in oklab, ...)` to an rgb hex came out saturated green | Write the target in oklab too. |
| Lenis and ScrollTrigger fought for frames | Lenis on `autoRaf`, ScrollTrigger through one `onLenis` bridge; heavy scenes read native scroll. |
| Smooth scroll on a pinned scene | No Lenis, no scroll-snap, no wheel or touch `preventDefault`; a critically damped follower (zeta 1, 3.5 Hz). |
| A programmatic glide fought the user | Any wheel, touch or key ends it. |
| Hit tests on every scroll event | At most every 100 ms, with a trailing check. |
| The canvas renders when nothing changes | Render on demand: intro, scroll, pointer settle, ambient windows at 30 fps; 0 frames off screen or hidden. |
| First-frame shader hitch | `compileAsync` / `KHR_parallel_shader_compile` before the first frame. |
| A vertex layout first met mid-scroll stalled ANGLE D3D11 about 50 ms | One program; VAOs sharing one layout. |
| Per-frame garbage | Uniforms only, preallocated matrices, no layout reads, no allocations in `useFrame`. |
| A heavy hero on first load | Lazy chunk after first paint; first-load JS under 180 KB gz; raw WebGL2 when one program suffices. |
| A blank frame before WebGL draws | Server-rendered poster at the exact pose; the canvas crossfades over it (0.4 s quart). |
| Bloom everywhere | Bloom on named elements only (threshold 0.9, intensity 0.6), half-resolution luminance. |
| Lost WebGL context | Static tier until restored; rebuild from CPU copies. |
| Hardware guessing sent real phones to stills | No guessing; a runtime step-down ladder (`web-effects.md`). |
| A ladder rung applied mid-morph read as a glitch | Apply rungs at a calm frame; never count ambient frames. |
| A resolution rung flashed blank | Resize the canvas inside the frame it draws. |
| A particle rung popped | Fade by vertex index over 0.5 s; kept points grow by sqrt(N/n), capped at 2. |
| The ladder kept stepping on Low Power Mode or Energy Saver | Two rungs that each gain under 8 percent mean an external cap: revert the streak and stop. |
| The iOS URL bar re-measured the scene | Size in `lvh`; ignore resizes that change nothing. |
| Swipes landed mid-morph | Clamp pin length in px; check landings at named viewports; the densest form gets the longest hold. |
| The subject collided with copy on phones | Lens shift and a lock box computed from the buttons and caption. |
| A loader ran ahead of loading, or felt eternal | Weighted real progress with a damped lag; cap 1.4 s; skip on input; late-paint skip; CSS failsafe. |
| Typing at one character per frame read as everything at once | Two characters per frame; counts land whole. |
| A label named the next stage while the camera framed the previous | Labels follow the camera (`label k = stageK(t - travel/12)`). |
| Placeholder boxes or "000" before data | Hidden until their own entrance; a postbuild script fails on placeholder copy. |
| A page crossfade passed through flat gray | No page crossfade; a transition carries identity. |
| "Dead snow" between set pieces | One continuous thread carries the eye. |
| A constant idle spin showed the readable front 2.7 s of 16 | Rate `W0 (1 - 0.5 cos a)`: about 6.5 s of 24 readable. |
| A ring seen edge-on became a bright slash | Fade by facing (`smoothstep(0.2, 0.55, abs(cos))`). |
| Long holds looked frozen | A sweep with a dark interval (8 s cycle, 4.8 s travel, 3.2 s dark), capped luminance; it stops within 5 s or the page has a pause control. |
| Scrubbed thresholds flickered | Hysteresis: hand off at 0.78, reverse below 0.70. |
| Two pages sharing one sequence drifted | Both read the same constants. |

### QA and tooling

| Symptom | Fix |
|---|---|
| Benchmarks lied | Measure on the real GPU path (ANGLE D3D11) and judge against an empty rAF control loop (`perf.mjs` does both); attribute long frames (LoAF) before blaming the effect. |
| The dev server served truncated chunks (Unexpected EOF) that looked like hydration bugs | Measure on a production build; keep a liveness gate with retries. |
| WebKit on Windows never redisplays a WebGL canvas after a resize and runs about 12 fps | WebKit checks layout, tier and fallbacks only; use `?nostep=1`, reshoot or load fresh. |
| Wall-clock stills drift 0.5 to 1 s | Seek when possible; otherwise label each still with its real lateness. |
| Noise buried real errors (`/_vercel/insights` 404 in every log) | Dedupe and allowlist known noise. |
| The shipped effect drifted from the approved prototype | A `--check` build script verifies that shipped buffers match the approved prototype by checksum. |
| The guard refused a heavy job | Read `status.mjs`: name the top consumers to Gleb and ask; never pass `--force`. |
| Determinism FAIL on static text or SVG (a few levels across a fraction of a percent of pixels) | Partial re-raster that depends on seek history: drop `will-change: transform` from text layers and large blurred `box-shadow`s, or give static SVG its own layer when a moving sibling shares it (and drop that hint under an animated ancestor scale). |
| A lab tool waits on the lock | Another agent's browser job is running (`status.mjs` names it); the queue is working. A dead PID frees the lock by itself. |

## 11. Bootstrap the library on a new machine

The library is a git repo (github.com/GlebSoftware/motion-design) and carries a mirror of both skills.

```bash
git clone https://github.com/GlebSoftware/motion-design && cd motion-design/lab
npm install                           # Node 20+; system Chrome or Edge is used, so no browser download
node sync-skills.mjs --install        # copy skills/ into ~/.claude/skills (lists what it replaces)
```

From scratch, without the repo:

```bash
mkdir motion-design && cd motion-design && mkdir lab kit templates gallery prompts reference vendor
cd lab && npm init -y && npm pkg set type=module && npm i motion@14.6.0 playwright-core ffmpeg-static esbuild react react-dom
```

Then recreate `kit/motion-tokens.js` from `numbers.md` §2 and §9 and the player from section 12 below, and copy the lab scripts from the original library if available. If the library lives elsewhere, set `MOTION_DESIGN_HOME`.

## 12. Without the lab (claude.ai, or no Node)

The contract still holds; only the capture changes.

**Freeze any frame by URL** (paste before `</body>`; open `anim.html?t=2.5`):
```html
<script>
(function () {
  var q = new URLSearchParams(location.search);
  if (!q.has('t')) return;
  var t = parseFloat(q.get('t')) || 0;
  function freeze() {
    if (typeof window.renderAt === 'function') window.renderAt(t);
    document.getAnimations().forEach(function (a) { a.pause(); a.currentTime = t * 1000; });
  }
  freeze();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(freeze);
  window.addEventListener('load', freeze);
})();
</script>
```

**Minimal renderer** (any machine with Node and ffmpeg on PATH: `npm i -D playwright && npx playwright install chromium`). It streams frames into ffmpeg's stdin, so only the MP4 touches the disk; a 60 s 1080p film as PNG frames would need several GB first. Width and height must be even for yuv420p.
```js
// render.mjs   usage: node render.mjs anim.html 6 24 1080 1080
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { pathToFileURL } from 'node:url';
import { mkdirSync } from 'node:fs';
const [file = 'anim.html', secs = '6', fps = '24', w = '1080', h = '1080'] = process.argv.slice(2);
const FPS = Number(fps), N = Math.round(Number(secs) * FPS);
mkdirSync('out', { recursive: true });
const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', fps, '-i', '-',
  '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', 'out/anim.mp4'],
  { stdio: ['pipe', 'inherit', 'inherit'] });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: Number(w), height: Number(h) } });
await page.goto(pathToFileURL(file).href + '?render=1', { waitUntil: 'networkidle' });
await page.evaluate(async () => { await document.fonts.ready; });
for (let i = 0; i < N; i++) {
  await page.evaluate(async (t) => {
    if (window.renderAt) await window.renderAt(t);
    document.getAnimations().forEach((a) => { a.pause(); a.currentTime = t * 1000; });
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  }, i / FPS);
  const jpg = await page.screenshot({ type: 'jpeg', quality: 95 });
  if (!ff.stdin.write(jpg)) await once(ff.stdin, 'drain');   // back-pressure: wait while ffmpeg catches up
}
ff.stdin.end();
await once(ff, 'close');
await browser.close();
```

**In the Claude app with no tools:** ask for a frame counter in a corner and a Space-to-pause toggle while iterating, name exact frames in notes, remove both before recording, and record the screen (Win+Shift+R / Snipping Tool video, Cmd+Shift+5 on a Mac). Screen recordings can drop frames; use the renderer for anything that matters.
