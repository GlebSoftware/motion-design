# The machine: resource rules for motion work

Gleb's laptop is a Surface Pro 9: i5-1235U, 16 GB RAM (15.8 usable) shared with the Iris Xe GPU, and a 236 GB SSD that
has filled up before. On an ordinary day Claude takes about 3 GB and Edge 1 to 3.6 GB, which leaves 2 to 6 GB free
(1.8 GB on 2026-11-01 with only those two open). Every rule below exists because the alikhver.com build broke one of
them (section 10). The director writes the BUDGET block into B7 (`$LIB/prompts/director-prompt.md` section 9); this
file is how motion-design follows it.

## Contents
1. Job classes
2. Thresholds and the preflight
3. The lock and `heavy.mjs`
4. Renders and review
5. Next.js rules
6. Agents and workflows (and the 10-minute ping)
7. Stop and tell Gleb
8. Cleanup
9. End of run
10. What happened on alikhver.com

---

## 1. Job classes

| Heavy (preflight `--class heavy`, one at a time) | Light |
|---|---|
| WebGL or three.js renders, stills and audits (`--gpu`) | 2D stills, sheets and audits |
| Any render with `--blur`, `--scale 2`, or over 30 s of 1080p | 2D streamed renders of 30 s or less at 1080p, no blur |
| Variants (cutdowns, aspect versions): each one counts | Encoding (`encode.mjs`), `score.mjs` |
| `perf.mjs`; WebKit runs | `lint-director.mjs`, `status.mjs` |
| `next build` and dev servers, through `heavy.mjs` | `clean.mjs` listing |

A 540p preview of a 60 s master is light (it is under 1080p and has no blur). An agent is cheap: on alikhver the Claude
process count stayed at 15 to 18 whether one or four agents ran. The tools an agent launches are the cost.

## 2. Thresholds and the preflight

`lab/lib/guard.mjs` holds the floors; every lab tool that opens a browser checks them itself at launch.

| Signal | Light job needs | Heavy job needs | Amber (warn) at |
|---|---|---|---|
| Free disk C: | ≥ 8 GB | ≥ 12 GB | < 20 GB |
| Free RAM | ≥ 1.0 GB | ≥ 2.0 GB | < 4 GB |
| Commit headroom (`FreeVirtualMemory`) | (heavy only) | ≥ 5 GB | < 8 GB |
| Pagefile allocated | (heavy only) | ≤ 14 GB (warns above 12) | > 10 GB |

Gleb may move the heavy floors with `MOTION_MIN_DISK_GB` and `MOTION_MIN_RAM_GB`. Agents never set them.

```bash
node "$LIB/lab/status.mjs" --class heavy     # before each heavy step; exit 0 green, 1 amber, 2 red
node "$LIB/lab/status.mjs" --json            # the snapshot for C7 (disk, RAM, commit, pagefile, top consumers)
```

| Exit | Meaning | What you do |
|---|---|---|
| 0 green | every signal clear of its warn level | run the step |
| 1 amber | above the floors, under a warn level | run it as the only heavy job, one agent working, and note the reading in C7 |
| 2 red | under a floor | start nothing heavy; finish or stop the current step cleanly; tell Gleb (section 7) |

**Why these numbers.** The worst 10-minute disk swing on alikhver was 8.7 GB (a 5.6 GB step plus 3.1 GB of pagefile
growth), so a heavy job starts with 12 GB free. A build or a 3D render adds 3 to 5 GB of commit charge, and when commit
headroom runs out Windows grows the pagefile onto the SSD (section 10), so heavy jobs need 5 GB of it. The RAM floor trips
on an ordinary day: a refusal names the biggest consumers and asks Gleb what to close.

Run the preflight before every heavy step of a session, the fifth as much as the first: on alikhver free disk fell from
10.3 to 4.4 GB in 30 minutes.

## 3. The lock and `heavy.mjs`

- **One heavy job at a time, machine-wide.** Every lab browser takes the lock at
  `%LOCALAPPDATA%\motion-design-lab\heavy.lock` (`LOCK_PATH` in `lab/lib/guard.mjs`), so lab browsers from parallel agents
  queue one behind another. A waiting tool prints who holds the lock and gives up after 10 minutes; a 10-minute wait is a
  stop-and-tell.
- **Builds and dev servers go through `heavy.mjs`:** preflight for the heavy class, take the lock, run the command,
  release when it exits.

  ```bash
  node "$LIB/lab/heavy.mjs" --label build -- npx next build
  node "$LIB/lab/heavy.mjs" --label dev -- npx next dev -p 3000     # run in the background; holds the lock while up
  ```

  A dev server under `heavy.mjs` holds the lock for as long as it runs, so every lab browser (stills, audits, perf) queues
  behind it. Stop the dev server before any capture step. That is the point: the dev server was the largest RAM and disk
  consumer on alikhver, and nothing heavy runs beside it.
- **Never pass `--force`.** It exists for Gleb, who gives it in chat; forced runs print a `FORCED` line into `render.json`
  and Part C. The obvious workaround for a 10-minute queue is `--force`, so the rule is stated here for every agent.
- **Never delete the lock file** while its holder's PID is alive. The guard clears a stale lock (dead PID) by itself.
- **Browsers outside the lab** (Playwright MCP, a project's own screenshot scripts) do not take the lock. Prefer the lab
  tools; when one of those is the only way, run `status.mjs` first and start it only when no lab job holds the lock.

## 4. Renders and review

| Rule | Why |
|---|---|
| `render.mjs` streams MP4 by default: frames go from the browser into ffmpeg, only the encoded file touches the disk | a 30 s 1080p ad kept as PNG frames is 0.4 to 2.6 GB, and 1.4 to 10 GB with `--blur 4` |
| `--frames` only for a range you will inspect (`--from/--to`), with `--jpeg`, deleted after the inspection | render.mjs refuses frame estimates over 2 GB or that leave under 12 GB free |
| Motion blur only on finals, and only in stream mode | in frames mode blur writes N subframes per frame first |
| Previews before finals: 4 to 6 named stills and a sheet, then one low-res pass (960x540 or 540x960) for ads | a wrong 20-minute final costs more than three previews |
| Long ads render by scene: `--from a --to b` writes `seg_aaaaa-bbbbb.mp4`, `encode.mjs --concat` joins them | a fix re-renders one scene |
| Variants one at a time, one browser, one agent: 9:16, then 16:9, then 1:1 | three parallel 1080p renders added 3 to 4.5 GB of RAM |
| The HTML is the master: no PNG or ProRes masters; ProRes 422 HQ only on request (about 1.6 GB per minute at 1080p) | re-render from code whenever a file is needed |
| GIF: 350 frames at most, its own pass on `?gif=1` | the temp JPEG frames are deleted automatically |
| three.js on the GPU path (`--gpu`, ANGLE D3D11) when it renders correctly, as standalone HTML | software WebGL is several times slower on the CPU; Iris Xe textures and 2x targets come out of system RAM |
| A render over 5 minutes runs on AC power | on battery the P-cores cap near 2.2 GHz and the job holds its RAM longer |

**Review from contact sheets.** One labeled JPEG sheet of 1600 px wide or less per round, and at most 6 single stills per
round. Every image an agent reads is stored in its transcript: visual-review agents on alikhver reached 18 to 31 MB each.
When a round passes, delete the previous round's stills (they are this run's own scratch).

## 5. Next.js rules

The dev server is for editing and HMR. QA runs on a production build: on alikhver a dev server at 4.2 GB returned 500
errors and served truncated chunks when the disk filled, and those looked like hydration bugs, which caused more fix
rounds and more builds.

**Dev server**

- One per project, on :3000. `status.mjs` lists servers listening on the common ports; check before starting one, and
  start it only through `heavy.mjs` (section 3).
- Restart it above 3 GB, or on any 500, ENOSPC or truncated-chunk error. Seven of eight disk recoveries on alikhver
  (2.8 to 7.8 GB each) came from a dev-server restart or stop.
- Prototype standalone first (`references/web-effects.md`), so the dev server only runs for integration.

**Production QA, in this order**

```bash
# 1. stop the dev server (its PID, from the background task or the port; see section 9)
# 2. one build into its own folder, so the dev cache stays intact (next.config: distDir: process.env.NEXT_DIST_DIR || ".next")
NEXT_DIST_DIR=.next-build node "$LIB/lab/heavy.mjs" --label build -- npx next build
# 3. serve it (0.1 to 0.2 GB of RAM); run in the background and record the PID
NEXT_DIST_DIR=.next-build npx next start -p 3100
# 4. shoot: perf.mjs http://localhost:3100/<route> ... (each run takes the lock)
# 5. stop the server; 6. delete .next-build unless the next step of this run needs it
```

- Never a second build folder (`.next-build2`), never two builds at once, never a build during a 3D render (the lock
  enforces the last two).
- Never edit anything under `.next*`. Fix the source; one agent once patched files inside `.next-build/static/chunks/`.
- A production build adds 2.5 to 3.5 GB of RAM (22 worker processes on this 12-thread CPU) and 3 to 5 GB of commit
  charge. `heavy.mjs` refuses below the heavy floors; at amber RAM (under 4 GB) stop the dev server and every other node
  process this run started before building.
- `experimental.cpus: 2` and `experimental.webpackMemoryOptimizations` are unmeasured on Next 15.5: measure peak memory
  and duration on one build before adopting either.
- One `tsc --noEmit` at a time across all agents.

## 6. Agents and workflows

| Phase | Agents | Rule |
|---|---|---|
| Build (read, edit, write; no browser, build or server) | up to 3 | 2 when a dev server runs; 1 when any signal is amber |
| Capture | 1 | holds the lock, builds once if needed, shoots every still, sheet and perf run, writes them to a folder |
| Review | up to 3 | read the capture folder; start no browsers |
| Fix | 1 to 2 | code only |
| Recapture | 1 | as capture |

- Check `status.mjs --class heavy` before each phase and abort the phase on red.
- Never start a workflow while another workflow's agents run on this machine; two overlapped twice on alikhver.
- Renders never run in parallel, and a variant is never its own agent.
- The last step of a workflow stops servers, deletes the run's `.next-build` and lists leftovers for Gleb.

**The 10-minute ping (`lab/watch.mjs`).** Runs stall silently: a Bash call hangs, commit runs out, a headless
browser wedges, and nobody looks for hours. Every run that may pass 10 minutes gets a watcher:

```bash
node "$LIB/lab/watch.mjs"                                   # one ping now; deal with NEEDS A LOOK first
node "$LIB/lab/watch.mjs" --every 10 --only wf_d54d3d9f    # run_in_background; --only = the workflow's run ID
node "$LIB/lab/watch.mjs" beat "save:hero" "rendering poster" --next "write PROCESS.md"   # a worker reports in
```

| It reads | From |
|---|---|
| each subagent's state (working, in a tool since when, thinking, done) | its transcript under `~/.claude/projects/*/*/subagents/` |
| lab jobs | the lock holder, and beats (`render.mjs` beats its frame count; a crash shows as DEAD) |
| the machine | disk, RAM, commit headroom, the pagefile's real size on disk, CPU, the biggest commit holders |

It appends every ping to `$LIB/out/pings.log` and exits only when something needs a look: a worker quiet 10 minutes
(`--stall`), a lab job dead mid-run, a red signal that was not red at the first ping, the pagefile 2 GB bigger, free
disk 3 GB lower, or nothing running for two pings (finished). `--max 240` caps it. On an alarm: read the report, kill or
re-run only the stuck piece (one PID is usually the whole story), tell Gleb if a red signal is his apps, then restart
the watcher. It watches every Claude session on the machine unless `--only` narrows it; other sessions' agents still
share the RAM, so their numbers stay in the vitals.

On 2026-11-01 it caught both kinds of trouble in one afternoon: a builder sat 10 minutes in one Bash call, and the
pagefile grew from 9 to 22 GB on disk (CIM's AllocatedBaseSize claimed 14) while other sessions and Cowork held commit.

## 7. Stop and tell Gleb

Stop launching anything heavy, finish or abort the current step cleanly, and tell Gleb when:

- before a heavy step: disk < 12 GB, RAM < 2.0 GB, commit headroom < 5 GB, or pagefile > 14 GB;
- at any time: disk < 8 GB, RAM < 1.0 GB, or commit headroom < 3 GB;
- free disk dropped more than 3 GB in 10 minutes and the cause is unknown;
- the dev server crossed 3 GB twice in one session, or showed 500, ENOSPC or truncated chunks;
- a job would keep more than 2 GB of frames;
- the lock has waited 10 minutes;
- a step would need `--force`;
- a render of more than 5 minutes would run on battery.

Gleb's apps (Edge, VS Code, Word, Claude Desktop, the Cowork VM) are his to close: name them with their memory and ask.
The message names the step, the readings against their floors, the biggest consumers, what you can free yourself (with
sizes, listed), and one question:

> Paused before the 60 s render: C: has 9.8 GB free (floor 12) and RAM 1.7 GB (floor 2). Biggest users: dev server
> 3.4 GB, Edge 2.9 GB. I can restart the dev server and clear this run's preview renders (0.6 GB, listed below). Close
> Edge tabs if you can. Go ahead?

## 8. Cleanup

**In the run, no prompt: only what this run created.** Temp frames, `_gifframes`, `_sub`; preview renders a later
render superseded; review stills from passed rounds; this run's `.next-build` after its QA; this run's servers,
browsers, `tail` monitors and helper shells (by recorded PID); Playwright temp profiles of browsers this run killed.

**After a run, list first and get Gleb's approval per tier.** Anything this run did not create goes through a list.

| Tier | Items | How |
|---|---|---|
| Regenerable | lab `out/` folders, older `qa/shots` rounds, `.next` and `.next-build*` in projects | `node "$LIB/lab/clean.mjs" [dirs]` lists; `--yes` deletes exactly that list after approval |
| Temp | `%TEMP%\playwright_chromiumdev_profile-*`, Claude scratchpads from before today, npm `_cacache` | list with sizes; never npm `_npx` or the uv cache while Claude runs |
| Needs a decision | project transcripts, ms-playwright browsers (0.81 GB), `vm_bundles` (only after quitting Claude Desktop) | ask |
| Never | project folders, `node_modules`, `gallery/`, `templates/`, `kit/`, `prompts/`, Chrome User Data, emptying the Recycle Bin | Gleb does these himself |

Final MP4s live outside `out/` (a `deliverables/` folder beside the piece), because `clean.mjs` treats `out/` as
regenerable. After a heavy session, recommend a reboot: it resets the pagefile and ends orphans.

## 9. End of run

1. Stop every server, browser, `tail` monitor and helper shell this run started. A process started in the background
   from Git Bash reports a shell PID; find the Windows PID by port and stop the tree:

   ```bash
   netstat -ano | grep -E ':(3000|3100) .*LISTENING'      # last column is the PID
   taskkill //PID <pid> //T //F
   ```
   PowerShell: `Get-NetTCPConnection -LocalPort 3100 -State Listen | Select-Object OwningProcess`, then
   `Stop-Process -Id <pid>`.
2. Delete this run's `.next-build`, temp frames and superseded previews (section 8, in-run tier).
3. `node "$LIB/lab/status.mjs" --json` and write C7: disk and RAM before and after, the heaviest step and its peak, guard
   refusals, cleanup done, servers stopped.
4. List leftovers this run did not create for Gleb (section 8); recommend a reboot after a heavy session.

## 10. What happened on alikhver.com (Oct 24 to 27, 2026)

- **RAM ran out first, and Windows turned it into a disk problem.** The commit limit is RAM plus the pagefile, and a
  system-managed pagefile grows when committed memory nears that limit, even when little is swapped. The pagefile grew
  from 9.3 to 16.8 GB on the SSD while its in-use part never passed 2.4 GB. Node heaps, a build's 22 workers, Chrome,
  VS Code and Claude all commit memory they never touch.
- **The disk fell in steps of 5.5 GB,** nine times within 10-minute windows: 1 to 2 GB of pagefile plus 3.5 to 4.5 GB
  that appeared while a dev server ran at 2.1 to 3.5 GB (or a production build ran) and came back when it restarted.
- **Nothing shared a budget.** Up to 4 agents and two overlapping workflows each started builds, headless browsers with
  software WebGL, `tsc` and Python image diffs on a baseline that already left 4 to 6 GB free.
- **A full disk broke the dev server** (500, ENOSPC, truncated chunks that looked like hydration bugs), which led to
  more fix rounds and more builds.
- **Leftovers raised the floor:** 57 `tail` processes, a burst of 33 Python processes (1.1 GB), 17 PowerShell shells, an
  orphaned production server, 87 Playwright profiles in `%TEMP%`.
- **The alarms fired at the cliff edge** (4 GB of disk, 5 GB of dev server). The low point was 2.3 GB of free disk.

Each rule above answers one of these: the commit and pagefile floors, the dev-server restart at 3 GB, one heavy job
under the lock, streamed renders, contact-sheet review, PID-tracked cleanup, and a preflight before every heavy step.
