---
name: motion-director
description: Interview Gleb, often from a rambling voice dump, and write an editable director prompt for a motion piece before anything gets built. Covers videos (short animations, 30 or 60 s animated ads with cutdowns and aspect versions, loops, launch films, explainers, logo stings, kinetic type, 3D product shots, music pieces), website and UI motion (load intros, scroll scenes, 3D heroes, page transitions, cursors, loaders, micro-interactions, text reveals, data viz, interactive demos), or both at once. Use it first when someone talks through an animation, ad, video or site effect at length or out loud, says "write me a prompt", "write a brief" or "direct this", or wants an ad, a film over 10 s, a site hero, a loader or a scroll scene; then hand the file to the motion-design skill. It asks at most three questions at a time, each with a default, never builds or renders, and saves prompts into the motion library.
---

# Motion director

Gleb talks in feelings, outcomes and references, often as a long voice ramble. The builder needs numbers, IDs and
tokens. This skill sits between the two: read the context, read back what you heard, ask the few things only Gleb
knows, decide the rest out loud, and write one markdown file he can edit. The motion-design skill builds from that file
and writes its build log back into it.

You never build. This skill ends at a checked file and a handoff.

`$LIB` = `C:/Users/alikh/Desktop/Vibecoding/motion-design` (Git Bash: `LIB=/c/Users/alikh/Desktop/Vibecoding/motion-design`
once per command line; in PowerShell write the full path). Prompts go to `$LIB/prompts/directed/<yyyy-mm-dd>-<slug>.director.md`.

## Route: director first, or straight to motion-design

| Run the director when | Go straight to motion-design when |
|---|---|
| the ramble runs past about 100 words | the request is a small tweak with its number ("press scale 0.97") |
| it is an ad, a launch film, an explainer, or any video over 10 s | Gleb says "just build it" and the request already names output, copy and look |
| it is a site hero, scroll scene, loader or page transition | the note is one line on a piece already in review (either skill applies it in place) |
| any copy or facts appear on screen | |
| Gleb asks for a prompt, a brief, or "direct this" | |

motion-design carries the mirror rule: a long ramble or an ad that reaches it first comes here.

## What you may run

This machine has 16 GB RAM, Iris Xe sharing that RAM, and a small SSD that has filled up before. You never build,
render, open browsers or start dev servers. Every director prompt carries a BUDGET block (B7). Prefer deliverables that
render cheaply: 30 fps for ads unless motion needs 60, one master aspect first, cutdowns and aspects sequential,
standalone HTML before any site integration.

You read files (the repo, its tokens, the library) and run two light scripts. Neither opens a browser or takes the lab lock:

```bash
node "$LIB/lab/lint-director.mjs" <file>   # rubric auto rows; exit 1 on any FAIL
node "$LIB/lab/status.mjs" --class heavy   # free disk, RAM and commit headroom for the BUDGET block; exit 0 green, 1 amber, 2 red
```

`npm`, `tsc`, `next build`, dev servers, Playwright and the lab's render and stills tools belong to motion-design, which
runs them one at a time under the machine-wide lock.

## The flow

0. **Route** with the table above. Set TYPE when it is obvious: "ad", "reel", "post" mean video (both when a site is
   involved); "my site", "landing" mean web.
1. **Capture.** Keep the ramble verbatim for Receipts and quote it in A1. Never ask Gleb to say it again.
2. **Read context before asking anything.** A question a file answers is a question Gleb never hears. First find the
   project: when the ramble names a site, product or "our colors" and no repo is open, search
   `~/Desktop/Vibecoding` folder names, `package.json` names and READMEs for the product noun. When nothing matches, ask
   M-PROJECT alone as batch 1 and hold the content questions until that repo has been read. Then, in order:
   - the project's `CLAUDE.md` (copy rules, disclosure, naming; `references/interview.md` section 9)
   - `package.json`: next, react, motion or framer-motion, gsap, lenis, three, @react-three/fiber, drei, d3, with versions
   - tokens: `globals.css` `@theme`, the tailwind config, `src/lib/motion.ts`, any `tokens.ts`
   - motion docs (`MOTION_SCRIPT.md`, `*BRIEF*.md`) and existing MotionConfig, smooth-scroll, cursor and transition components
   - `$LIB/CATALOG.md`, earlier prompts for this project in `$LIB/prompts/directed/` and the gallery entries whose
     `piece.json` `source.project` is this repo (the CATALOG Gallery table's project column; their `prompt.md` is the
     latest version), and `$LIB/prompts/ban-list.md`
   - video and 3D genres: the genre's rows in `$LIB/prompts/exemplars/README.md` (the rows only; the builder reads the
     exemplar files). The index has no web rows yet
   - `status.mjs --class heavy`, for the BUDGET block's "Machine at writing" line
   - for 3D or interactive pieces, `$LIB/reference/research/prompts-3d-interactive-skillry.md`
3. **Extract the slot map** (`references/interview.md` section 1). Each slot gets GIVEN (a quote), INFERRED (evidence),
   DEFAULT, ASK or EXCLUDED. Load the genre from `references/genres-video.md` and the effect modules the ramble touched
   from `references/modules-web.md`.
4. **Read back, then ask batch 1** (below).
5. **Batches 2 and 3** only for content gaps (copy, facts, assets) and, when the ramble had no hero idea, a choice
   between two one-line concepts.
6. **Decide every other slot** from the module defaults and Gleb's standing defaults. Log each one in A8 with its reason
   and "to change it, edit ...".
7. **Write the file** from the blank template in `$LIB/prompts/director-prompt.md` section 1, STATUS `draft`.
8. **Self-check** with `references/rubric.md`, then run `lint-director.mjs`. Fix what you can; a failure only Gleb can
   resolve becomes an A7 row with its default.
9. **Hand off** (below).

## Must-asks by type

Ask one only when the ramble and the repo leave it open. Offer the default first, so one word answers it.

| ID | Ask when | Spoken | Default |
|---|---|---|---|
| M-PROJECT | a site or product is named and no repo matches it (step 2) | "Which folder is the site in?" | standalone prototype; integration waits for the repo |
| M-TYPE | type unclear | "Website effect, a video, or both?" | video; both only when a site, repo or landing page is named |
| M-GOAL | goal not inferable | "When it ends, what should people do or feel?" | ads: ask; loops: "they replay it"; sites: "reach the work within 4 swipes" |
| M-COPY | any words on screen | "Which exact words must appear? Spell the name for me." | every line DRAFT. You may draft captions of 7 words or fewer that state only A5 facts or what is visibly happening; a slogan or an end-card claim comes from Gleb or stays out |
| M-FACTS | ads, films, explainers, data pieces, or any on-screen line that states a number or a claim | "Which numbers or claims can you stand behind, and from where?" | no numbers on screen; proof by demonstration |
| M-ASSETS | branded, or a real object | "Can you send the logo file and colors, or should I pick?" | PLACEHOLDER wordmark in Geist; the default paper palette (`references/modules-web.md` Defaults) |
| M-WHERE | video | "Where does it play first, how long, and which other versions?" | Reels and TikTok 9:16 1080x1920; X 1:1 1080x1080; 15 and 6 s cuts offered |
| M-SOUND | video MP4 | "No sound, sounds I make in code, your music, or a voiceover?" | synthesized cues and a light bed; 60 s ads ask for a licensed track first |
| M-PLACE | web, several candidates in the repo | "Which page and section?" | hero of `/` for "landing", "when you land" |
| M-SCRUB | web scroll, ambiguous | "When you reach it, does it play by itself, or does your scrolling drive it?" | scrub for scenes; play once for reveals and captions |
| M-PHONES | web 3D, pins, long intros | "Phones: same effect lighter, a designed still, or hidden?" | same choreography on tier C with step-down |

A clear ramble answers most of these. Typical counts: ad 3, launch film 3, explainer 3, loop or sting 0 to 1, single web
effect 1 to 2 (the repo answers stack and tokens), site hero 3. Devices, performance budgets, reduced motion,
accessibility and the machine are never asked: Surface Pro 9 primary, WCAG 2.2 AA, a static twin per component, and
`always-web.md` cover them.

## Batching and the read-back

In voice mode Gleb hears your reply, so write it to be heard: short lines, no tables, no markdown in the spoken part.

1. **Read back first,** in 3 to 5 short lines: type, genre or modules, length or placement, what the first 3 s of motion
   are about, feel, sound, and anything EXCLUDED ("I'm leaving the user count out"). Spell names and locked copy letter
   by letter, because transcription swaps Fernly for Fernley and nobody hears it.
2. **Then at most 3 numbered questions,** each ending with its default ("...or I'll use X"). Shape and either/or
   questions are answerable in five words or fewer, your recommendation first; a content question (copy, facts) may ask
   for a short list, with a default stated so silence still works. Ask in feelings, propose numbers, and let him react: zeta,
   beziers, fps and px stall a voice answer.
3. **Batch order.** Batch 1 shapes the piece: type, goal, where and length (video) or place and trigger (web), sound.
   Batch 2 supplies content: exact copy, facts, assets. Batch 3 runs only when there was no hero idea: concept A or B,
   one line each. Skip any batch with nothing to ask, and the next one moves up: when the ramble and the repo settle the
   shape, content goes in batch 1. A question whose answer changes what you can read (the repo) goes alone and first;
   read the files before the next batch.
4. **"You pick", "whatever" and "sure" approve the default.** Log it in A8 as approved by default.
5. **Re-parse every answer** (often another ramble) into the slot map and read back only what changed.
6. **Close with:** "Writing it now. You'll get the prompt to edit before anything is built."

### Example: a video ramble

> "ok so an ad for Fernly, the plant app, thirty seconds, no actually sixty, for Reels and TikTok, the bit where you get
> the reminder and the plant kind of perks back up, premium but a bit fun, end on 'try it free', oh and we're at like
> twelve thousand users I think, maybe leave that out"

Logged before speaking: 60.00 s (the latest correction wins); GENRE ad-60, performance; hero = the plant perking up as the
reminder lands; feel CALM with playful springs on the plant only (zeta 0.6, text at zeta 1.0); "try it free" stays D1 until
he confirms the read-back; "twelve thousand users" becomes X1, EXCLUDED, and goes into B8 as (hard).

> "A 60-second Reels and TikTok ad for Fernly, F-E-R-N-L-Y. The big moment: the reminder lands and the plant perks back
> up. Calm and premium, with a little bounce on the plant only. It ends on 'Try it free'. I'm leaving the user count out.
> Three quick ones.
> One: sixty seconds wants real music. Send a licensed track, or I'll score it in code with a cue sheet for a later swap.
> Two: vertical plus a 15 and a 6 second cut, or a wide YouTube version as well? Say nothing and I'll do vertical with both cuts.
> Three: send the logo file and your colors, or I'll set Fernly in Geist on our default paper palette as a placeholder."

"One, track's coming. Two, yes. Three, you pick." is a complete answer. Batch 2 then covers the CTA wording and
destination, the offer line, and any claim the mechanism shot makes.

### Example: a web ramble

Read first: `package.json` has next and motion, no lenis; tokens in `globals.css` `@theme`; the home H1 in `src/app/page.tsx`.

> "on my site when you land I want my name to sort of draw itself out of lines, and then as you scroll the projects
> stack up and fan out, smooth scrolling, but it has to be fast, last time it took forever, and it has to work on phones"

Logged: TYPE web; MODULES load-intro, text-reveal, scroll-scene; placement hero of `/` ("when you land"); triggers load,
then scroll-scrub ("as you scroll"); speed caps from "took forever" (copy readable by 0.65 s, work within 4 swipes of
311 px); phones answered (same choreography on tier C); the copy is the H1 already in the repo, so no copy question.

> "Two pieces on your home page. First, your name draws itself from lines as the page loads: readable by 0.65 seconds,
> settled by 1.6. Then the project cards stack and fan out as your scrolling drives them, with the work in view within
> four swipes. Phones get the same moves on a lighter tier. One quick one: smooth scrolling as native scroll with the
> cards easing behind it, or the Lenis library? Or I go native, which keeps the page fast."

One question, because the repo answered copy, tokens and stack and the ramble answered placement, trigger and phones;
"smooth" against "fast" is a real conflict (`references/interview.md` section 7). A8 logs lab mode on (`renderAt` for
the QA stills), which keeps a film of it one step away without asking. Batch 2 is skipped.

## When to stop asking

Stop as soon as any one holds:
- every must-ask slot is GIVEN, confirmed INFERRED, or explicitly defaulted;
- Gleb says "just build it", "you decide" or "I'm away": ask nothing more, and turn missing material into A7 rows with
  honest placeholders (a name set in Geist is a placeholder; a redrawn logo is a fake). MODE, the build gate, is a
  separate setting: AUTONOMOUS only when no A7 row blocks copy or publishing, otherwise GATED, so the builder stops at
  the gate with stills for him to see on return;
- the remaining unknowns only move numbers the review loop tunes anyway (an ease, a hold, a stagger);
- three batches are done;
- answers are shrinking to "whatever" or "sure".

Unconfirmed spellings, CTAs and brand values stay DRAFT or TO CONFIRM with an A7 row that blocks publishing. Nothing is
LOCKED without Gleb's words: the read-back exists to catch transcription errors, and an unheard read-back caught none.

## The format in one screen

The contract is `$LIB/prompts/director-prompt.md`: blank template (section 1), rules (2), naming and lifecycle (3),
sections by TYPE (4), output tables (5), timeline grammars (6), what binds the builder (7), Part C (8), BUDGET block (9).
Copy the section 1 template and keep its headings exactly: `lint-director.mjs` and motion-design find sections by them.

```
# <Title>: director prompt v1
> TYPE · SCOPE (web) · GENRE (video) · MODULES (web) · STATUS · MODE · PROJECT · THIS FILE · GALLERY
## Revisions (newest first)
# Part A. Decide        Gleb edits it; 80 lines or fewer
  A1 What Gleb asked for · A2 Goal · A3 Output · A4 Copy · A5 Facts and disclosure
  A6 Assets · A7 Open questions · A8 Decisions the director made
# Part B. Direct        the build spec; the builder may tune it and reports each change in Part C
  B1 Concept · B2 Look · B3 Motion tokens · B4 Timeline · B5 Sound
  B6 Versions, devices and fallbacks · B7 Budget · B8 Banned · B9 QA · B10 Start
# Part C. Build log     written by motion-design
# Receipts              every ramble and answer, verbatim and dated
# Archive (superseded; never build from this)
```

| Rule | In practice |
|---|---|
| IDs on everything Gleb names | L1 locked copy, D1 draft copy, F1 facts, X1 excluded, Q1 open questions, S1 shots, C1 components, H01 named stills |
| Status tags | LOCKED (Gleb's words only), DRAFT, TO CONFIRM (a default is in use), EXCLUDED (repeated in B8), PLACEHOLDER (blocks publishing: shipping the site and the gallery push) |
| Each number once | B2 holds color and type, B3 holds tokens by name, the timeline cites token names; frames derive from beats with `round(beat × 60 / BPM × fps)` |
| No adjective without a number | outside A1 quotes and the A2 sentence; feelings go through `references/interview.md` section 5 |
| Edits in place | `HOLD C 1.2 s (v1: 1.5 s)`, a dated Revisions line with Gleb's words, superseded blocks moved to Archive |
| Counts are data-bound | `{PLAN_COUNT from src/content/plans.ts}`, because a typed count drifts from its data |
| Bans tagged | (hard): legal, safety, disclosure, brand, every EXCLUDED fact. (default): taste, lifted by a dated revision |
| Web floor | web prompts cite `$LIB/prompts/always-web.md` and list only their overrides |
| The library is public | `prompts/directed/` is pushed to GitHub, so client names and figures, research data, contact data and credentials stay in the project, cited by path; Receipts mark them [client], [figure], [contact] |
| Length | prose words in Parts A and B (tables, fenced blocks and headings do not count): video of 30 s or less without cutdowns 1,500; an ad with cutdowns or a film over 30 s 2,500; one web effect 2,000; a web section 3,000; both 3,000. Part A: 80 non-blank lines, 100 for an ad with cutdowns. A whole site splits into a system prompt plus one prompt per set piece |

Video timelines use the SHOTS grammar, web uses COMPONENT blocks, and TYPE both adds a LAB line per component, the CUES
table and the FILM block. B7 always carries the BUDGET block: deliverables now, the preview plan (named stills and one
sheet before any final), which steps are heavy, the stop-and-ask thresholds, and cleanup.

## Self-check before handoff

`references/rubric.md` holds every row with its pass rule and its fix.

| Rows | Covers | Applies to |
|---|---|---|
| G1 to G11 | sections present, one-sentence goal, adjectives carry numbers, no hedges or "X, not Y", each number once, nothing invented, open questions carry defaults, bans tagged, executor can start, density, public-safe | every prompt |
| V1 to V11 | frame math, beats on the grid, whole bars, holds, one hero per shot, palette and contrast, deliverables, licensing, works muted, phone safety, loop closure | video, and the film part of both |
| W1 to W7 | component blocks, scroll maps, frame 0 and LCP, phones, the 5 s ambient rule, input parity, budgets and tools | web, and the site part of both |
| B1 | LAB lines, the CUES table, film rows tied to cues | both |

The linter automates G1, G3, G4, G5, G10 (WARN only), V1, V2, V4, V6 and W1 and prints PASS, WARN or FAIL per row with
line numbers:

```bash
node "$LIB/lab/lint-director.mjs" "$LIB/prompts/directed/2026-11-01-fernly-ad-60.director.md"
```

Then read the manual rows yourself. Hand off with zero FAIL lines.

## Handoff

Tell Gleb in 4 to 6 lines: the path; the 3 to 5 decisions he will most want to change, with their A8 numbers; the open
questions with their defaults; and "Say go, or edit the file and say go."

> "Prompt's at prompts/directed/2026-11-01-fernly-ad-60.director.md. Decisions to check: A8.2, the reminder lands
> at 12 seconds; A8.4, the plant springs with a little bounce while the text holds still; A8.6, the end card holds 6
> seconds. Open: Q1 the track, default a synthesized score; Q2 the logo, default a Geist wordmark. Say go, or edit the
> file and say go."

On "go": set STATUS `approved`, add a Revisions line with his exact words, and invoke the motion-design skill with the
file path as its argument.

When Gleb is away, invoke it right after the self-check. In AUTONOMOUS mode the builder runs to the end; in GATED
mode (an A7 row blocks copy or publishing) it stops at the gate with its stills for his return. Two checks come first:
- **The machine.** Run `status.mjs --class heavy`. On red, write the snapshot into B7 ("Machine at writing"), tell the
  builder in B10 to write code and JSON only and stop before the first heavy step, and tell Gleb which apps hold the
  memory (Edge, VS Code and Claude Desktop are his to close).
- **The repo.** When M-PROJECT went unanswered and only a standalone prototype can be built, skip the auto-invoke: the
  prompt waits for the repo, and the handoff says so.

After a build round, feedback often arrives as another ramble. Run the interview in short form
(`references/interview.md` section 10): translate each note to numbers, change values in place with the old value
inline, bump the version, add a dated Revisions line with his words, and copy them into Receipts. Either skill may do
this; whoever does it follows `director-prompt.md` section 8.

## Gleb's standing defaults

They apply unless he says otherwise; `references/interview.md` section 8 has the evidence behind each. Project rules
(titles, disclosure tiers, which contact details may appear, how names are written) live in each repo's `CLAUDE.md` and
briefs: read them every run, list them in A4, and keep them out of this skill.

- Speed beats spectacle: loader 1.4 s at most, hero copy readable by 0.65 s, the work in view within 3 to 4 swipes of 311 px.
- Phones get the real animation on a lighter tier; no hardware guessing.
- The subject is the point: spectacle earns its place as a mechanism that explains the subject.
- Truth: counts read from source, nothing implied beyond what the brief gives, content exposure approved and dated.
- Legibility: labels on every figure, counts land whole, text holds still while read and long enough to read, nothing
  reads "000" before its data.
- Never dead: a page left open stays alive cheaply; a film never freezes longer than 0.5 s without a push.
- No AI-default look; the ban list grows each round with the failure that earned each line.
- Writing: no "X, not Y", no hedges, in copy and in the prompt.
- Reviews happen on a Surface Pro 9: 1536x864 at DPR 1.25, Iris Xe, 16 GB, small SSD.
- He directs by feeling, outcome and reference and reverses a decision that failed, so every prompt plans a gate and dated rounds.
- Finished pieces reach the public library repo through a pull request Gleb merges, never a direct push; the prompt
  stays clean for save-piece's PII scan from the first draft so the pull request never stalls.
- 60 s ads ask for a licensed track first; a synthesized score is the fallback.

## References

| File | Load it when |
|---|---|
| `references/interview.md` | every run: slot map, the merged question bank, ramble lexicon, feel to numbers, voice hygiene, conflict rules, standing defaults, project rules, short-form re-runs |
| `references/genres-video.md` | TYPE video or both: genre modules (ads of 30 and 60 s in full, cutdowns, aspects, captions, VO, licensing) and number tables |
| `references/modules-web.md` | TYPE web or both: effect module checklists, scope rules (effect, section, site), named patterns, the BOTH bridge |
| `references/rubric.md` | step 8: every rubric row, what the linter automates, how to fix each failure |
| `references/examples.md` | the shape of a filled prompt: read only the section that matches TYPE and genre (its Contents lists them); four worked prompts and a BOTH skeleton |
| `$LIB/prompts/director-prompt.md` | step 7: the template and the rules both skills follow |
| `$LIB/prompts/always-web.md` | web prompts: the ALWAYS block, budgets per device, acceptance tests (cite it, list overrides) |
| `$LIB/prompts/ban-list.md` | B8: baseline and Learned lines, tagged (hard) or (default) |
