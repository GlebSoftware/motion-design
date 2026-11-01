# Self-check rubric

Run it on every prompt before the handoff (flow step 8), and again after any short-form re-run. A failure you can fix
gets fixed now. A failure only Gleb can resolve becomes an A7 row that says what it blocks and which default is in use
meanwhile. The handoff goes out with zero FAIL lines.

## Contents

1. [How to run it](#1-how-to-run-it)
2. [General rows (G)](#2-general-rows-g)
3. [Video rows (V)](#3-video-rows-v)
4. [Web rows (W)](#4-web-rows-w)
5. [Bridge row (B)](#5-bridge-row-b)
6. [By hand, when the linter is missing](#6-by-hand-when-the-linter-is-missing)

## 1. How to run it

| TYPE | Rows that apply |
|---|---|
| video | G1 to G11, V1 to V11 |
| web | G1 to G11, W1 to W7 |
| both | G1 to G11, V1 to V11 on FILM SHOTS and the FILM block, W1 to W7 on the COMPONENT blocks, B1 |

Order: run the linter first, because its rows are arithmetic and string scans that a reread misses; then read the
manual rows in Part A order.

```bash
node "$LIB/lab/lint-director.mjs" <file>          # PASS, WARN or FAIL per auto row, with line numbers; exit 1 on any FAIL
node "$LIB/lab/lint-director.mjs" <file> --json   # the same, machine-readable
```

The linter reads TYPE from the header, recomputes frames from beats and BPM, checks every "beat N (f M)" pair, computes
WCAG contrast for hex pairs that share a line, measures each copy ID's hold from its landing, and counts Part A lines and
prose words. It is a light job: no browser, no lab lock.

**Auto rows:** G1, G3, G4, G5, G10 (WARN only), V1, V2, V4, V6, W1. Every other row is read by you. Section numbers below
(`section 4`, `section 6`) refer to `$LIB/prompts/director-prompt.md`.

## 2. General rows (G)

| # | Auto | Check | Pass rule | Fix |
|---|---|---|---|---|
| G1 | auto | Sections for TYPE | every section the section 4 matrix requires is present and non-empty; no `<...>` or `{decide}` left outside A7 | fill it from `genres-video.md` or `modules-web.md`; an unknown only Gleb can answer gets the default in place, tagged TO CONFIRM, plus an A7 row. Data-bound counts (`{NAME from path}`) are fine |
| G2 | | One-sentence goal | A2 is one sentence of 30 words or fewer that names the viewer, the action or feeling, and a budget (seconds, swipes, frames) | rewrite from the slot map; when no action or feeling can be inferred, ask M-GOAL |
| G3 | auto | No adjective without a number | outside A1, A2, A4 and A5 table rows (verbatim copy and claims), B8 (bans name what to avoid), quoted or backticked words and file names (`clean.mjs`), each of these shares its line with a number: premium, clean, modern, sleek, smooth, dynamic, fun, playful, cool, cinematic, epic, bold, vibrant, punchy, snappy, elegant, minimal, polished, professional, engaging, beautiful, energetic, satisfying, subtle, dramatic, warm | translate with `interview.md` section 5, or delete the word. A preset name counts as the word (SNAPPY), so it sits on a line with its numbers |
| G4 | auto | Gleb's characters and writing | no U+2013 or U+2014 anywhere in the file (FAIL); no hedge (maybe, probably, perhaps, might, sort of, I think) and no "X, not Y" in Parts A and B outside A1 and quotes (WARN) | ranges become "to"; pauses become commas, colons or parentheses. Pasted ramble text is the usual source. A hedge becomes the decision, or an A7 row with its default |
| G5 | auto | Single source for numbers | no token name carries two values; timeline rows cite token names | keep the B2 or B3 value and replace the duplicate with the token name; two deliberate values become two tokens |
| G6 | | Nothing invented | every on-screen string traces to an L line, a D line with no factual claim, or an F row with a source; counts are data-bound; no testimonials, ratings, customer names or roadmap features unless supplied | delete the string, or move it to A7; a claim inside a D line moves to A5 as TO CONFIRM |
| G7 | | Questions carry defaults | every A7 row has a default and says what it blocks; nothing unresolved is buried in Part B | add the default; move a buried "TBD" into A7 |
| G8 | | Bans tagged | B8 lines carry (hard) or (default); every EXCLUDED fact is repeated by name as (hard) | tag by the ban-list rule: legal, safety, disclosure, brand and truth are (hard), taste is (default) |
| G9 | | The builder can start | engine with a pinned version; a template or gallery piece; gate stills with positions (f, t, u or state); a B10 Start block; the BUDGET block in B7 | engines from `genres-video.md` or `modules-web.md`; BUDGET from section 9; still IDs from the B9 table |
| G10 | auto (WARN) | Density | Part A: 80 non-blank lines from `# Part A` to `# Part B`, headings included (100 for an ad with cutdowns). Prose words in Parts A and B, where table rows, fenced blocks (BUDGET, grammars) and headings do not count: video of 30 s or less without cutdowns 1,500; an ad with cutdowns or a film over 30 s 2,500; one web effect 2,000; a web section or a site prompt 3,000; both 3,000. By hand: no paragraph without a number or a decision | cut context dumps and repeated rules (cite `always-web.md` and `ban-list.md` by path); merge A8 rows; split a site into a system prompt and set-piece prompts |
| G11 | | Public-safe | no client names or client figures, research data, personal contact data (email, phone, vCard, resume, portrait) or credentials anywhere in the file, Receipts included; they are cited by path; Receipts mark them [client], [figure], [contact] | replace the value with `{NAME from <path>}` or the marker; the push scan catches contact data and secrets, and client names only this row catches |

## 3. Video rows (V)

For TYPE both, run these on the FILM SHOTS table and the FILM block.

| # | Auto | Check | Pass rule | Fix |
|---|---|---|---|---|
| V1 | auto | Frame math | seconds × fps = frames exactly; shots start at 0, run contiguous (each end + 1 = the next start) and end at frames - 1; durations sum to the A3 Duration | recompute from the beats; never round silently |
| V2 | auto | Beats on the grid | every shot boundary and discrete event sits on a beat or an eighth, with frame = `round(n × 60 / BPM × fps)` computed from its index; every "beat N (f M)" pair in B4 and B6 agrees; continuous motion is not quantized | move the event to the grid, or mark it continuous. A running sum of rounded frames drifts: at 128 BPM and 30 fps, adding 14 per beat is 2 frames off by beat 32 (450) |
| V3 | | The grid fits the length | whole bars, or a deliberate half bar (15 s at 120 BPM is 7.5 bars, ending on the end card) | 128 BPM gives 8, 16 and 32 bars for 15, 30 and 60 s; or change the duration |
| V4 | auto | Holds | every text item is on screen for 0.3 s per word + 0.5 s or longer, measured from where it lands (the first "beat N" or "f N" after its ID in the On screen cell, else the shot start) to the end of its shot run; 7 words per shot at most; the final hold is 1.5 s or more (2 s for ads); no frozen stretch over 0.5 s without a push. Diagram labels marked "label" in the A4 Where cell are exempt from the 7-word cap; their hold still applies | cut words or lengthen the shot by whole beats; the "Hold check" line under SHOTS shows the arithmetic |
| V5 | | One hero per shot | each SHOTS row names one hero move and its handoff (carrier, match cut, or cut on a beat) | split the shot, or demote moves to secondaries (100 to 200 ms later, 50 to 70 percent travel) |
| V6 | auto | Palette and contrast | 3 to 5 hex values, one accent with "only on:", "No other hues"; every text and ground pair reaches 4.5:1, computed, including over moving grounds and floods. Pairs are written `ink #1C1B1A on ground #F0EDE8: 14.73:1`; a note about a pair the piece never sets as text carries "no text", "unused", "banned" or "fails" in its segment, and the linter skips it | reassign: the accent fills shapes and carries no text when it fails. The default paper palette (`modules-web.md` Defaults, from `templates/three-studio` TOKENS): ink `#1C1B1A` on ground `#F0EDE8` 14.73:1, muted `#5E5A53` on ground 5.87:1 and on corner `#DEDAD3` 4.92:1, ink on accent `#FF5A1F` 5.52:1; accent on ground 2.67:1 fails for text |
| V7 | | Deliverables named | each file has path, W×H, fps, frames, codec, audio and loudness; cutdowns as scene lists; aspects as LAYOUT blocks (recomposed); GIF specs when a GIF ships; render budget estimated | fill from `genres-video.md` (cutdowns, aspects, number tables) |
| V8 | | Licensing | music and VO named with a license, or synthesized; paid-ad coverage stated for ads; paid TTS marked "ask first"; a 60 s ad carries the licensed-track question in A7 with "synthesized score" as its default | default to synthesized plus a cue sheet; never a YouTube rip |
| V9 | | Works muted | a two-sentence muted summary matches A2; captions are specified whenever there is speech | add visible causes and on-screen copy; burn in captions (7 words or fewer, contrast 4.5:1 on every frame) |
| V10 | | Phone safety | all copy inside the text safe area per aspect (9:16: x 90 to 950, y 250 to 1280); 3 flashes per second at most; important content in the 9:16-safe center of a 16:9 master | move the content; cap the flashes |
| V11 | | Loop closure | the closing method is named (occlusion, matched position and velocity, both at rest); periodic elements run whole cycles; frame N-1 flows into 0 | add an occlusion or a rest close; set periods that divide the loop length |

## 4. Web rows (W)

For TYPE both, run these on the COMPONENT blocks.

| # | Auto | Check | Pass rule | Fix |
|---|---|---|---|---|
| W1 | auto | Component blocks complete | every block has TRIGGER, FRAME, STATES/SHOTS, REDUCED, QA; scroll scenes add SCROLL MAP; scroll scenes, 3D and loaders add MOBILE, PERF, FALLBACK and A11Y; transitions, cursor, micro-interactions and demos add INPUT; anything interactive adds A11Y. A block names its modules in the heading, `## C1. Name (owner: file) (module: 3d-hero, scroll-scene)`, or on a MODULE line; without one, the header's only module applies, else TRIGGER infers it, and a scroll or load block under a header that lists a heavy module gets the heavy lines as FAIL | fill the missing lines from the module checklist in `modules-web.md` |
| W2 | | Scroll maps | P as `clamp(min px, k × 100lvh, max px)` with k 1.5 or less per scene on desktop; phones may state P in px, since flicks are measured in px; px at 1536x864, 1920x1080 and 390x844; swipe landings (311 px desktop, 750 px phone flick) at least 60 px from any move; holds longer than moves, the last hold longest; every captioned hold is a landing or keeps its caption readable after a flick crosses it (stacked rows on phones) | retune k or the segment bounds until every landing sits in a hold; stack the captions |
| W3 | | Frame 0 and LCP | a poster or the server HTML is frame 0 on every tier; the LCP element is named and lives in the DOM | name the H1 or poster as LCP; the effect chunk loads after first paint |
| W4 | | Phones | the tier is stated; no hardware guessing; lvh units; URL-bar resizes ignored | tier C with step-down; tier S only for reduced motion, no WebGL2, a failed or lost context |
| W5 | | Ambient | anything that starts by itself and runs longer than 5 s stops within 5 s or has a pause control; the 12 s window appears only with a pause control | add the stop or the control (WCAG 2.2.2); render on demand and stop off screen |
| W6 | | Input parity | every hover has a focus-visible twin; touch gets tap feedback | add the twin to STATES and INPUT |
| W7 | | Budgets and tools | `$LIB/prompts/always-web.md` is cited; overrides are listed; each budget names the command that measures it | cite the file; copy the command from its acceptance tests |

## 5. Bridge row (B)

| # | Auto | Check | Pass rule | Fix |
|---|---|---|---|---|
| B1 | | Bridge | every component has a LAB line (renderAt mapping or "none: live only"); the CUES table exists and names one data file both deliverables import; every FILM SHOTS row names a cue or says "film only"; film-only items (shake, white flashes) stay out of the site | add the LAB lines and the cue file; translate site moves with the site-to-film table in `director-prompt.md` section 6 |

## 6. By hand, when the linter is missing

The auto rows are arithmetic and string scans, so they run fine without the script. Two that are easy to get wrong:

```bash
# G4: list every U+2013 or U+2014 with its line number
node -e "const d=String.fromCharCode(8211,8212);require('fs').readFileSync(process.argv[1],'utf8').split('\n').forEach((l,i)=>[...l].some(c=>d.includes(c))&&console.log(i+1,l))" <file>

# V6: WCAG contrast for one pair
node -e "const L=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]};const[a,b]=process.argv.slice(1).map(L);console.log(((Math.max(a,b)+0.05)/(Math.min(a,b)+0.05)).toFixed(2))" "#1C1B1A" "#F0EDE8"
```

V1 and V2 by hand: frames = seconds × fps; beat n sits at `round(n × 60 / BPM × fps)`. At 120 BPM and 30 fps a beat is
15 f and a bar 60 f, so a 30 s ad is 900 f, 60 beats, 15 bars, and its end card from beat 52 starts at frame 780.
V4 by hand: count each copy ID's words, then hold = 0.3 × words + 0.5 s against the frames its shot range gives it.
