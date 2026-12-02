# Learnings

Most of this library's knowledge lives in the skill references, which both skills load on demand. This file is the index to it, plus the mistakes log. Paths under `skills/` are the repo mirror; the installed copies under `C:\Users\alikh\.claude\skills\` are identical.

Contents
1. Where each kind of lesson is kept
2. Machine and resources
3. Frame-exact rendering
4. Direction and taste
5. Mistakes and lessons

## 1. Where each kind of lesson is kept

| Topic | File |
|---|---|
| Machine budget, thresholds, the lock, Next.js rules, agent limits, end-of-run cleanup | `skills/motion-design/references/machine.md` |
| Every lab command, render modes, fixes for common failures, bootstrap on a new machine | `skills/motion-design/references/lab.md` |
| Making Motion frame-exact, with the still-unverified list | `skills/motion-design/references/motion-render.md` |
| Every timing, easing, spring, beat and contrast number | `skills/motion-design/references/numbers.md` |
| Direction craft, review phrases | `skills/motion-design/references/directing.md` |
| Engine traps (three.js r186, GSAP, Remotion, CSS) | `skills/motion-design/references/engines.md` |
| Taste bans that earned their place, dated | `prompts/ban-list.md`, "Learned" |
| Interview method and Gleb's standing defaults with evidence | `skills/motion-director/references/interview.md` |
| Per-piece build notes and gotchas | `gallery/<piece>/PROCESS.md` and the Part C build log in `gallery/<piece>/prompt.md` |
| Resource postmortem of the alikhver.com build (local only, gitignored) | `reference/research/2026-11-01-director/resource-postmortem.md` |

## 2. Machine and resources

- The laptop ran out of disk during the alikhver.com build (Oct 24 to 27, 2026): RAM filled, Windows grew the pagefile, free space fell to 2.3 GB. Dev servers, builds and headless browsers from parallel agents did it together. The guard floors, the machine-wide lock and streamed renders came out of this. Detail: `machine.md` section 10.
- On 2026-11-01 the pagefile grew from 9 to 22 GB on disk while CIM reported 14; `status.mjs` measures the real size on disk.
- Full-size PNG stills pushed review transcripts to 18 to 31 MB; labeled JPEG contact sheets replaced them.
- Two workflows overlapped twice on alikhver.com; one workflow at a time.

## 3. Frame-exact rendering

- Motion 14.6.0 is frame-exact only under manual timing (`MotionGlobalConfig.useManualTiming = true`, `processFrame`). Verified with 14.6.0; see `motion-render.md`.
- The dev server once served truncated chunks that looked like hydration bugs; live QA runs on a production build.

## 4. Direction and taste

- A motion doc that stacked dated overrides above an untouched body went stale in four places on a past site; director prompts edit in place and move superseded blocks to `# Archive` (`prompts/director-prompt.md` rule 7).
- A typed count drifted from its data within days; counts are data-bound (rule 9).

## 5. Mistakes and lessons

- 2026-12-02: `prompts/director-prompt.md`, `prompts/always-web.md`, `README.md` and both skills told the builder to pass `save-piece.mjs --push` by default. That commits to `main` with an AI co-author line and pushes to a public repo, which the global rules forbid. The docs now say save locally and open a PR. The code in `lab/lib/git.mjs` still does it if `--push` is passed (open in `docs/STATE.md`).
- 2026-12-02: the lab enforces a no-en-dash, no-em-dash rule (`lint-director.mjs` row G4 FAIL, `audit.mjs --copy` FAIL) that the global rules dropped. RESOLVED 2026-12-02: Gleb had both checks removed; the lab has no dash rule now.
