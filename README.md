# motion-design

A personal motion-design library and render lab, used by two Claude Code skills that work as a pair:

1. **motion-director** (`skills/motion-director/`): you talk through what you want, often as a voice ramble. It reads back what it heard, asks at most three questions at a time (each with a default), and writes an editable director prompt to `prompts/directed/<date>-<slug>.director.md`. It never builds.
2. **motion-design** (`skills/motion-design/`): takes that prompt (or a direct request) and builds it: short animations and loops, 30 and 60 s ads with cutdowns and aspect versions, logo stings, kinetic type, 3D product shots, and website motion inside real codebases. It renders and checks every frame in the lab, writes a build log back into the prompt, and saves the finished piece to `gallery/`.

So good work made in any project ends up here with its code, the prompt it was built from, and `PROCESS.md` (the bare minimum another agent needs to rebuild or adapt it).

Open **`index.html`** in Chrome to browse every template and saved piece with live previews. **`CATALOG.md`** is the same index as text (what Claude reads first).

## What is here

| Folder | Contents |
|---|---|
| `skills/` | Mirror of the two installed skills (`~/.claude/skills/` is the source; `lab/sync-skills.mjs` copies them here before every push). |
| `prompts/` | `director-prompt.md` (the format both skills share), `always-web.md` (the floor for every web effect), `directed/` (director prompts), the ban list, follow-up phrases, the render contract, a one-screen brief for tiny jobs, and 32 exemplar prompts (`prompts/exemplars/`). |
| `templates/` | Start points. Each is a working piece with a BRIEF comment, a TOKENS block and the inline player. |
| `gallery/` | Finished pieces: the code, `prompt.md`, `PROCESS.md`, `poster.png`, often `contact.png`, `piece.json`, `README.md`. |
| `lab/` | Node toolchain (`playwright-core` drives system Chrome or Edge, `ffmpeg-static` ships ffmpeg). See below. |
| `kit/` | `motion-tokens.js` (easing, closed-form springs, beats, seeded noise), `player.js` (preview HUD, `?t=` freeze, render mode), `score.js` (sound synthesized from cue data). |
| `vendor/` | Motion 14.6.0 UMD build (`motion/motion-14.6.0.umd.js`, global `Motion`). |
| `reference/` | Research notes (the third-party article and raw research stay local and are not in the repo). |

## Templates

| Template | Engine | What it is |
|---|---|---|
| `ui-morph-seek` | DOM/SVG + `renderAt` | One element that never cuts: button, loader, check, toast, bar, button again, cursor-driven, 120 BPM, with a synthesized score |
| `kinetic-type-css` | CSS keyframes | A four-word statement that exits, gets wiped, and rises back letter by letter; zero animation JS |
| `halftone-canvas` | Canvas 2D | A halftone planet with an orbiting light and ring; whole-cycle loop |
| `three-studio` | three.js r186 | Product-shot loop: anticipation, hop, squash, settle; studio light, contact shadow |
| `motion-sequence` | Motion 14.6 timeline | Launch title card from one `animate()` sequence, frame-exact via manual timing |
| `motion-ui` | Motion 14.6 (vanilla) | Live website patterns: reveals, press and hover springs, magnetic button, scroll progress, parallax, toast |
| `motion-react` | motion/react | Drop-in React components and tokens, with a tested demo |
| `ad-scenes` | DOM/SVG + `renderAt` | A 30 s ad master with 15 s and 6 s cutdowns and 9:16, 1:1, 16:9 layouts, captions, beat map and score |
| `dual-mode` | Canvas | One `drawFrame(state)` that runs as a scroll scene on a site and renders as a film |

## Lab

From a project folder (outputs go to `./out/<piece>/`). `LIB` is this folder.

```bash
node "$LIB/lab/status.mjs"                                    # machine check: disk, RAM, commit, pagefile, verdict per job class
node "$LIB/lab/audit.mjs" piece.html                          # contract: determinism, loop seam, console errors, banned characters
node "$LIB/lab/stills.mjs" piece.html --t 0,1.5,3 --sheet     # exact frames on one labeled sheet
node "$LIB/lab/render.mjs" piece.html --mp4                   # streamed MP4, frame-exact
node "$LIB/lab/lint-director.mjs" prompts/directed/x.director.md
node "$LIB/lab/save-piece.mjs" piece.html --title "Name" --kind video --prompt x.director.md --process PROCESS.md   # then commit on a feature branch and open a PR (not --push)
node "$LIB/lab/watch.mjs" --every 10                          # the 10-minute ping for long runs (in the background)
```

The full command table is in `skills/motion-design/references/lab.md`.

**Built for a 16 GB laptop with a small SSD.** A past site build ran the disk down to 2.3 GB when RAM filled and Windows grew the pagefile. So every lab job runs a preflight (light or heavy class) and refuses below the floors, one lab browser runs at a time machine-wide (a lock in `%LOCALAPPDATA%\motion-design-lab`), renders stream into ffmpeg with no frame folders, and `watch.mjs` checks long runs every 10 minutes for stalls, low memory and a growing pagefile. `clean.mjs` lists disposable output and deletes only with `--yes`.

Preview any piece by opening it in Chrome: Space play/pause, Left/Right step a frame, Shift+Left/Right ten frames, `[` `]` speed, G guides, H hide HUD, C copy the frame number. `piece.html?t=2.5` freezes an exact frame.

## The piece contract

```
One self-contained HTML file; pinned libraries only.
window.MOTION = { width, height, fps, duration, loop }
window.renderAt(t) draws exactly time t (seek(t) also accepted). Pure CSS animations need nothing.
No clocks, timers, unseeded randomness, CSS transitions, or state carried between frames.
window.__ready = true once fonts and assets are loaded.
Loops render frames 0..N-1; frame N-1 flows into frame 0.
The inline player block stays (refresh with lab/inline-kit.mjs).
```

## New machine

```bash
git clone https://github.com/GlebSoftware/motion-design
cd motion-design/lab && npm install          # about 130 MB, regenerable
node sync-skills.mjs --install               # copies skills/ into ~/.claude/skills/
```

The skills expect the library at `C:\Users\alikh\Desktop\Vibecoding\motion-design`; set `MOTION_DESIGN_HOME` to use another path.

## Maintenance

- After editing `kit/player.js`: `node lab/inline-kit.mjs --all`.
- After editing a `template.json`, `piece.json` or a director prompt header: `node lab/catalog.mjs`.
- After editing a skill in `~/.claude/skills/`: `node lab/sync-skills.mjs` before committing.
