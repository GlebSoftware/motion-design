# Director prompt: the format

A director prompt is one markdown file per piece. The motion-director skill writes it from Gleb's words, Gleb edits
Part A, and the motion-design skill builds from it and writes Part C back into the same file. At save the file becomes
the gallery entry's `prompt.md`, so the direction, the build log and every follow-up stay together.

`$LIB` is the library root (`C:/Users/alikh/Desktop/Vibecoding/motion-design`). Prompts live at
`$LIB/prompts/directed/<yyyy-mm-dd>-<slug>.director.md`. Copy the blank template (section 1) to start one; sections 2 to 9
are the rules both skills follow. Web prompts also point at [always-web.md](always-web.md), and every prompt's B8 starts
from [ban-list.md](ban-list.md). Check a prompt with `node "$LIB/lab/lint-director.mjs" <file>` (light, no browser).

## Contents

1. [Blank template](#1-blank-template)
2. [Rules the format enforces](#2-rules-the-format-enforces)
3. [File naming and lifecycle](#3-file-naming-and-lifecycle)
4. [Sections by TYPE](#4-sections-by-type)
5. [Output tables](#5-output-tables)
6. [Timeline grammars](#6-timeline-grammars)
7. [What binds the builder](#7-what-binds-the-builder)
8. [Part C: the build log](#8-part-c-the-build-log)
9. [BUDGET block](#9-budget-block)

## 1. Blank template

````markdown
# <Title>: director prompt v1

> TYPE: video | web | both  ·  SCOPE (web): effect | section | site  ·  GENRE (video): <ad-30 | ad-60 | loop | launch-film | explainer | sting | kinetic-type | 3d-product | music | short-animation>
> MODULES (web): <load-intro, scroll-scene, 3d-hero, transition, cursor, loader, micro, text-reveal, data-viz, demo>
> STATUS: draft  ·  MODE: GATED | AUTONOMOUS  ·  Updated <YYYY-MM-DD>
> PROJECT: <absolute path | standalone>  ·  THIS FILE: <absolute path>  ·  GALLERY: <set when saved>
> Gleb edits Part A. Part B is direction: the builder may tune it and reports every change in Part C.
> Builder: the motion-design skill. It never adds copy, facts, scenes or components that this file does not name.

## Revisions (newest first)
- v1 <date>: written from <voice ramble | notes | prior brief> and batch <n> (<answered | unanswered, defaults in use>).

# Part A. Decide

## A1. What Gleb asked for
> "<verbatim quote>" (<voice | text>, <date>)
Answers: B1 "<verbatim>" · B2 "<verbatim>".
In one line: <interpretation>. Full ramble: Receipts.

## A2. Goal
<One sentence, 30 words or fewer: who sees what, within what budget (seconds, swipes, frames), then does or feels what.>
First 3 s of motion are about: <subject>.
Success test: <a check that a named still, a count or a tool can prove>.

## A3. Output
<VIDEO table and/or WEB table from section 5; TYPE both fills both and names the primary deliverable: site or film>

## A4. Copy
| ID | Text (verbatim) | Status | Source | Where |
|---|---|---|---|---|
| L1 | <...> | LOCKED (Gleb, <date>) | <ramble / file:line> | <shot or component> |
| D1 | <...> | DRAFT | director | <...> |
Copy rules in force: <project CLAUDE.md rules>; <case rule>.

## A5. Facts and disclosure
| ID | Claim | Source | Status | Used in |
|---|---|---|---|---|
| F1 | <...> | <Gleb, date / file:line / URL> | OK / TO CONFIRM (default: <...>) | <...> |
| X1 | <...> | retracted by Gleb, <date> | EXCLUDED | never |
Data-bound counts: <{NAME from path}>.
Disclosure: Named <...> · Anonymized as <...> · Withheld <...> · Never shown <...>.

## A6. Assets
| Asset | Path | License / owner | Use | Status |
|---|---|---|---|---|
Logos are never redrawn. Product UI is rebuilt from tokens; screenshots of it stay out. Fonts without a license file in
the repo are swapped to Geist. Missing assets are PLACEHOLDER.

## A7. Open questions
| Q | Question | Blocks | Default if unanswered |
|---|---|---|---|

## A8. Decisions the director made
| # | Decision | Why (quote, rule or evidence) | To change it, edit |
|---|---|---|---|
PARKED: <ideas kept for variants>

# Part B. Direct

## B1. Concept
CONCEPT: <one line>. CENTRAL RULE: <every move is the subject's own mechanism: ...>.
OBJECTS: <2 to 4 objects drawn from the subject; nothing else moves>. CARRIER: <what travels between shots or sections>.

## B2. Look
Palette (from <template TOKENS | repo tokens file | brand>): ground <hex>, ink <hex>, accent <hex> (only on: <...>), neutral <hex>. No other hues.
Contrast (computed): <pair: ratio> for every text/ground pair, including over moving grounds and floods.
Type: <role: family weight size/line tracking>; minimum reading size <px>; tabular figures on counters.
Shape and texture: radius <px>; shadow <one value | none>; grain <percent, seeded, dropped on ?gif=1>; gradients <none | the one>.
(3D) MODEL: units, dimensions, bevels, parts, never-change list; materials and lights as numbers.

## B3. Motion tokens
| Token | Value | Used for |
|---|---|---|
| enter | cubic-bezier(<...>), <frames or ms> | arrivals |
| exit | cubic-bezier(<...>), 40 to 50 percent of enter | departures |
| move | cubic-bezier(<...>) | camera, wipes, scrubbed moves |
| <spring> | zeta <n>, <Hz> (<overshoot>, settles <s>) | position and scale only |
| push | 1.00 to 1.03 per hold | holds |
| stagger | <values> | siblings |
| follow (web scroll) | critically damped, zeta 1, 3.5 Hz | scene reads scroll |
Rules: one hero per shot or viewport; secondaries 50 to 70 percent travel, 100 to 200 ms later; ambient under 5 percent;
opacity and color never spring; text never overshoots; camera settles slower than its subject.
(3D) CAMERA: fov, elevation, orbit range, push-ins with time and ease; never parked.

## B4. Timeline
<VIDEO: SHOTS table (section 6). WEB: COMPONENT blocks (section 6). BOTH: COMPONENT blocks with LAB lines + CUES
(section 5) + FILM SHOTS + FILM block (section 6).>

## B5. Sound
<video: mode, bed, cues (in SHOTS), mix, VO, captions, license; ad-60 asks Gleb for a licensed track first, synthesized
score (score.mjs) is the fallback> <web: "none" unless a demo; Web Audio after the first click, with mute>

## B6. Versions, devices and fallbacks
<video: aspects as LAYOUT[aspect], text safe areas, cutdowns as scene lists, GIF pass>
<web: devices, tiers, poster as frame 0, reduced-motion twin per component, a11y floor = $LIB/prompts/always-web.md>

## B7. Budget
Performance (web): $LIB/prompts/always-web.md budgets, overrides: <...>.
Render (video): <frames × blur ÷ (3 to 9 frames per s) = <n> min>; previews before finals.
Machine: <BUDGET block, section 9>.

## B8. Banned
Everything in $LIB/prompts/ban-list.md, plus:
- (hard) <...; every EXCLUDED fact>
- (default) <...>

## B9. QA
Gate (MODE GATED): <beat map or state list> + 4 to 6 named stills <IDs> before the full build.
| ID | When (f, t, u, vh or state) | Device or aspect | The viewer should see |
|---|---|---|---|
Checks: <lab commands>. Acceptance: <the numbers that make it done>.

## B10. Start
Use the motion-design skill with this file. Read <CATALOG, gallery pieces, exemplars, references>. Start from <template or
gallery piece>. Build in <prototype path>; integrate into <src paths> after approval. Tokens live in <file>; no inline
numbers. Stop at the gate. Then build, review 2 to 4 rounds, render or integrate, save to the gallery with this file as prompt.md.

# Part C. Build log
<written by motion-design; see section 8>

# Receipts
<the full ramble verbatim, every batch answer verbatim, every chat follow-up during the build verbatim, dated; private
names, figures and contact data replaced by [client], [figure], [contact] (rule 11)>

# Archive (superseded; never build from this)
````

## 2. Rules the format enforces

1. **One file per piece.** A whole site gets a *site motion system* prompt (global tokens, rank, bans, chrome) plus one
   prompt per set piece, each linked from the system prompt. A site brief that names seven centerpieces in passing leaves
   the builder to invent all seven; a file each gives every set piece its own numbers and its own gate.
2. **Each number is stated once.** B2 holds colors and type, B3 holds curves and springs as named tokens, and the timeline
   refers to token names. Frames are derived (`frame = round(beat × 60 / BPM × fps)` or `round(t × fps)`): edit the beat
   or the second and recompute the frame. A number written in two places drifts on the first edit.
3. **IDs on everything Gleb names in voice mode:** L1 locked copy, D1 draft copy, F1 facts, X1 excluded claims,
   Q1 open questions, S1 shots, C1 components, H01 named stills. "Make S3 shorter" then needs no guessing. Part C
   sections are cited as "Part C C3"; a bare C<n> means a component.
4. **Status tags:** LOCKED (the builder may not change it), DRAFT (Gleb may edit; the builder may not), TO CONFIRM (a
   default is in use until Gleb answers), EXCLUDED (never shown; repeated in B8), PLACEHOLDER (blocks publishing; drafts
   and prototypes may carry it). Publishing means shipping the site and the gallery push; a prototype, a gate and a
   local gallery save are not publishing. LOCKED takes Gleb's words: a transcribed name or a hedged CTA nobody heard
   read back stays DRAFT or TO CONFIRM.
5. **No adjective without a number** outside A1 quotes and the A2 goal sentence. Feelings go through the feel tables in
   the motion-director skill's `references/interview.md`: "premium" becomes an ease, a duration and a spring.
   `lint-director.mjs` flags the usual offenders (rubric G3).
6. **Gleb's writing rules apply to the prompt itself:** no "X, not Y" contrasts, no hedges. Project copy rules come
   from the project's `CLAUDE.md` and are listed in A4.
7. **Edits happen in place.** The new value replaces the old one and the old value stays inline with its version:
   `HOLD C 1.2 s (v1: 1.5 s)`. A dated line goes into Revisions with Gleb's words. Superseded blocks move to `# Archive`.
   A motion doc that stacked dated overrides above an untouched body went stale in four places on a past site, and the
   builder followed the stale body.
8. **Part A fits on one screen:** 80 non-blank lines from `# Part A` to `# Part B`, headings included (100 for an ad with
   cutdowns). Part B is as long as the modules need, inside a cap on prose words in Parts A and B, where table rows,
   fenced blocks (BUDGET, grammars) and headings do not count: video of 30 s or less without cutdowns 1,500; an ad with
   cutdowns or a film over 30 s 2,500; one web effect 2,000; a web section 3,000; TYPE both 3,000. Anything bigger
   splits into a system prompt and set-piece prompts. `lint-director.mjs` row G10 counts both and warns.
9. **Counts are data-bound.** Write `{PLAN_COUNT from src/content/plans.ts}` and let the build read the number. A typed
   count drifted from its data within days on a past site.
10. **Bans are tagged** `(hard)` or `(default)`. Hard covers legal, safety (flashes), disclosure, brand and every EXCLUDED
    fact; nobody overrides them. Default covers taste; Gleb lifts one for a piece with a dated revision. Two taste bans on a
    past site needed lifting later, and the tag says up front which bans can move.
11. **The library is public.** `prompts/directed/` and `gallery/` are pushed to github.com/GlebSoftware/motion-design.
    Client names and client figures, private or research data, personal contact data (email, phone, address) and
    credentials stay in the project: the prompt points at them by path (rule 9's form), and Receipts mark them
    `[client]`, `[figure]`, `[contact]`. `save-piece.mjs` scans for contact data and secrets and refuses `--push` on any
    hit; a scan cannot know which names belong to clients, so the prompt keeps them out from the first draft.

## 3. File naming and lifecycle

| Item | Rule |
|---|---|
| Path | `$LIB/prompts/directed/<yyyy-mm-dd>-<slug>.director.md`, in the library even when the build happens in a project. The slug uses save-piece's `slugify` (lowercase, hyphens, 60 characters at most) and matches the future gallery folder. |
| Site systems | `<date>-<project>-motion-system.director.md`, with a link to each set-piece prompt. |
| Project pointer | When the project keeps its own motion doc (a `MOTION_SCRIPT.md`, a brief), add one line there pointing to the library file. One editable copy exists; two copies drift. |
| Versions | `v<N>` in the title; every edit bumps N and adds a Revisions line. |
| Status flow | `draft` → `approved` (Gleb says go) → `building` → `built` → `saved` (gallery path written into the header's GALLERY). |
| At save | `save-piece.mjs <piece> --kind <type> --prompt <this file>` copies it to `gallery/<date>-<slug>/prompt.md`. Without `--prompt`, save-piece picks up a sibling `*.director.md`. The library file stays as the record. |
| Push | Finished pieces reach GitHub through a pull request: save locally (no `--push`, which commits to the current branch with an AI co-author line and pushes), commit on a feature branch, open a PR, Gleb merges. Any PII scan hit is fixed before the commit. |
| Index | `catalog.mjs` lists `prompts/directed/` (title, type, status, date) in `CATALOG.md` under "Directed prompts". |

## 4. Sections by TYPE

| Section | video | web | both |
|---|---|---|---|
| A1, A2, A4 to A8, B1, B3, B8, B9, B10 | required | required | required |
| A3 Output | VIDEO table | WEB table | both tables + "primary deliverable: site or film" |
| B2 Look | required (template TOKENS unless brand) | required (read from the repo's tokens) | one tokens file the site and the film both import |
| B4 Timeline | SHOTS | COMPONENT blocks | COMPONENT blocks (each with a LAB line) + CUES + FILM SHOTS + FILM block |
| B5 Sound | required for MP4 | one line: "none" | film part only |
| B6 | VERSIONS (aspects, cutdowns, GIF) | DEVICES, TIERS, FALLBACKS | both |
| B7 Budget | render + machine | performance + machine | all three |
| (3D) MODEL in B2, CAMERA in B3 | when 3D | when 3D | when 3D |

On top of the matrix, each genre and module adds required lines. The full checklists live in the motion-director skill
(`references/genres-video.md`, `references/modules-web.md`).

- **Video genres** list the numbers that must appear. For ads: duration and frames per cut, BPM and frames per beat, hook
  end frame, product-visible frame (3 s or earlier for performance ads), CTA start frame, end-card duration, words per
  shot and per cut, VO word count, safe-area pixels per aspect, caption tokens, contrast ratios, loudness, cutdown scene
  lists, render budget.
- **60 s ads** ask Gleb for a licensed music track by default (A7, with "synthesized score" as the default if unanswered):
  synthesized scores hold up at 30 s and thin out over 60 s. The track's license covers paid placement or the ad stays organic.
- **Web modules** each require block lines. Always: TRIGGER, FRAME, STATES/SHOTS, REDUCED, QA. Scroll scenes add SCROLL
  MAP. Scroll scenes, 3D and loaders add MOBILE, PERF, FALLBACK and A11Y (keyboard scrolling, content in the DOM, the
  static twin). Transitions, cursor, micro-interactions and demos add INPUT. Anything interactive adds A11Y.

## 5. Output tables

**VIDEO**

| Key | Value |
|---|---|
| Canvas | <W x H> (<aspect>); master aspect chosen before frame 1 |
| fps | <24 filmic / 30 ads and launch films / 60 UI or 3D loops / GIF 25> |
| Duration | <s> s = <frames> frames (0 to <frames - 1>) |
| Loop | <no / yes: frame N-1 flows into 0 by <occlusion / matched position and velocity / both at rest>> |
| Clock | <beats at BPM <n>: 1 beat = <fps×60/BPM> f, 1 bar = <4 beats> f / seconds> |
| Engine | <one self-contained HTML file, engine + pinned version> |
| Template / start | <$LIB/templates/<name> / gallery/<piece>> |
| Exemplars | <slugs, read for structure only> |
| Text safe area | <px box per aspect> |
| Variants | <cutdowns as scene lists; aspects as LAYOUT blocks> |
| Deliverables | <path, W×H, fps, frames, codec, audio, loudness per file> |

**WEB**

| Key | Value |
|---|---|
| Placement | <repo, route, section, mount file; above or below the fold; what follows it> |
| Trigger and repeat | <load / scroll-scrub / in-view once / hover / press / drag / route / state / idle>; <repeat rule> |
| Stack | Fixed: <framework, router, styling, motion libs with pinned versions>. Suggested: <libs the builder may swap to meet budgets> |
| Tokens | <file(s)>; no inline numbers |
| Devices | desk1536@1.25 (Gleb's Surface Pro 9, Iris Xe, primary) · desk1920@1 · phone390@3 · WebKit smoke <yes/no> |
| Prototype → integration | Prototype at <standalone path>; integrate into <src paths> after approval. Works only in <folders>; never edits <paths> |
| Speed caps | copy readable by <0.65 s>; loader ≤ 1.4 s; content within <3 to 4> swipes of 311 px (phone flick 750 px) |
| Lab mode | <yes: renderAt maps t to intro/u/r/state for QA stills and a future film | no: live only> |

The device names match `perf.mjs --device desk1536 | desk1920 | phone390`.

**CUES (TYPE both; lives in B4)**

| cue | site clock | film clock (<s> s, <BPM>) | note |
|---|---|---|---|
| intro | 0 to 1.6 s from first paint | 2.0 to 3.6 s | copy readable at 2.65 s |
| <...> | u <a> to <b> | <s> to <s> (<n> beats) | holds stretched to 0.3 s/word + 0.5 s |
| hook, CTA, end card | (empty) | <...> | film only |

The cue table lives in one data file both deliverables import (`cues.ts` or a JSON block), so retiming the site retimes
the film.

## 6. Timeline grammars

### VIDEO: SHOTS

```
Clock: beats at 120 BPM (frame = round(beat × 60 / 120 × 30) = beat × 15). Frames are derived; edit beats.
| # | Beats | Seconds | Frames | Hero move (tokens) | On screen (IDs) | Hands off by | Sound |
| S1 HOOK | 0 to 3 | 0.00 to 2.00 | 0 to 59 | <one hero move with token names> | D1 | <carrier / match cut / cut on beat> | <cue> |
Hold check (0.3 s/word + 0.5 s): D4 needs 1.7 s, gets 2.8 s · ...
CAMERA (one line per shot that moves it; object moves stay in the Hero column):
CAM S2: pull back 1.00 to 0.62 on <token>, beat 4 (f 60) to beat 6 (f 90); origin <x, y>; layer <picture | all>
```

The Hero column holds object moves only; the camera gets its own CAM lines, so "A grows" never reads as either. For
every named pose, check the hero's position and its neighbors against the frame edges at that frame (a camera that
follows on a softer spring than its subject lands off center). A copy ID's landing goes in its On screen cell as
"D5 on reveal, beat 31 (f 465)": the linter measures the hold from there.

### WEB: COMPONENT block

```
## C<n>. <ComponentName> (owner: <file>) (module: <module>[, <module>])
TRIGGER.  <type>; repeat <rule>
FRAME.    <route, section, z-index, box per breakpoint; what is underneath; what it hands off to>
SCROLL MAP. (scroll) P = clamp(<min px>, <k> × 100lvh, <max px>); u = (scrollY - top) / P; release r over <0.5 lvh | 1 lvh phones>
          | u desktop | u phone | segment | px @1536x864 | px @1920x1080 |   swipe landings: 311 px desktop, 750 px flick
STATES / SHOTS. <t | u | state range>: <one hero move>, <token>, <stagger>; handoff
INPUT.    <pointer, keyboard, touch; interrupt policy>
MOBILE.   <breakpoint, tier, what changes>
REDUCED.  <static twin>
FALLBACK. <poster, no-JS, no WebGL2, context loss>
A11Y.     <roles, names, focus, live regions, contrast>
PERF.     <counts, DPR, chunk size, render-on-demand rule, overrides>
NEVER.    <what must not move here>
LAB.      <renderAt mapping (t → intro, u, r, state) | none: live only>
QA.       <named still IDs>
```

### BOTH: the bridge

One piece serves the site and the film. The spine is written once: GOAL per deliverable, CONCEPT, COPY, FACTS, LOOK
tokens in one file both import, MOTION tokens, BANNED. Then:

- **COMPONENT blocks, each with a LAB line.** The dual-mode piece has one `drawFrame(state)`; `renderAt(t)` calls it in
  lab mode (`?render=1`, with `?t= ?u= ?r= ?tier=phone|still ?reduced=1 ?nostep=1` for QA) and an on-demand loop calls
  it live.
- **CUES** (section 5) in one data file.
- **FILM SHOTS:** the SHOTS grammar, where each row names its cue or says "film only".
- **FILM block:**

```
FILM
OUTPUT.   <16:9 1920x1080 | 1:1 1080x1080 | 9:16 1080x1920 | 4:5 1080x1350>; fps 30 (60 for a UI or 3D showcase)
TIME.     <30 | 60> s at <BPM> (120 default: 30 s = 60 beats = 15 bars); cuts on beats, layout changes on bars
ARC.      30 s: hook by 1 to 2 s, thesis 2 to 6 s, the effect as the mechanism 6 to 20 s, proof 20 to 25 s,
          CTA and wordmark held 1.5 to 2 s or longer at 25 to 30 s. 60 s: brand-film arc, one feeling, brand at the end.
          Cutdowns (15 s, 6 s) as cue subsets.
CURSOR.   scripted; it causes every state change; ≤ 65 px/frame; aims where the target lands; press dip 15 percent
CAPTIONS. ≤ 7 words, burned in, one layer at a time, inside the 9:16 safe area
SOUND.    <none | synthesized cues | licensed track>; -14 LUFS, -1 dBTP; works muted first
EXPORT.   MP4 H.264 High yuv420p faststart; GIF pass on ?gif=1 at 25 fps when needed
ORDER.    <site first | film first>; first QA gate: <site stills | film beat map>
```

Translation rules, site to film:

| On the site | In the film |
|---|---|
| The user's scroll speed | A designed speed, starting at 10 s per u; holds ≥ 0.3 s/word + 0.5 s; when unsure, half speed |
| Holds are static between swipes | Holds carry a 1 to 3 percent push; ambient keeps breathing |
| Ambient stops (render on demand, the 5 s rule) | No frozen stretch over 0.5 s without a push (rubric V4); one deliberate stillness of 400 ms or more as punctuation |
| Interruptible springs, reduced motion | Closed-form springs on the beat grid |
| Pointer parallax | A scripted cursor or a camera drift with intent |
| Captions triggered by holds | Captions on the beat, readable at phone size |
| Desktop layout with a copy column | 16:9 from the desktop poses; 9:16 recomposed from the phone tier poses (a crop of the 16:9 loses the copy); 1:1 recomposed |
| Real page chrome | Rebuilt from tokens; a device frame only when minimal |
| (film only) shake, white flashes | stay in the film; they never travel back to the site |

Build order: with the site primary (the usual case), build the component with its lab mode from day one, ship the site,
then direct the film on top of the cue table. With the film primary (an ad with a deadline), build under the render
contract first, then wire the same tokens and cue table to the live clock.

### Named stills

B9's table converts one to one into the `stills.json` that `stills.mjs --named` reads:
`[{"id":"H01","t":1.25,"should":"..."}]`. Frames convert with `t = f / fps`; u, vh and state rows convert to t through
the component's LAB line. The gate shows 4 to 6 of them; the rest are checked from sheets.

## 7. What binds the builder

Reading order: the header (TYPE, STATUS, MODE), the newest Revisions line, all of Part A, all of Part B, then Part C when
resuming. The director prompt replaces motion-design's own "brief in numbers" step: the builder checks it, then writes the
template's TOKENS from B2 and B3 and its SCENES or component specs from B4. Nothing is retyped.

| Director prompt | motion-design brief line | Binding? |
|---|---|---|
| A2 Goal | GOAL | binding |
| A3 Output | OUTPUT, TIME | binding (format, size, fps, duration, placement, the fixed part of the stack) |
| A4 Copy | "lock any copy" | L lines binding; the builder may not change D lines either |
| A5 Facts | "every product fact" | binding; EXCLUDED never shown |
| A6 Assets | inputs | binding rules (no redrawn logos, no screenshots, licensed fonts) |
| B1 Concept | SHOTS rule | direction |
| B2 Look | LOOK (+MODEL) | brand values binding; template defaults tunable |
| B3 Motion | MOTION (+CAMERA) | tunable, reported |
| B4 Timeline | SHOTS / component specs | tunable, reported; adding a shot or component is forbidden |
| B5 Sound | SOUND | mode and license binding; cue placement tunable |
| B6 Versions / devices | QA, export | binding (aspects, tiers, reduced-motion twins, a11y floor) |
| B7 Budget | (new) | binding |
| B8 Banned | BANNED | (hard) binding; (default) binding unless Gleb overrides |
| B9 QA | QA | gate binding in GATED mode; checks binding |
| B10 Start | library check, template | direction |

The builder never: adds copy, facts, scenes or components; changes L lines, D lines, FACTS or OUTPUT; skips the gate in
GATED mode; passes `--force` (only Gleb can, in chat); starts a second heavy job while one runs. Part A is Gleb's, so a
change there goes to him as a C3 row marked "Needs Gleb".

When a section the TYPE requires is missing, the builder fills it, logs it in C2, and in GATED mode shows it at the gate.
When the builder gets a bare request with no director prompt for a piece it will save, it writes a compact director
prompt itself (Part A short), so every gallery entry has a `prompt.md` in this one format.

## 8. Part C: the build log

```
# Part C. Build log
Builder: motion-design, <date>. Files: <created and edited paths>. Started from: <template or gallery piece>. Engine: <name, version>.

## C1. Status
gate shown <date> → approved <date, Gleb's words> → built <date> → rendered/integrated <date> → saved <gallery path>
Gate beat map (video; ad-scenes prints it with probe.mjs --expr "AD.beatmap()"):
| Scene | Beats | Frames | Hero event (f) | Copy (ID, frames on screen, hold s / need s) |

## C2. Decisions added (not in this file)
| # | Decision | Why | Where (file:line or token) |

## C3. Deviations from Part B (any Part A conflict is listed here and needs Gleb)
| Ref (section or ID) | Prompt said | Built | Why | Needs Gleb? |

## C4. Review rounds
- Round <n> (<date>): reviewed <sheet path, still IDs>; notes pointing at frames or u ("f 84: punch peaks 2 f late");
  fixed <...>; BANNED additions <...> (general ones also go to $LIB/prompts/ban-list.md "Learned").

## C5. QA results
audit PASS/WARN/FAIL lines · perf vs budget (p99 vs control p99, main ms, GPU ms, idle frames, first frame after FCP,
LCP element and time, CLS) · loudness · GIF size and frames · safe-area extent · WebKit · reduced-motion stills.
Web: one line per always-web.md acceptance test, with "not run" where no lab command exists yet.

## C6. Deliverables
| File | Spec | Size |

## C7. Resources
disk and RAM before and after (status.mjs); heaviest step and its peak; guard refusals; cleanup done; servers stopped.

## C8. For Gleb
items that need approval; the one obvious next note.
```

**Follow-ups during the build.** Gleb reacts in chat, usually in feelings. The builder translates the note to numbers,
applies the change in place with the old value inline, adds a Revisions line with Gleb's exact words and the numbers,
bumps the version, and copies the words into Receipts. These are the receipts the gallery keeps, so no separate
RECEIPTS.md exists.

## 9. BUDGET block

The director writes this into B7 for every piece; motion-design follows it and records the outcome in C7.

```
BUDGET (16 GB RAM shared with Iris Xe, small SSD)
Machine at writing: <status.mjs --class heavy verdict, date: disk, RAM free, commit headroom, pagefile>
Deliverables now: <e.g. 30 s 1080x1920 MP4 master; then 1920x1080 and 1080x1080 recomposes, one at a time>
Render: streamed MP4 only; previews = <n> named stills + one sheet + one 540p pass; no PNG frame folders
Engine/site: <standalone HTML piece (no dev server) | site effect: prototype standalone, dev server only for integration, QA on a production build>
Heavy steps: <which steps are heavy>; one at a time under the lab lock; never --force
Check: node "$LIB/lab/status.mjs" --class heavy before each heavy step (exit 0 green, 1 amber, 2 red)
Stop and ask if: before a heavy step disk < 12 GB, RAM < 2 GB free, commit headroom < 5 GB or pagefile > 14 GB;
                 at any time disk < 8 GB or RAM < 1 GB; a step would keep > 2 GB of frames
Cleanup: temp frames and superseded previews; keep final MP4s, posters, sheet, source
```

**Job classes.** Heavy: WebGL or three.js renders, stills or audits (`--gpu`); any render with `--blur`, `--scale 2` or
over 30 s of 1080p; variants; `perf.mjs`; WebKit runs; `next build` and dev servers (through `heavy.mjs`). Light: 2D
stills, sheets and audits; 2D streamed renders of 30 s or less; encoding; `lint-director.mjs`; `status.mjs`; `clean.mjs`
listing. Every lab browser takes the machine-wide lock (`%LOCALAPPDATA%/motion-design-lab/heavy.lock`), so browser jobs
queue one behind another.

**Thresholds** (`lab/lib/guard.mjs`; Gleb may override the heavy floors with `MOTION_MIN_DISK_GB` and `MOTION_MIN_RAM_GB`):

| Signal | Light job needs | Heavy job needs | Amber (warn) at |
|---|---|---|---|
| Free disk C: | ≥ 8 GB | ≥ 12 GB | < 20 GB |
| Free RAM | ≥ 1.0 GB | ≥ 2.0 GB | < 4 GB |
| Commit headroom | (heavy only) | ≥ 5 GB | < 8 GB |
| Pagefile allocated | (heavy only) | ≤ 14 GB (warns above 12) | > 10 GB |

Why these numbers: the worst 10-minute swing on this machine was about 8.7 GB of disk (a 5.6 GB step plus pagefile
growth), so a heavy job starts with 12 GB free; a build or 3D render adds 3 to 5 GB of commit charge. The RAM floor trips
on an ordinary day (1.8 GB available with only Claude and Edge open), so a refusal names the biggest consumers and asks
Gleb what to close; agents never close his apps.
