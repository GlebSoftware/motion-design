# Examples: filled director prompts

Four complete director prompts and one TYPE both skeleton, each in the contract format of
`$LIB/prompts/director-prompt.md`: header, Revisions, Part A, Part B, an empty Part C, Receipts, Archive. They show the
shape and the density a prompt reaches; they are templates for structure only. A real prompt re-derives every number
from its own ramble, repo and genre module.

Stackd, Fieldnote One and the example site are fictional. The rambles are illustrative voice dumps, so the Receipts
quote them as Gleb would have said them. Each prompt passes `node "$LIB/lab/lint-director.mjs"` with 0 FAIL when saved
as its own file.

## Contents

1. [30 s performance ad: Stackd "Oat milk"](#1-30-s-performance-ad-stackd-oat-milk) (TYPE video, ad-30, with 15 s and 6 s cuts)
2. [8 s loop: "make things move"](#2-8-s-loop-make-things-move) (TYPE video, loop, zero questions asked)
3. [Scroll-driven 3D hero: Fieldnote One](#3-scroll-driven-3d-hero-fieldnote-one) (TYPE web, SCOPE section)
4. [Micro-interaction set](#4-micro-interaction-set) (TYPE web, SCOPE effect)
5. [BOTH skeleton: the Fieldnote hero and its 30 s film](#5-both-skeleton-the-fieldnote-hero-and-its-30-s-film) (TYPE both)

## 1. 30 s performance ad: Stackd "Oat milk"

The ramble (Receipts) named the product, the length, the platforms, the hero moment, the feel, the sound and a
retracted number. Batch 1 locked the CTA, the cuts and the color; batch 2 (facts and the list screen) went unanswered,
so its three items run on defaults and sit in A7.

What to notice:
- Every boundary and beat-locked event is a beat with its derived frame; anticipation is written as "2 frames ahead
  of beat 20" so the grid check stays clean.
- The hook copy was cut to 5 words to fit the 2 s hook budget, and the product is on screen by f 90 (A8 rows 7 and 8).
- The retracted user count is X1, EXCLUDED in A5 and repeated as a (hard) ban in B8.
- The 15 s and 6 s cuts are re-directed scene lists with their own beats (B6).

````markdown
# Stackd "Oat milk" 30 s ad: director prompt v1

> TYPE: video  ·  GENRE (video): ad-30
> STATUS: draft  ·  MODE: GATED  ·  Updated 2026-11-01
> PROJECT: standalone  ·  THIS FILE: C:/Users/alikh/Desktop/Vibecoding/motion-design/prompts/directed/2026-11-01-stackd-oat-milk-ad.director.md  ·  GALLERY: not saved yet
> Gleb edits Part A. Part B is direction: the builder may tune it and reports every change in Part C.
> Builder: the motion-design skill. It never adds copy, facts, scenes or components that this file does not name.

## Revisions (newest first)
- v1 2026-11-01: written from a voice ramble and batch 1 (answered); batch 2 unanswered, defaults in use.

# Part A. Decide

## A1. What Gleb asked for
> "I want like a thirty second ad for Stackd, it's our grocery list app ... it should show the list syncing like the items flying from one phone to the other" (voice, 2026-11-01)
Answers: B1 "Download free is good. Vertical only, yes do the cuts. Logo later, use that green." · B2 unanswered.
In one line: a 30 s Reels and TikTok ad whose hero is one grocery item flying onto a roommate's phone. Full ramble: Receipts.

## A2. Goal
A roommate scrolling Reels sees an item added on one phone land on another by 10.5 s and taps "Download free" within 30 s.
First 3 s of motion are about: the roommates' "milk??" chat, which shrinks into the Stackd list by 3.0 s.
Success test: the muted 15-frame sheet tells A2 in 2 sentences; the list shows by f 90; H04 (f 315) shows the landing.

## A3. Output
| Key | Value |
|---|---|
| Canvas | 1080 x 1920 (9:16); master aspect fixed before frame 1 |
| fps | 30 |
| Duration | 30.00 s = 900 frames (0 to 899); no loop, it ends on the end card |
| Clock | beats at BPM 120: 1 beat = 15 f, 1 bar = 60 f; 60 beats, 15 bars |
| Engine | one self-contained HTML file, plain DOM/SVG with window.renderAt(t); no animation library |
| Template / start | $LIB/templates/ad-scenes (SCENES, CUTS, LAYOUT, MOTION_SCORE per cut); cursor and morph code from ui-morph-seek |
| Exemplars | twoclipping-747965 (product film with a phone), howdevelop-733090 (copy per segment), notdwd-766641 (compact rules); structure only |
| Text safe area | 9:16: x 90 to 950, y 250 to 1280 (verify against the platform's current spec); pictures may run outside |
| Variants and deliverables | the 30 s master plus 15 s (450 f) and 6 s (180 f) cuts as scene lists, 9:16 only; three MP4s, 1080x1920, 30 fps, H.264 High yuv420p, AAC 48 kHz, -14 LUFS / -1 dBTP; full list in B6 |

## A4. Copy
| ID | Text (verbatim) | Status | Source | Where |
|---|---|---|---|---|
| L1 | Download free | LOCKED (Gleb, 2026-11-01) | batch 1 | S7, S8 |
| L2 | Stackd | LOCKED spelling (Gleb, 2026-11-01) | batch 1 read-back | S8, from the logo file |
| D1 | milk?? | DRAFT | director | S1, chat bubble 1 |
| D2 | which one | DRAFT | director | S1, chat bubble 2 |
| D3 | OAT. obviously | DRAFT | director | S1, chat bubble 3 |
| D4 | Three roommates. Three lists. | DRAFT | director | S2 |
| D5 | Add it. | DRAFT | director | S3 |
| D6 | It's already on their phone. | DRAFT | director, states F1 | S4 |
| D7 | Check it off. | DRAFT | director | S5 |
| D8 | One trip. Done. | DRAFT | director | S6 |
| D9 | Oat milk · Bread · Eggs · Coffee · Rice · Lemons · Soap | DRAFT (generic demo rows) | director | the list UI in B2 |
| D10 | iOS and Android | DRAFT; shown only once F3 is confirmed | director, states F3 | S8 |
Copy rules in force: standalone (no CLAUDE.md); no U+2013/U+2014; sentence-case headlines keep their periods; chat as typed.

## A5. Facts and disclosure
| ID | Claim | Source | Status | Used in |
|---|---|---|---|---|
| F1 | An item one person adds shows up on the others' phones right away | Gleb, ramble, 2026-11-01 | OK, with no time stated | S4, D6 |
| F2 | Checking an item off updates it for everyone | none | TO CONFIRM (default: the check shows on phone B only) | S5 |
| F3 | Stackd is free on iOS and Android | none | TO CONFIRM (default: D10 omitted) | S8 |
| X1 | "40,000 users" | retracted by Gleb, 2026-11-01 | EXCLUDED | never |
Data-bound counts: none (the 7/7 counter counts D9's rows). Disclosure: Named Stackd · Never shown: user counts, ratings, store badges.

## A6. Assets
| Asset | Path | License / owner | Use | Status |
|---|---|---|---|---|
| Stackd logo (SVG) | none yet | Stackd | S8 wordmark, never redrawn | PLACEHOLDER: "Stackd" set in Geist 800, ink; blocks publishing, the draft goes ahead |
| List screen UI | none yet | Stackd | rebuilt as DOM from B2 | default list UI (B2), approved from H03 |
| Geist | Google Fonts, as the template loads it | OFL | all text | OK |
| Music and SFX | lab/score.mjs | original, synthesized, owned: paid placement covered | bed and cues | OK |
Logos are never redrawn. Product UI is rebuilt from tokens; screenshots stay out. Unlicensed fonts swap to Geist.

## A7. Open questions
| Q | Question | Blocks | Default if unanswered |
|---|---|---|---|
| Q1 | Logo SVG? | publishing (the draft goes ahead) | "Stackd" in Geist 800, PLACEHOLDER |
| Q2 | Screenshots or design tokens of the list screen? | the final look of S3 to S6 | the default list UI in B2, approved from H03 |
| Q3 | Does a check-off update for everyone (F2)? | one detail of S5 | the check shows on phone B only |
| Q4 | Free on iOS and Android (F3)? | the end-card line D10 | D10 omitted |

## A8. Decisions the director made
| # | Decision | Why (quote, rule or evidence) | To change it, edit |
|---|---|---|---|
| 1 | 30 fps at 120 BPM | the ad norm at half the render of 60 fps; 15 f per beat, 15 bars in 30 s (128 BPM gives 16 bars at 14.0625 f per beat) | A3 fps, Clock |
| 2 | paper ground #F4F1EA, Geist type | "Apple-ish but warmer"; a dark ground is a (default) ban; the brand font is unknown | B2 |
| 3 | objects spring at zeta 0.65, text at zeta 1.0 | "fun but not cringe" | B3 obj, text |
| 4 | synthesized bed and cues; score.wav and its cue sheet exported | "make the music yourself" | B5 |
| 5 | no stats; the proof is the 7/7 list | X1 retracted; no sourced number | A5, B4 S6 |
| 6 | hook = the group-chat chaos; hero = the carried row | the ramble's own moment: "items flying from one phone to the other" | B4 S1, S4 |
| 7 | hook copy cut to 5 words over three bubbles | the hook budget is 5 words in 2 s | A4 D1 to D3 |
| 8 | the Stackd list on screen by 3.0 s (f 90) | performance ads show the product by 3 s | B4 S2 |
PARKED: "maybe YouTube": Shorts takes the 9:16 master as it is.

# Part B. Direct

## B1. Concept
CONCEPT: one grocery item travels from the phone where it is added onto every roommate's phone. CENTRAL RULE: every
move is the list's own mechanism (typing, adding, syncing, checking off); nothing moves for decoration.
OBJECTS: three phones, the list, the "Oat milk" row, the checkbox. CARRIER: the "Oat milk" row (S3 to S5), then the
last checkbox's green circle, which grows into the CTA pill (S6 to S8).

## B2. Look
Palette (Gleb's green as the accent; the rest from the ad-scenes TOKENS): ground #F4F1EA, ink #161816, screen #FFFFFF, neutral #D9D4C9 (bezels, dividers), accent #2F9E6B (only on: checkboxes, the carried row's left tick, the CTA pill). No other hues. No gradients.
Contrast (computed): ink #161816 on ground #F4F1EA 15.83:1 · ink #161816 on screen #FFFFFF 17.85:1 · ink #161816 on accent #2F9E6B 5.29:1 (the CTA label).
The green never carries text: green text on paper would measure 2.99:1 and white over the green 3.37:1, so every label
on the green is ink.
Type: Geist only. Headline 800, 96 px, tracking -0.03 em, line height 1.0, 2 lines at most, left-aligned at x 90, block
top at y 250. Chat bubbles 500, 46 px. List rows 500, 52 px. Counter 600, 44 px, tabular figures. CTA label 700, 64
px (the floor outside the phone; the pill is sized to it). Minimum reading size: 64 px outside the phone, 40 px inside it.
Shape and texture: radius 72 px on phones, 66 px on the pill; shadow none, so a lifted row gets a 1 px ink edge at 12
percent; grain 1.5 percent, seeded per frame, dropped on ?gif=1 (no GIF ships); gradients none; no vignette.
Phones: generic rounded rects 600 x 1100 px at scale 1.0 with a 14 px neutral bezel, no notch, no brand marks; centered
at x 540, top at y 470, bottom at y 1570.
List UI (default until Q2): header 112 px; rows 96 px; side padding 32 px; a 40 px round checkbox with a 2 px ink
stroke, filled with the accent and an ink check when done; 1 px neutral dividers; done rows struck through (3 px ink at
60 percent). Seven rows end at y 1268, inside the safe area, and fill 73 percent of the 1072 px screen (fill check: 70
percent or more).
End card: the wordmark centered at y 760; the pill centered at y 920; D10 centered at y 1040.

## B3. Motion tokens
| Token | Value | Used for |
|---|---|---|
| enter | cubic-bezier(0.22, 1, 0.36, 1), 18 f | arrivals; the pill growing |
| exit | cubic-bezier(0.32, 0, 0.67, 0), 8 f (44 percent of enter) | departures |
| move | cubic-bezier(0.76, 0, 0.24, 1) | camera, the pull back, the row's x arc |
| fall | cubic-bezier(0.32, 0, 0.67, 0) | the row's y as it drops into a list |
| reveal | text rises one full line height (96 px on a headline) through a mask line on cubic-bezier(0.16, 1, 0.3, 1), 15 f | headlines, the wordmark |
| obj | spring zeta 0.65, 2.5 Hz (7 percent overshoot, settles in 0.39 s) | objects and icons only |
| text | spring zeta 1.0, 2.5 Hz | text; it never overshoots |
| cam | spring zeta 1.0, 3.0 Hz (settles in 0.31 s); a follow rides its subject's own curve 2 f behind | camera |
| push | scale 1.00 to 1.03 across each shot, ease-in-out-sine; picture layer only, origin the hero's center; through a no-cut shot change it continues on the same curve | holds never freeze; copy holds still |
| lift | scale 1.05 and the 1 px edge, 6 f on enter | the carried row leaving A |
| endpush | scale 1.000 to 1.015 across the end card's still | S8 |
| punch | scale 1.00 to 1.08 over 24 f on the reveal curve; once | S4's landing |
| squash | 1.06 x 0.94 for 4 f on a landing, volume kept | landings |
| stagger | list rows 2 f; words 3 f | siblings |
| swap | content swaps over 4 f with 10 px of blur | screen changes |
| anticipate | beat-locked events start 2 f before their beat and land on it | every beat event |
| typeon | characters = floor(progress × length), seeded keystroke jitter of ±2 f, the caret blinks only when idle | S3 typing |
| tap | a 28 px touch dot (ink at 30 percent) arrives 8 f before the beat on enter; on the beat a ring leaves it, 56 px (1.4x the 40 px checkbox) to 96 px, opacity 0.35 to 0 over 12 f; press dip to 0.96 for 4 f | taps |
Rules: one hero per shot; secondaries start 4 f after the hero at 60 percent of its travel; copy lands one beat after
its hero event; ambient under 5 percent of the hero's travel; opacity and color never spring; text never overshoots;
a camera that follows lands its subject within 2 f of center. Camera CONSTRAINED: a locked frame, push in every shot,
one punch.

## B4. Timeline
Clock: beats at 120 BPM (frame = round(beat × 60 / 120 × 30) = beat × 15). Frames are derived; edit beats.

| # | Beats | Seconds | Frames | Hero move (tokens) | On screen (IDs) | Hands off by | Sound |
|---|---|---|---|---|---|---|---|
| S1 HOOK | 0 to 3 | 0.00 to 2.00 | 0 to 59 | Hook type: mid-action. Frame 0 finished: phone A at scale 1.0 on the roommates' group chat, D1 already there; D2 lands on beat 1 (f 15) and D3 on beat 2 (f 30), each rising 40 px on obj; push | D1, D2, D3 | no cut: the pull back starts on beat 4 | tick on beats 1 and 2 (f 15, f 30); pad from f 0 |
| S2 PROBLEM | 4 to 11 | 2.00 to 6.00 | 60 to 179 | Pull back 1.00 to 0.62 on move from beat 4 (f 60) to beat 6: three phones on the Stackd list screen, each with a different short list; the chat shrinks into phone A's header; B and C sit partly outside the frame (their rows are texture); the product is fully on screen by beat 6 (f 90) | D4 on reveal, beat 6 (f 90) | B and C leave left and right on exit, ending on the cut at beat 12; A recenters | kick from beat 4 (f 60); swish peaking on beat 12 (f 180) |
| S3 ADD | 12 to 19 | 6.00 to 10.00 | 180 to 299 | Phone A at scale 1.0; typeon "Oat milk" from beat 12.5 (f 188), done 8 frames before Enter (5.5 keys a second); Enter on beat 16 (f 240): the row springs in on obj and the rows below shift one row (96 px) with stagger | D5 on reveal, beat 17 (f 255) | the camera moves right on move from beat 19 (f 285) for 24 f, across the cut; phone B slides in at the same speed | tick per key; click and pop on beat 16 (f 240) |
| S4 SYNC | 20 to 27 | 10.00 to 14.00 | 300 to 419 | The hero: the "Oat milk" row lifts off A on lift 2 frames ahead of beat 20 (anticipate), arcs (x on move, y on fall) and lands in B's list on beat 21 (f 315) with squash; punch on B from f 315; a copy lands in C on beat 23 (f 345), C at 60 percent scale behind B | D6 on reveal, beat 22 (f 330) | punch releases on cam from beat 27; B stays as S5's hero (no cut) | whoosh peaking on beat 21 (f 315); pop F#5 on beat 21; pop A5 on beat 23 (f 345) |
| S5 CHECK | 28 to 35 | 14.00 to 18.00 | 420 to 539 | tap on B's checkbox on beat 30 (f 450): the box fills with the accent, the check draws over 9 frames, the strike over 12; if Q3 says yes, A's row checks on beat 32 (f 480) | D7 on reveal, beat 31 (f 465) | the strike line extends across the whole list (match) | thock on beat 30 (f 450) |
| S6 DONE | 36 to 47 | 18.00 to 24.00 | 540 to 719 | B's 7-row list (D9) checks off one row per beat on beats 36 to 42 on obj, a counter 1/7 to 7/7 at the screen's top right; beats 46 to 47 are calm: no new events, push only, with a 400 ms stillness from beat 46 (f 690) | D8 on reveal, beat 44 (f 660); the counter | the last checkbox's green circle grows into the CTA pill on enter from beat 48 | ting per check rising D5 E5 F#5 G5 A5 B5 C#6 on beats 36 to 42 (f 540 to 630); kick out from beat 44 (f 660); riser over beats 46 to 47 (f 690 to 719) |
| S7 CTA | 48 to 51 | 24.00 to 26.00 | 720 to 779 | the pill (640 x 132 px, radius 66, accent, ink L1 at 64 px) finishes growing on enter; L1 on reveal, beat 49 (f 735); tap on beat 50 (f 750) with tap's press dip | L1 | the pill shrinks to 600 x 120 px (L1 stays 64 px) and slides to its end-card place on move from beat 51 | thock on beat 50 (f 750) |
| S8 END CARD | 52 to 59 | 26.00 to 30.00 | 780 to 899 | the wordmark (logo, 120 px tall) rises on reveal from beat 52 (f 780); D10 on beat 53 (f 795) if Q4 says yes; a still from beat 54 (f 810) to the end with endpush | L2, L1, D10 | end | three tings D5, F#5, A5 on beat 52 (f 780); the bed resolves on beat 52 and rings out by beat 59 (f 885) |

Hold check (0.3 s/word + 0.5 s): D1 needs 0.8 s, gets 2.4 (f 0 to 71) · D2 1.1, gets 1.9 (f 15 to 71) · D3 1.1, gets
1.4 (f 30 to 71; the chat reads until the pull back passes 0.9 scale at f 72) · D4 1.7, gets 3.0 (f 90 to 179) · D5
1.1, gets 1.5 (f 255 to 299) · D6 2.0, gets 3.0 (f 330 to 419) · D7 1.4, gets 2.5 (f 465 to 539) · D8 1.4, gets 2.0 (f
660 to 719) · L1 1.1, gets 5.5 (f 735 to 899) · L2 0.8, gets 4.0 (f 780 to 899) · D10 1.4, gets 3.5 (f 795 to 899).
Words per shot: S1 5 · S2 4 · S3 2 · S4 5 · S5 3 · S6 3 · S7 2 · S8 6. On screen in all: 30, plus D9's rows.
CAM S2: pull back 1.00 to 0.62 on move, beat 4 (f 60) to beat 6 (f 90); origin phone A's center (540, 1020); layer
picture (D4 holds still). CAM S3: right by one phone width on move from beat 19 (f 285) for 24 f, across the cut; B
enters with the frame, A leaves it whole. CAM S4: punch on B from f 315, origin B's center; it releases on cam from
beat 27 (f 405). At every named pose the hero sits whole in frame and a neighbor phone is either whole or fully out.

## B5. Sound
- Mode: synthesized (Gleb: "make the music yourself"), declared as window.MOTION_SCORE and rendered by lab/score.mjs;
  cue times come from the same beats as the picture; offsetFrames 0 (motion anticipates by 2 f).
- Bed: 120 BPM; a pad from f 0 with one chord per bar at -24 dB; kick on every beat from beat 4 to beat 43; shaker on
  offbeats, beats 12 to 43; a resolving chord on beat 52.
- Cues: as in B4. Mix: hits 3 to 6 dB over the bed; energy between 200 Hz and 6 kHz; -14 LUFS integrated, -1 dBTP or
  lower after AAC.
- Works muted: chat, three lists, the add, the row landing, the check, done, the button. Every change is visibly caused
  and every word is on screen.
- VO: none. Captions: none (no speech).
- License: an original synthesized score, owned, so paid placement on Reels and TikTok is covered. score.wav and its
  cue sheet (`AD.beatmap().events`) ship so a licensed track can replace the bed later; its license must cover paid
  social ads.

## B6. Versions, devices and fallbacks
LAYOUT['9x16'] only (Gleb: vertical only); text safe area x 90 to 950, y 250 to 1280. The cuts reuse SCENES through
CUTS = { 30, 15, 6 }; each keeps HOOK, CTA and END CARD and derives its frames again from its own beats.

15 s cut: 450 f; beats 0 to 29 = 7.5 bars, the half bar in the end card.
| Scene | Beats | Frames | Content |
|---|---|---|---|
| HOOK | 0 to 3 | 0 to 59 | S1 as in the 30 s |
| ADD+SYNC | 4 to 15 | 60 to 239 | the cut opens mid-word with "Oat " typed; "milk" types from beat 4 (f 60), 4 keys in 22 f (5.5 a second); Enter on beat 6 (f 90); the row lifts 2 frames ahead of beat 7 and lands in B on beat 8 (f 120); D6 on beat 9 (f 135) |
| CHECK | 16 to 19 | 240 to 299 | tap on beat 17 (f 255); D7 dropped |
| CTA | 20 to 23 | 300 to 359 | the pill on enter from beat 20; L1 on beat 21 (f 315); tap on beat 22 (f 330) |
| END CARD | 24 to 29 | 360 to 449 | the wordmark on reveal from beat 24 (f 360); D10 on beat 25 (f 375) if Q4 says yes; a still from beat 26 (f 390) with endpush |
Copy in the 15 s: D1 to D3, D6, L1, L2, D10 = 16 words.

6 s cut: 180 f; beats 0 to 11 = 3 bars.
| Scene | Beats | Frames | Content |
|---|---|---|---|
| SYNC as hook | 0 to 5 | 0 to 89 | frame 0: the row just past the top of its arc above B, 9 f into the master's 17 f flight; it lands on beat 0.5 (f 8) with squash and punch; D6 on beat 2 (f 30) |
| CTA+END | 6 to 11 | 90 to 179 | the wordmark and the L1 pill under it on enter (18 f) from beat 6 (f 90); a still from beat 7.5 (f 113), after the enter settles, with endpush |
Copy in the 6 s: D6, L2, L1 = 8 words.

| File | Spec |
|---|---|
| deliverables/stackd/stackd-30-9x16.mp4 | 1080x1920, 30 fps, 900 f, H.264 High, yuv420p, CRF 18, faststart, AAC 48 kHz, -14 LUFS / -1 dBTP; the render folder's anim.mp4, moved and renamed (motion-design `references/ads.md` section 11) |
| deliverables/stackd/stackd-15-9x16.mp4 | the same spec, 450 f |
| deliverables/stackd/stackd-06-9x16.mp4 | the same spec, 180 f |
| score-30.wav, score-15.wav, score-06.wav and a cue-sheet JSON per cut | `score.mjs --query "cut=15"` per cut; the cue sheet is `AD.beatmap().events` through `probe.mjs` |
| poster-9x16.jpg, sheet.jpg | poster-9x16.jpg = f 840 of the 30 s (`stills.mjs --t 28 --query "cut=30&aspect=9x16"`, motion-design ads.md section 11); sheet = 15 frames, one per bar |
| stackd-ad.html | source: TOKENS, SCENES, CUTS, LAYOUT['9x16'] |
Not delivered: 16:9, 1:1 and GIF (Gleb: vertical only).

## B7. Budget
Render (video): 900 + 450 + 180 = 1,530 frames; finals at --blur 4 = 6,120 captures ÷ (3 to 9 frames per s) = 11 to 34
min, one cut at a time; review passes run without blur.
Machine:
```
BUDGET (16 GB RAM shared with Iris Xe, small SSD)
Deliverables now: the 30 s 1080x1920 MP4 master; then the 15 s and 6 s cuts, one at a time
Render: streamed MP4 only; previews = 6 named stills + one sheet + one 540x960 pass; no PNG frame folders
Engine/site: standalone HTML piece (no dev server)
Heavy steps: the three finals at --blur 4; one at a time under the lab lock; never --force
Check: node "$LIB/lab/status.mjs" --class heavy before each heavy step (exit 0 green, 1 amber, 2 red)
Stop and ask if: before a heavy step disk < 12 GB, RAM < 2 GB free, commit headroom < 5 GB or pagefile > 14 GB;
                 at any time disk < 8 GB or RAM < 1 GB; a step would keep > 2 GB of frames
Cleanup: temp frames and superseded previews; keep final MP4s, posters, sheet, source
```

## B8. Banned
Everything in $LIB/prompts/ban-list.md, plus:
- (hard) X1: the number 40,000 or any user count; ratings, stars, reviews or store badges (none supplied)
- (hard) any stated sync time (F1 states none)
- (hard) copy beyond A4; green text on paper or white
- (default) device-brand frames, notches, a Dynamic Island
- (default) confetti, emoji or sparkles on a check
- (default) bounce on text; text that moves while it is read
- (default) a logo intro; a fade from or to black
- (default) a dark ground

## B9. QA
Gate (MODE GATED) on a greybox build: the beat map in C1 (`probe.mjs --expr "AD.beatmap()"`) + 6 named stills H01 to H06 on one labeled sheet, before the full build.
| ID | When (f, t, u, vh or state) | Device or aspect | The viewer should see |
|---|---|---|---|
| H01 | f 0 | 9:16 | a finished frame: phone A, the group chat, "milk??" readable; nothing fading in |
| H02 | f 150 | 9:16 | three phones on the Stackd list screen, D4 settled, B and C cut by the frame edges |
| H03 | f 240 | 9:16 | the Enter press: the "Oat milk" row springing in on phone A; the default list UI to approve |
| H04 | f 315 | 9:16 | the row landed in B's list with squash, the punch starting |
| H05 | f 453 | 9:16 | the touch dot pressed on B's checkbox and the ring leaving it, 3 f after the tap beat; D7 not in yet |
| H06 | f 840 | 9:16 | the end card: wordmark and pill inside x 90 to 950, y 250 to 1280 |
Cuts, from sheets: 15 s at f 0, 120, 255, 330, 420; 6 s at f 0, 11, 150.
Checks: audit.mjs; sheet.mjs --count 15; 5 frames around beats 16, 21, 30, 50, 52; graph.mjs on the carried row's x
and y over f 296 to 320 (no linear stretch, no dead stop); onion.mjs over f 298 to 318; every still viewed 360 px wide;
the 2-sentence muted summary from the sheet; safe-area extent per aspect (`probe.mjs --expr "AD.extent()" --named page`,
and `stills.mjs --query "...&safe=1"` for the eye; ads.md section 5); loudness after AAC; 3 flashes per second at most.
Acceptance: 900, 450 and 180 frames; every hold in B4's hold check met; all copy inside the safe area; -14 LUFS ±1 and
-1 dBTP; audit with 0 FAIL.

## B10. Start
Use the motion-design skill with this file. Read $LIB/CATALOG.md, the three exemplars in A3 and motion-design's
references/ads.md. Start from $LIB/templates/ad-scenes; fill its TOKENS from B2 and B3, SCENES from B4, CUTS and
LAYOUT from B6; no inline numbers. Build in $LIB/out/stackd-ad/ (clean.mjs keeps a folder that holds index.html);
renders go to --out folders and move into deliverables/ under the B6 names. Stop at the gate. Then build the 30 s, review 2 to 4
rounds, render it, then the 15 s and 6 s from the same SCENES, one at a time, and save to the gallery with this file as
prompt.md (pushed once the PII scan reports no hits).

# Part C. Build log
Empty until motion-design builds from this file (director-prompt.md section 8).

# Receipts
- 2026-11-01, voice, the ramble: "ok so I want like a thirty second ad for Stackd, it's our grocery list app, the thing is when you're at the store and your roommate adds stuff it shows up instantly, um, it should feel kind of fun but not cringe, like Apple-ish but warmer, we're gonna run it on Instagram reels and TikTok mostly, maybe YouTube too, and I want it to end with 'download free' or something, colors are our green which is like 2F9E6B I think, oh and no voiceover, just music, maybe make the music yourself, and it should show the list syncing like the items flying from one phone to the other, oh and we have 40,000 users, actually no, don't say that, I'm not sure about the number."
- 2026-11-01, read-back and batch 1 as spoken: "Here's what I heard: a 30-second Reels and TikTok ad for Stackd, spelled S-T-A-C-K-D. The big moment is an item you add flying onto your roommate's phone. Playful, warm, your green, no voiceover, music I make. I'm leaving the user number out. Three quick ones. One: should the last line be exactly 'Download free', or 'Get Stackd free'? Two: vertical only with a 15 and a 6 second cut, or also a wide version for YouTube? Three: can you send the logo file? Otherwise I'll use 2F9E6B and you check it on a still."
- 2026-11-01, batch 1 answer: "Download free is good. Vertical only, yes do the cuts. Logo later, use that green."
- 2026-11-01, batch 2 as spoken: "Two facts and a file. One: when someone checks an item off, does it check off for everyone? Two: is it free on both iPhone and Android? Three: do you have screenshots of the list screen? Otherwise I'll draw a simple list in your green and you approve it from a still."
- Batch 2 answer: none yet; defaults in use (A7 Q2 to Q4).

# Archive (superseded; never build from this)
Nothing superseded yet.
````

## 2. 8 s loop: "make things move"

The ramble gave the copy, the platform, the palette and the deliverables, and settled sound with its own hedge, so the
director asked nothing. It read back with a veto window ("Say stop if any of that's wrong") and wrote the prompt.

What to notice:
- Zero questions: case and punctuation, the orange's hex and the sound split are decisions in A8, each with its edit point.
- The loop closes under the accent flood, frame 479 flowing into frame 0, and every periodic element runs whole cycles.
- The words are the objects, so letters may spring (A8 row 7), the one kinetic-type exception to "text never overshoots".
- The tracking target is a measured width (780 px), which keeps the opened word inside the 150 px border.

````markdown
# "make things move" 8 s loop: director prompt v1

> TYPE: video  ·  GENRE (video): loop
> STATUS: draft  ·  MODE: GATED  ·  Updated 2026-11-01
> PROJECT: standalone  ·  THIS FILE: C:/Users/alikh/Desktop/Vibecoding/motion-design/prompts/directed/2026-11-01-make-things-move-loop.director.md  ·  GALLERY: not saved yet
> Gleb edits Part A. Part B is direction: the builder may tune it and reports every change in Part C.
> Builder: the motion-design skill. It never adds copy, facts, scenes or components that this file does not name.

## Revisions (newest first)
- v1 2026-11-01: written from a voice ramble; no questions asked; read-back with a veto window, no veto.

# Part A. Decide

## A1. What Gleb asked for
> "make me a loop, like eight seconds, for my X pinned post, the words 'make things move' and each word kind of does what it says, black and white with orange, I want it as a GIF too, no sound I guess, or maybe sound for the mp4." (voice, 2026-11-01)
Answers: none asked (read-back only, no veto).
In one line: an 8 s square loop where "make", "things" and "move" each act out their own word, as an MP4 with light
synthesized sound and a silent GIF. Full ramble: Receipts.

## A2. Goal
Someone scrolling X watches each of three words act itself out within 8 s and lets the loop play twice.
First 3 s of motion are about: "make": its letters lift and land one per eighth note.
Success test: the loop check shows no seam from f 479 to f 0 over 3 plays, and H01 to H04 match B9.

## A3. Output
| Key | Value |
|---|---|
| Canvas | 1080 x 1080 (1:1) |
| fps | 60 (GIF pass: 25) |
| Duration | 8.00 s = 480 frames (0 to 479); GIF 200 frames |
| Loop | yes: frame 479 flows into frame 0; both at rest, the reset hidden under the accent flood |
| Clock | beats at BPM 120: 1 beat = 30 f, 1 bar = 120 f; 16 beats, 4 bars |
| Engine | one HTML file, DOM with window.renderAt(t): closed-form springs per letter and per bar edge |
| Template / start | $LIB/templates/kinetic-type-css (layout, accent wipe, occlusion reset); $LIB/kit/motion-tokens.js springs |
| Exemplars | gdgtify-929495 (occlusion close), techhalla-498547 (strict palette); structure only |
| Text safe area | 1:1: nothing at rest within 150 px of the sides or 90 px of the top and bottom |
| Variants | a GIF pass at 25 fps, 800 px; no cutdowns |
| Deliverables | an MP4 (1080x1080, 60 fps, 480 f, AAC, -14 LUFS) and a silent GIF (800x800, 25 fps, 200 f); full list in B6 |

## A4. Copy
| ID | Text (verbatim) | Status | Source | Where |
|---|---|---|---|---|
| L1 | make things move | LOCKED words (Gleb, 2026-11-01); case decided: lowercase, no period | ramble | S1 to S4 |
Copy rules in force: standalone piece (no project CLAUDE.md); no U+2013/U+2014; lowercase with no period (A8 row 1).

## A5. Facts and disclosure
None: the piece makes no claims.
Data-bound counts: none. Disclosure: nothing named.

## A6. Assets
| Asset | Path | License / owner | Use | Status |
|---|---|---|---|---|
| Geist | Google Fonts, as the template loads it | OFL | the three words | OK |
| Sound | lab/score.mjs | original, synthesized, owned | MP4 bed and cues | OK |
Logos are never redrawn. Fonts without a license file in the repo are swapped to Geist. Missing assets are PLACEHOLDER.

## A7. Open questions
| Q | Question | Blocks | Default if unanswered |
|---|---|---|---|
| Q1 | Lowercase with no period? | nothing: the default renders | lowercase, no period |
| Q2 | Exact orange? | nothing | #FF5A1F |

## A8. Decisions the director made
| # | Decision | Why (quote, rule or evidence) | To change it, edit |
|---|---|---|---|
| 1 | lowercase, no period | case and punctuation can't be heard | A4 L1 |
| 2 | accent #FF5A1F | "orange", with no hex given | B2 Palette |
| 3 | 1:1 at 1080 | an X pinned post | A3 Canvas |
| 4 | 60 fps | a type loop with fast letter motion | A3 fps |
| 5 | renderAt over pure CSS | springs and the two-edge stretch need closed forms; CSS would need linear() approximations | A3 Engine |
| 6 | synthesized cues on the MP4 only | "maybe sound for the mp4" | B5 |
| 7 | letters spring (zeta 0.6 to 0.7) | the words are the objects; the kinetic-type exception to "text never overshoots" | B3 land, bump |
| 8 | the flood passes behind ink words | the phrase stays readable on every frame (ink on the orange measures 6.06:1) | B2, S4 |
PARKED: none.

# Part B. Direct

## B1. Concept
CONCEPT: three words act out their own meaning, one at a time. CENTRAL RULE: each word's motion is its verb: "make"
assembles itself, "things" spreads into separate things, "move" moves.
OBJECTS: the three words and the accent bar under "move". CARRIER: the bar (it slides with "move", floods the frame,
and redraws as the loop's reset).

## B2. Look
Palette (from Gleb's "black and white with orange"; values from the template TOKENS): paper #EFEBE3, ink #111111, accent #FF5A1F (only on: the bar under "move" and its flood). No other hues.
Contrast (computed): ink #111111 on paper #EFEBE3 15.88:1 · ink #111111 on accent #FF5A1F 6.06:1 (the words during the flood).
Words stay ink through the flood; paper-colored text over the orange would measure 2.62:1 and never appears.
Type: Geist 900, 176 px, tracking -0.045 em, line pitch 162 px; left-aligned at x 150; baselines y 448, 610, 772.
Minimum reading size 176 px. Bar: 16 px tall, 28 px below the "move" baseline, as wide as "move" measures (W_move).
Shape and texture: radius 0; shadow none; grain 2 percent, seeded (frame = round(t × 60) mod 480), dropped on ?gif=1;
gradients none; no vignette.

## B3. Motion tokens
| Token | Value | Used for |
|---|---|---|
| lift | cubic-bezier(0.33, 1, 0.68, 1), 8 f | letters rising |
| fall | cubic-bezier(0.32, 0, 0.67, 0), 8 f | letters falling |
| land | spring zeta 0.7, 3 Hz, with squash 1.06 x 0.94 for 4 f | landings |
| bump | spring zeta 0.6, 3 Hz, 24 px, 12 f | the letters of "things" |
| track | open on cubic-bezier(0.22, 1, 0.36, 1) over 18 f, from -0.045 em to the measured value that sets "things" 780 px wide (x 150 to 930); close on cubic-bezier(0.76, 0, 0.24, 1) over 12 f | "things" |
| slide | cubic-bezier(0.76, 0, 0.24, 1), 24 f, 220 px | "move" and the bar |
| edges | leading edge spring zeta 0.8, 3 Hz; trailing edge zeta 0.8, 2 Hz | the bar stretches mid-slide |
| flood | cubic-bezier(0.76, 0, 0.24, 1) over 30 f; exit on cubic-bezier(0.32, 0, 0.67, 0) over 30 f; a full-frame rect once covered | the close |
| draw | cubic-bezier(0.16, 1, 0.3, 1), 18 f | the new bar |
| breath | the whole composition 1.000 to 1.012 to 1.000, one sine cycle per 8 s | holds |
| anticipate | every beat event starts 2 to 4 f early so it lands on its beat | all beat events |
Rules: camera locked. One word moves at a time; the others hold on breath. Every periodic element runs whole cycles in
8 s. Opacity and color never spring.

## B4. Timeline
Clock: beats at 120 BPM (frame = round(beat × 60 / 120 × 60) = beat × 30). Frames are derived; edit beats.

| # | Beats | Seconds | Frames | Hero move (tokens) | On screen (IDs) | Hands off by | Sound |
|---|---|---|---|---|---|---|---|
| S1 MAKE | 0 to 3 | 0.00 to 2.00 | 0 to 119 | frame 0 finished: three lines set, the bar under "move". "make" compresses (scaleY 0.97) over the 4 frames before beat 1; its letters rise 48 px on lift from beat 1 (f 30), then each drops on fall and lands on land, one per eighth: beats 1.5, 2, 2.5 and 3 (f 45, 60, 75, 90); settled by beat 3.5 (f 105) | L1 | the word holds on breath | thock on beats 1.5, 2, 2.5 and 3 (D4 F#4 A4 D5) |
| S2 THINGS | 4 to 7 | 2.00 to 4.00 | 120 to 239 | tracking opens on track from beat 4 (f 120); letter k bumps on bump, peaking on beat 5 + k/2 (k = 0 to 5); tracking closes on track over the 12 frames before beat 8 | L1 | "move" leans back 6 px over the 4 frames before beat 8 | a blip on each bump peak, beats 5 to 7.5 |
| S3 MOVE | 8 to 11 | 4.00 to 6.00 | 240 to 359 | "move" and the bar slide right on slide from beat 8 (f 240), the bar stretching on edges; back left on slide from beat 10 (f 300); settled by beat 11.5 (f 345) | L1 | the bar holds still under "move" | whoosh peaking on beat 8.5 (f 255) and on beat 10.5 (f 315) |
| S4 CLOSE | 12 to 15 | 6.00 to 8.00 | 360 to 479 | the bar floods to full frame on flood from beat 12 (f 360), the words staying ink; the accent holds from beat 13 (f 390); it exits upward on flood's exit from beat 13.5 (f 405), uncovering paper; a new bar draws on draw from beat 14.5 (f 435); rest until the wrap | L1 | loop: frame 479 flows into frame 0 (both at rest) | swish peaking on beat 13 (f 390); tick on beat 15 (f 450) |

Hold check (0.3 s/word + 0.5 s): L1 (3 words) needs 1.4 s and stays on screen for all 8.0 s. Words per shot: 3.
Loop check: breath runs 1 cycle in 8 s; the grain seed wraps at 480; every letter, the bar and the flood are back at
their frame-0 rest by beat 15.5 (f 465).

## B5. Sound
- Mode: synthesized cues on the MP4 only (Gleb: "maybe sound for the mp4"), declared as window.MOTION_SCORE and
  rendered by lab/score.mjs; offsetFrames 0. The GIF is silent.
- Bed: kick on bar heads (beats 0, 4, 8 and 12), shaker on offbeats 6 dB under the kick. Cues: as in B4.
- Seam: the score renders twice and keeps the second pass, so tails wrap across the loop point.
- Mix: -14 LUFS integrated, -1 dBTP or lower after AAC. License: original, owned.
- Works muted: every word acts out its verb with no sound at all.

## B6. Versions, devices and fallbacks
LAYOUT['1x1'] only; nothing at rest within 150 px of the sides or 90 px of the top and bottom. GIF pass on ?gif=1:
25 fps, 200 frames, 800 px, one palette, 15 MB or less, loops forever; grain dropped.
| File | Spec |
|---|---|
| out/make-things-move/make-things-move.mp4 | 1080x1080, 60 fps, 480 f, H.264 High, yuv420p, faststart, AAC 48 kHz, -14 LUFS / -1 dBTP; loop-checked over 3 plays |
| out/make-things-move/make-things-move.gif | 800x800, 25 fps, 200 f, one palette, 15 MB or less, loops forever, silent |
| score.wav, poster.webp, sheet.jpg, make-things-move.html | the seamless score master; poster = f 0; sheet = 16 frames, one per beat; the source |

## B7. Budget
Render (video): 480 f × --blur 4 = 1,920 captures ÷ (3 to 9 frames per s) = 4 to 11 min, a heavy job (blur); the GIF
pass runs 1 to 2 min as a light job; review passes run without blur.
Machine:
```
BUDGET (16 GB RAM shared with Iris Xe, small SSD)
Deliverables now: the 8 s 1080x1080 MP4; then the GIF pass
Render: streamed MP4 only; previews = 4 named stills + one sheet; no PNG frame folders
Engine/site: standalone HTML piece (no dev server)
Heavy steps: the final at --blur 4; one at a time under the lab lock; never --force
Check: node "$LIB/lab/status.mjs" --class heavy before each heavy step (exit 0 green, 1 amber, 2 red)
Stop and ask if: before a heavy step disk < 12 GB, RAM < 2 GB free, commit headroom < 5 GB or pagefile > 14 GB;
                 at any time disk < 8 GB or RAM < 1 GB; a step would keep > 2 GB of frames
Cleanup: temp GIF frames and superseded previews; keep the MP4, GIF, poster, sheet, source
```

## B8. Banned
Everything in $LIB/prompts/ban-list.md, plus:
- (hard) copy beyond L1; a period after "move"
- (hard) orange text (2.62:1 on paper)
- (default) per-letter rotation or scramble; drop shadows
- (default) a dark ground; particles on landings; any camera move

## B9. QA
Gate (MODE GATED): the beat map (B4) + 4 named stills H01 to H04 on one labeled sheet, before the full build.
| ID | When (f, t, u, vh or state) | Device or aspect | The viewer should see |
|---|---|---|---|
| H01 | f 0 | 1:1 | the finished composition: three lines, the bar under "move", nothing mid-move |
| H02 | f 60 | 1:1 | "make" mid-landing: two letters down, two in the air |
| H03 | f 264 | 1:1 | "move" at the end of its slide, the bar's trailing edge still catching up |
| H04 | f 395 | 1:1 | the full accent flood, the three words ink on orange and readable |
Checks: audit.mjs (determinism; the seam from f 479 to f 0); onion.mjs over f 240 to 264 (spacing tightens near the
key); 5 frames around beats 1.5, 4, 8 and 12; GIF size and frame count; the loop check over 3 plays.
Acceptance: 480 frames; no visible seam; the GIF at 200 frames and 15 MB or less; -14 LUFS ±1 on the MP4.

## B10. Start
Use the motion-design skill with this file. Read $LIB/CATALOG.md and gdgtify-929495. Start from
$LIB/templates/kinetic-type-css for the layout and the wipe; drive it with renderAt and the kit springs; tokens live in
the piece's TOKENS block, no inline numbers. Stop at the 4-still gate, then build, review 2 to 4 rounds, render the MP4
and the GIF, and save to the gallery with this file as prompt.md (pushed once the PII scan reports no hits).

# Part C. Build log
Empty until motion-design builds from this file (director-prompt.md section 8).

# Receipts
- 2026-11-01, voice, the ramble: "make me a loop, like eight seconds, for my X pinned post, the words 'make things move' and each word kind of does what it says, black and white with orange, I want it as a GIF too, no sound I guess, or maybe sound for the mp4."
- 2026-11-01, read-back as spoken: "Writing it as lowercase 'make things move', no period, orange accent, a square 8-second loop, MP4 with light synthesized sound and a silent GIF. Say stop if any of that's wrong."
- 2026-11-01, answer: none (no veto).

# Archive (superseded; never build from this)
Nothing superseded yet.
````

## 3. Scroll-driven 3D hero: Fieldnote One

The ramble described a hero for a product page: a case that opens on scroll, buds that rise and turn, three facts, then
the specs. The ramble says only "the earbuds landing page"; step 2 found the repo and read it before any question.

Read first: `fieldnote-site/package.json` (next 15, react 19, motion 14.6.0, three 0.186, @react-three/fiber 9, drei; no
lenis, no gsap); tokens in `src/app/globals.css` `@theme` and `src/lib/motion.ts`; the product name "Fieldnote One", the
H1 and the lead in `src/app/page.tsx`; copy rules in the repo's `CLAUDE.md`.

The repo answered stack, tokens, the name and the lead. Batch 1 asked for the three caption lines with their numbers,
the case measurements, and the one real conflict in the ramble ("smooth scrolling" against "don't make it slow"); M-TYPE
needed no question, because "landing page" means web. Gleb answered all three and added "promo later".

What to notice:
- The scroll map carries px at all three viewports and checks every landing: 311 px desktop swipes and both 750 px phone
  flicks. The phone split and P differ from desktop because two flicks have to land in holds (A8 row 7).
- Captions are triggered on hold entry while the stage scrubs, so text never moves while it is read.
- "Smooth scrolling" became native scroll plus FOLLOW, and the ambient window closes within 5 s of the last input, so no
  pause control is needed (A8 rows 1 and 5).
- The LAB line maps t to intro, u and r from day one, which is what lets section 5 add a film without rebuilding.

````markdown
# Fieldnote One scroll hero: director prompt v1

> TYPE: web  ·  SCOPE (web): section
> MODULES (web): load-intro, scroll-scene, 3d-hero, text-reveal
> STATUS: draft  ·  MODE: GATED  ·  Updated 2026-11-01
> PROJECT: C:/Users/alikh/Desktop/Vibecoding/fieldnote-site  ·  THIS FILE: C:/Users/alikh/Desktop/Vibecoding/motion-design/prompts/directed/2026-11-01-fieldnote-one-scroll-hero.director.md  ·  GALLERY: not saved yet
> Gleb edits Part A. Part B is direction: the builder may tune it and reports every change in Part C.
> Builder: the motion-design skill. It never adds copy, facts, scenes or components that this file does not name.

## Revisions (newest first)
- v1 2026-11-01: written from a voice ramble and batch 1 (answered).

# Part A. Decide

## A1. What Gleb asked for
> "the case is sitting there closed and when you start scrolling it opens, the buds float up and turn toward you, then like three things pop up, battery, noise cancelling, fit, then it settles and you scroll into the specs ... has to work on phones ... people need to get to buy fast" (voice, 2026-11-01)
Answers: B1 "battery is 8 hours, 32 with the case. noise cancelling is adaptive. fit, three tip sizes in the box. the button just says Buy. no model, the case is 62 by 46 by 24 millimeters. native's fine. site only for now, promo later."
In one line: a scroll hero for the Fieldnote One product page: the closed case opens, the buds rise and turn to the
visitor, three facts land in three holds, and the specs follow. Full ramble: Receipts.

## A2. Goal
In three trackpad swipes a visitor watches the case open, the buds rise and three facts land, then reaches the specs, with Buy visible from first paint.
First 3 s of motion are about: the closed case catching one studio glint while the copy lands.
Success test: H04, H06 and H08 each show one caption settled in its hold at 1536x864, and perf.mjs --scroll at
desk1536 passes the always-web frame rule.

## A3. Output
| Key | Value |
|---|---|
| Placement | fieldnote-site, route /, the hero section mounted in src/app/page.tsx; above the fold; the specs section follows |
| Trigger and repeat | load (the intro runs every visit), then scroll-scrub through FOLLOW; captions trigger on each hold entry, every pass |
| Stack | Fixed: Next.js 15 App Router, React 19, TS strict, Tailwind v4 (@theme in src/app/globals.css), motion 14.6.0, three 0.186.x, @react-three/fiber 9, drei. Suggested: nothing added; no GSAP, no Lenis |
| Tokens | src/lib/motion.ts (EASE, SPRING, FOLLOW) and src/components/hero/stage.ts (scroll map, poses); no inline numbers |
| Devices | desk1536@1.25 (Gleb's Surface Pro 9, Iris Xe, primary) · desk1920@1 · phone390@3 · WebKit smoke yes (pin and WebGL) |
| Prototype → integration | Prototype at qa/hero-proto/index.html with the lab mode; integrate after the gate (H01 to H13) into src/components/hero/ (ScrollHero.tsx server markup and copy; HeroStage.tsx client stage loaded after first paint; stage.ts), public/hero/poster.webp and public/hero/plate-{a,b,c}.webp. Works only in those paths and the C2 and C3 owners |
| Speed caps | copy readable by 0.65 s; no loader; three facts within 3 swipes of 311 px; the specs heading by swipe 5; phone flicks 750 px |
| Lab mode | yes: renderAt maps t to the intro, u and r for QA stills and the later promo film |

## A4. Copy
| ID | Text (verbatim) | Status | Source | Where |
|---|---|---|---|---|
| L1 | Fieldnote One | LOCKED spelling (Gleb, 2026-11-01) | the repo's H1, src/app/page.tsx; spelling confirmed in the batch 1 read-back | C1 H1 |
| L2 | Earbuds that get out of the way. | LOCKED (Gleb, 2026-11-01) | the repo's hero copy, src/app/page.tsx | C1 lead |
| L3 | Buy | LOCKED (Gleb, 2026-11-01) | batch 1 | C1 CTA, C2 |
| L4 | 8 hours. 32 with the case. | LOCKED (Gleb, 2026-11-01) | batch 1, F1 | C1 caption 01 |
| L5 | Adaptive noise cancelling. | LOCKED (Gleb, 2026-11-01) | batch 1, F2 | C1 caption 02 |
| L6 | Three tip sizes in the box. | LOCKED (Gleb, 2026-11-01) | batch 1, F3 | C1 caption 03 |
| D1 | 01 / 03 · 02 / 03 · 03 / 03 | DRAFT (caption eyebrows) | director | C1 captions |
Copy rules in force: the repo's CLAUDE.md (sentence case, no exclamation marks); no U+2013/U+2014; captions keep
their periods.

## A5. Facts and disclosure
| ID | Claim | Source | Status | Used in |
|---|---|---|---|---|
| F1 | 8 hours of listening, 32 hours with the case | Gleb, batch 1, 2026-11-01 | OK | L4 |
| F2 | adaptive noise cancelling | Gleb, batch 1, 2026-11-01 | OK | L5 |
| F3 | three ear-tip sizes ship in the box | Gleb, batch 1, 2026-11-01 | OK | L6 |
Data-bound counts: none (the three facts are fixed copy).
Disclosure: Named Fieldnote One · Anonymized nothing · Withheld nothing · Never shown: price, ratings, other brands.

## A6. Assets
| Asset | Path | License / owner | Use | Status |
|---|---|---|---|---|
| Case and buds | none (primitives from B2 MODEL, Gleb's 62 x 46 x 24 mm) | Fieldnote | the C1 stage | default, approved from H01 |
| Geist, Geist Mono | the repo's font files | OFL | all text | OK |
| poster.webp, plate-a/b/c.webp | rendered by the lab from the prototype (`stills.mjs --gpu --webp 78`) | own | frame 0, reduced, fallback | to make |
Logos are never redrawn. Product UI is rebuilt from tokens; screenshots of it stay out. Fonts without a license file in
the repo are swapped to Geist. Missing assets are PLACEHOLDER.

## A7. Open questions
| Q | Question | Blocks | Default if unanswered |
|---|---|---|---|
| Q1 | A GLB of the case and buds? | the final likeness of the stage | primitives from B2 MODEL; poster and plates re-rendered when a GLB arrives |

## A8. Decisions the director made
| # | Decision | Why (quote, rule or evidence) | To change it, edit |
|---|---|---|---|
| 1 | native scroll; the scene reads it through FOLLOW (zeta 1, 3.5 Hz); no Lenis | Gleb: "smooth scrolling would be nice", then "native's fine" in batch 1; always-web keeps native scroll | B3 FOLLOW, C1 INPUT |
| 2 | captions trigger on hold entry; only the stage scrubs | text never moves while it is read | C1 STATES |
| 3 | phones animate on tier C with step-down | Gleb: "has to work on phones" | C1 MOBILE |
| 4 | the case closes on release, so the hero ends where it began | one object, read as a loop | C1 STATES release |
| 5 | ambient opens on input, closes 3.5 s after the last input, settles over 1.5 s | WCAG 2.2.2: self-started motion stops within 5 s, so no pause control is needed | C1 PERF |
| 6 | the specs heading by swipe 5; Buy in the sticky bar from first paint | "people need to get to buy fast" | C1 SCROLL MAP, C2 |
| 7 | phones get their own split and P = 1560 px | both 750 px flicks then land in holds (B and C) | C1 SCROLL MAP |
| 8 | no turntable spin, glow, bloom or particles | "like Apple but not cheesy"; (default) bans kept | B8 |
PARKED: the promo film (Gleb: "promo later"); the lab mode keeps it one prompt away.

# Part B. Direct

## B1. Concept
CONCEPT: the case is the stage: one object opens, presents its buds, and closes again. CENTRAL RULE: every move is the
product's own mechanism (the lid's hinge, the buds rising from their wells, the buds turning on their stems); nothing
else enters the frame.
OBJECTS: the case, its lid, two buds. CARRIER: the buds (they rise in M1, hold through three captions, and reseat on
release).

## B2. Look
Palette (from the repo's @theme in src/app/globals.css): ground #F0EDE8, ink #1C1B1A, muted #6F6B64, corner #DEDAD3 (the backdrop's corners, dithered), accent #D97757 (only on: the lid's top deck and the Buy button). No other hues.
Contrast (computed): ink #1C1B1A on ground #F0EDE8 14.73:1 · muted #6F6B64 on ground #F0EDE8 4.54:1 (eyebrows, on the ground only) · ink #1C1B1A on accent #D97757 5.51:1 (the Buy label) · ink #1C1B1A on corner #DEDAD3 12.35:1 (phone captions over the backdrop).
Muted text stays off the backdrop corners (3.80:1 there). The Buy label is ink: white text over the accent measures 3.12:1.
Type: H1 Geist 600 clamp(48px, 7vw, 104px), tracking -0.045 em; lead Geist 400 20/30; captions Geist 500 32/38;
eyebrows Geist Mono 500 12/16 uppercase, +0.16 em, tabular figures; minimum reading size 16 px (12 px only for the
uppercase mono eyebrows).
Shape and texture: radius 12 px on the Buy button; shadow none on DOM (the contact shadow lives in 3D); grain none;
gradients: the backdrop's radial from the ground to the corners, dithered.
MODEL (1 unit = 1 cm): case 6.2 x 4.6 x 2.4 (Gleb's 62 x 46 x 24 mm), bevel radius 0.6; lid hinged on the back edge at
70 percent of the height, opening 0 to 100 degrees; two wells 1.1 deep; buds with a 1.9 head and a 3.0 x 0.55 stem
ending in a 0.4 chrome cap. Never change: proportions, the hinge axis, the lid's top deck as the only accent surface.
Materials: case satin ceramic in the ground color, roughness 0.38, clearcoat 0.35; the lid deck in the accent; chrome
caps metalness 1, roughness 0.05.
Lights: key 3.0 at 5800 K, upper front left; fill 0.6 at 7500 K, low right; rim 4.0, upper back right; PMREM
RoomEnvironment 0.04; contact shadow 0.55; NeutralToneMapping, exposure 0.9; the backdrop pixel matched to the ground by
measurement.

## B3. Motion tokens
| Token | Value | Used for |
|---|---|---|
| EASE.enter | cubic-bezier(0.22, 1, 0.36, 1) | the lead, the specs rows |
| EASE.expo | cubic-bezier(0.16, 1, 0.3, 1) | type reveals |
| EASE.move | cubic-bezier(0.76, 0, 0.24, 1) | camera, scrubbed moves, the canvas crossfade |
| EASE.exit | cubic-bezier(0.7, 0, 0.84, 0), 0.24 s | captions out |
| EASE.seat | cubic-bezier(0.65, 0, 0.35, 1) | the buds descending on release |
| EASE.shut | cubic-bezier(0.32, 0, 0.67, 0) | the lid shutting on release |
| SPRING.premium | visualDuration 0.5, bounce 0.1 | the CTA's scale-in |
| FOLLOW | critically damped, zeta 1, 3.5 Hz | the scene reads scroll through it |
| PARALLAX | critically damped, zeta 1, 1.2 Hz | the pointer offset (fine pointers) |
| PUSH | camera distance 2 percent closer across each hold | holds |
| FLOAT | 0.05 units on a 4 s sine | ambient, while the window is open |
Rules: one hero per viewport; secondaries at 50 to 70 percent of its travel, 100 to 200 ms later; ambient under 5
percent; opacity and color never spring; text never overshoots; the camera settles slower than its subject; a scrubbed
value never springs (its overshoot lives in keyframes).
CAMERA: fov 30; elevation 12 to 19 degrees, never overhead; azimuth 34 to 28 degrees on the intro and 28 to -20 on M2;
distance 21 to 20.2 on the intro and 20.2 to 16 on M1; every stop at zero velocity; never parked (PUSH in holds, an
azimuth drift of ±1 degree on 14 s while the ambient window is open).

## B4. Timeline
Components in page order: C1 ScrollHero, C2 TopBar Buy, C3 Specs entrance. All numbers come from B3 tokens and from
stage.ts.

## C1. ScrollHero (owner: src/components/hero/*)
TRIGGER.  load (the intro clock from first paint, every visit), then scroll-scrub through FOLLOW.
FRAME.    Section height calc(100lvh + P); a sticky 100lvh stage. Desktop: the copy column on the left 40 percent (from
  8vw), the canvas on the right 60 percent, top 72 px (under the bar), bottom 0. Phones: copy on top (to 38lvh), the
  canvas below (lens shift 0, -0.36). The specs section follows at z 1 and rises over the stage's bottom edge.
SCROLL MAP. Desktop P = clamp(1180px, 140lvh, 1240px); phones P = 1560 px outright (150lvh is 1266 px at 844, under the
  1560 px two flick landings need); u = (scrollY - top) / P;
  release r over 0.5 × 100lvh on desktop and 1 × 100lvh on phones.
  | u desktop | u phone | segment | px @1536x864 (P 1210) | px @1920x1080 (P 1240) | px @390x844 (P 1560) |
  |---|---|---|---|---|---|
  | 0.00 to 0.04 | 0.00 to 0.03 | anticipation | 0 to 48 | 0 to 50 | 0 to 47 |
  | 0.04 to 0.18 | 0.03 to 0.13 | M1: the lid opens, the buds rise | 48 to 218 | 50 to 223 | 47 to 203 |
  | 0.18 to 0.36 | 0.13 to 0.36 | HOLD A, caption 01 | 218 to 436 | 223 to 446 | 203 to 562 |
  | 0.36 to 0.44 | 0.36 to 0.42 | M2: the camera orbits to the side | 436 to 532 | 446 to 546 | 562 to 655 |
  | 0.44 to 0.62 | 0.42 to 0.62 | HOLD B, caption 02 | 532 to 750 | 546 to 769 | 655 to 967 |
  | 0.62 to 0.70 | 0.62 to 0.68 | M3: the buds turn to show the tips | 750 to 847 | 769 to 868 | 967 to 1061 |
  | 0.70 to 1.00 | 0.68 to 1.00 | HOLD C, caption 03 (the longest) | 847 to 1210 | 868 to 1240 | 1061 to 1560 |
  | r 0 to 1 | r 0 to 1 | release: the buds reseat, the lid shuts | 1210 to 1642 | 1240 to 1780 | 1560 to 2404 |
  Desktop landings (311 px swipes at 311, 622 and 933 px): @1536 u 0.26, 0.51 and 0.77 in HOLD A, B and C, at 93, 90
  and 86 px from the nearest move; @1920 u 0.25, 0.50 and 0.75, at 88, 76 and 65 px; at the 1180 px floor (viewports
  842 px tall or less) u 0.26, 0.53 and 0.79, 99 px or more from a move.
  Phone landings (750 px flicks at 750 and 1500 px): u 0.48 in HOLD B, 95 px past M2; u 0.96 in HOLD C, 439 px past M3
  and 60 px before the pin ends (the release holds still until r 0.10, 144 px further). The first flick crosses HOLD A
  in momentum (iOS: velocity × 0.998 per ms), on screen from about 177 to 730 ms, too short for caption 01 to settle and
  be read; so on phones the captions stack (C1 MOBILE) and caption 01 stays readable after the flick passes.
  The specs heading is in view by the 5th desktop swipe (1555 px = r 0.80 at 1536x864); Buy sits in the bar from first paint.
STATES.   Intro (s from first paint): poster.webp (the closed case at rest, a --gpu still) is frame 0; the first canvas frame crossfades
  over it in 0.4 s on EASE.move. 0.10 s: H1 words rise through masks as CSS keyframes from first paint (no JS, so LCP paints with them), 90 ms apart, 0.8 s on EASE.expo. 0.40 s: the lead
  rises 12 px with opacity, 0.6 s on EASE.enter. 0.60 s: the CTA scales 0.96 to 1 on SPRING.premium. Copy readable by
  0.65 s. 0.30 to 0.90 s: one studio glint sweeps the lid (environment rotation 0.15 turn). Camera azimuth 34 to 28
  degrees and distance 21 to 20.2 from 0.2 to 1.4 s on EASE.move. Settled by 1.6 s.
  u 0.00 to 0.04: the lid presses 1.5 degrees shut and the case squashes to scaleY 0.98 (xz 1/sqrt(sy)).
  u 0.04 to 0.18: the lid opens 0 to 100 degrees on keyframes 0, 103, 100 at 0, 0.8, 1; the buds rise 4.0 units, the
  right one first, the left 0.02 u later; from 40 percent of the rise each tilts 14 degrees outward and turns 35 degrees
  to the camera; camera distance 20.2 to 16 on EASE.move. H1, lead and CTA leave up 60 px with opacity to 0 by u 0.12
  (the CTA by 0.08); they move only after the user scrolls.
  HOLD A: PUSH; FLOAT while the ambient window is open.
  u 0.36 to 0.44: camera azimuth 28 to -20 degrees and elevation 12 to 19 on EASE.move; it lands at zero velocity.
  HOLD B: PUSH; one glint crosses the stems' chrome caps per hold entry.
  u 0.62 to 0.70: the buds turn 180 degrees about their stems on EASE.move, the right one first, the left 0.02 u later.
  HOLD C: PUSH; the longest hold.
  Release (the stage unpins at u 1 and scrolls up natively; the specs enter from the bottom at r 0): r 0.10 to 0.55 the
  buds descend into their wells on EASE.seat with a 0.05-unit magnetic dip; r 0.55 to 0.80 the lid shuts on EASE.shut
  with a 3 degree bounce and the case recoils 1.5 percent; the closed case is the last thing leaving; the canvas parks
  once 50 percent out of view.
  Captions: one DOM slot (desktop: the left column, top 50 percent, 380 px wide; phones: under the copy, 20 px
  gutters). Triggered while the stage scrubs: when u enters a hold (+0.01 u) the D1 eyebrow and the caption rise through masks,
  0.5 s on EASE.expo, 120 ms apart; they leave in 0.24 s on EASE.exit when u leaves the hold. A caption names the hold
  on screen.
INPUT.    Fine pointers only: the camera target shifts up to (0.2, 0.1) units on PARALLAX. No orbit controls and no drag:
  scroll owns the camera. Native scroll: no Lenis, no scroll-snap, no preventDefault on wheel or touch.
MOBILE.   Tier C (under 768 px): the same choreography on the phone split and P, DPR cap 1.5, phone poses (distance ×
  1.5), the contact shadow only (no shadow map). Captions stack as rows under the copy: each rises at its hold entry
  and stays, so a flick that crosses HOLD A leaves caption 01 on screen. The stage is sized in lvh; a resize that changes neither the canvas
  size, the DPR nor the section height is ignored (URL bar).
REDUCED.  No pin (section 100lvh), no canvas, no intro: poster.webp complete with the copy, then three plates
  (plate-a/b/c.webp from `stills.mjs --gpu --webp 78` at u 0.27, 0.53 and 0.85, 1200x750 CSS px at 2x, 90 KB or less each,
  lazy) stacked with their captions; 100 ms crossfades only.
FALLBACK. No WebGL2, a failed context or a lost context: the reduced layout in place; on restore, rebuild and resume.
  No JS: the poster and the copy, static.
A11Y.     The canvas is aria-hidden; H1, lead and captions are real text in reading order; the CTA's focus ring is 2 px
  accent with a 2 px offset; the copy column sits on the ground (4.5:1 or more on every still).
PERF.     Primitives (0 KB of geometry); the HeroStage chunk loads after first paint on idle (600 ms timeout, a plain
  timeout where requestIdleCallback is missing); shaders through renderer.compileAsync; frameloop "demand", invalidated
  while the intro runs, FOLLOW is unsettled (|Δu| > 1e-4), a fade runs, or the ambient window is open (30 fps; it opens on
  scroll or pointer input, closes 3.5 s after the last one, then settles over 1.5 s and stops); 0 fps off screen and in
  a hidden tab. DPR [1, 1.5]; step-down rungs on desktop 1.5, 1.25 and 1.0 DPR, then the environment map 256 to 128;
  phones 1.5, 1.0 and 0.75 DPR; the ladder reads p75 over 60 active frames, steps above 25 ms, at a hold. No allocations
  in useFrame; scroll read from a MotionValue into a ref.
NEVER.    The Buy button never moves; no turntable spin; no text in 3D; the camera never exactly overhead; captions
  never scrubbed.
LAB.      renderAt(t): t 0 to 1.6 s plays the intro clock; t 2.0 to 12.0 s sets u = (t - 2.0) / 10; t 12.0 to 15.0 s sets
  r = (t - 12.0) / 3; ?u= and ?r= jump; ?tier=phone, ?reduced=1 and ?nostep=1 for QA.
QA.       H01 to H13 (B9).

## C2. TopBar Buy (owner: src/components/TopBar.tsx)
TRIGGER.  none: static from first paint.
FRAME.    The sticky bar's right end, above the hero stage.
STATES.   rest only; the stage's PUSH and FOLLOW never reach it, and its hover and press come from the site's Button.
REDUCED.  the same as rest.
NEVER.    Its position never animates; it never hides under the hero.
QA.       H02 and H10 show it in place.

## C3. Specs entrance (owner: src/components/Specs.tsx)
TRIGGER.  in-view at 20 percent, once.
FRAME.    The section after the hero; it rises over the stage's bottom edge at z 1.
STATES.   The heading rises 16 px in 500 ms on EASE.enter, then the rows, 60 ms apart, 6 at most.
REDUCED.  static.
QA.       H11.

## B5. Sound
none.

## B6. Versions, devices and fallbacks
Devices: desk1536@1.25 (primary), desk1920@1, phone390@3; one WebKit smoke (pin, lvh and WebGL). Tiers: A on desktop;
C under 768 px (C1 MOBILE); S for reduced motion, no WebGL2, or a failed or lost context (C1 REDUCED and FALLBACK).
Frame 0 on every tier: public/hero/poster.webp in server HTML. Reduced-motion twins: C1 REDUCED, C2 and C3 static.
The a11y floor: $LIB/prompts/always-web.md.

## B7. Budget
Performance (web): $LIB/prompts/always-web.md budgets, overrides: none; geometry 0 KB (primitives); the HeroStage chunk
size is reported in C5.
Machine:
```
BUDGET (16 GB RAM shared with Iris Xe, small SSD)
Deliverables now: the standalone prototype with its lab mode; then the integrated section
Render: no MP4; previews = named stills on one labeled sheet per device; poster and plates a/b/c as WebP (stills.mjs --webp)
Engine/site: site effect: prototype standalone, dev server only for integration, QA on a production build
Heavy steps: WebGL stills and audits (--gpu), perf.mjs, next build, the dev server; one at a time under the lab lock; never --force
Check: node "$LIB/lab/status.mjs" --class heavy before each heavy step (exit 0 green, 1 amber, 2 red)
Stop and ask if: before a heavy step disk < 12 GB, RAM < 2 GB free, commit headroom < 5 GB or pagefile > 14 GB;
                 at any time disk < 8 GB or RAM < 1 GB; a step would keep > 2 GB of frames
Cleanup: superseded stills and sheets; .next-build after live QA; keep the poster, plates, perf.json and the final sheets
```

## B8. Banned
Everything in $LIB/prompts/ban-list.md, plus:
- (hard) copy beyond A4; any number beyond F1 to F3
- (default) turntable spins, glow, bloom, particles, lens flares, a dark-space ground, floating 3D text
- (default) scroll-snap, Lenis, preventDefault on wheel or touch
- (default) captions that change before their hold

## B9. QA
Gate (MODE GATED): the C1 scroll map + H01, H02, H04, H06, H08 and H10 on one labeled sheet per device, from the
prototype, before integration.
| ID | When (f, t, u, vh or state) | Device or aspect | The viewer should see |
|---|---|---|---|
| H01 | t 0 | desk1536, phone390 | the poster: the closed case, copy painted, no blank canvas |
| H02 | t 0.65 s | desk1536 | H1, lead and CTA readable; the glint mid-lid; Buy in the bar |
| H03 | u 0.11 | desk1536 | the lid near 60 degrees, the right bud ahead of the left, the copy half gone |
| H04 | u 0.27 | desk1536, desk1920 | the buds facing the camera above the case, caption 01 settled |
| H05 | u 0.40 | desk1536 | the camera mid-orbit, no caption change yet |
| H06 | u 0.53 | desk1536, desk1920 | the side view, caption 02 |
| H07 | u 0.66 | desk1536 | the buds mid-turn |
| H08 | u 0.85 | desk1536, desk1920 | the tips visible, caption 03 |
| H09 | r 0.45 | desk1536 | the buds seating as the stage rises, the specs' top in the lower third |
| H10 | r 1.0 | desk1536, phone390 | the closed case leaving the top half, the specs heading in view, Buy in the bar |
| H11 | state: specs 30 percent in view | desk1536 | the specs heading settled, rows rising |
| H12 | u 0.48 | phone390 | the first flick's landing: the side view, caption 02 |
| H13 | u 0.96 | phone390 | the second flick's landing: the tips visible, caption 03 |
Reduced set: H01, H04, H06 and H08 with ?reduced=1 show the poster and the plates.
Checks: the always-web.md acceptance tests 1 to 14 at desk1536, desk1920, phone390 and reduced; landings.json from the
C1 px table (test 4); perf.mjs --scroll per device.
Acceptance: the always-web budgets with no overrides: p99 ≤ max(17.5 ms, control p99 + 1 ms) over the scripted 311 px
swipe run on Iris Xe; 0 frames in 5 s of idle after the ambient window closes; LCP = the H1 from server HTML; the first
3D frame within 600 ms of FCP.

## B10. Start
Use the motion-design skill with this file. Read $LIB/CATALOG.md, motion-design's references/web-effects.md,
motion-react.md, engines.md (three r186 traps) and numbers.md, and $LIB/reference/research/prompts-3d-interactive-skillry.md.
Start from $LIB/templates/dual-mode (drawFrame, renderAt, the live loop, the poster as frame 0) with three-studio's
lights, PMREM and contact shadow, and templates/motion-react/src/tokens.ts. Build in qa/hero-proto/; integrate into
src/components/hero/ after the gate. Tokens live in src/lib/motion.ts and stage.ts; no inline numbers. Stop at the gate.
Then build, review 2 to 4 rounds, integrate, run the acceptance tests, and save to the gallery with this file as
prompt.md (--kind web, pushed once the PII scan reports no hits).

# Part C. Build log
Empty until motion-design builds from this file (director-prompt.md section 8).

# Receipts
- 2026-11-01, voice, the ramble: "ok so the earbuds landing page, the case is sitting there closed and when you start scrolling it opens, the buds float up and turn toward you, then like three things pop up, battery, noise cancelling, fit, then it settles and you scroll into the specs. like Apple but not cheesy. has to work on phones. use our colors. smooth scrolling would be nice. don't make it slow, people need to get to buy fast."
- 2026-11-01, read-back and batch 1 as spoken: "A scroll hero for Fieldnote One, F-I-E-L-D-N-O-T-E. The case sits closed, opens as you scroll, the buds rise and turn to you, then three facts land one at a time and you scroll on into the specs. Phones get the same moves on a lighter setting. Your colors from the site. Three quick ones. One: the three caption lines, with their numbers? Two: a 3D file of the case, or its measurements? Three: smooth scrolling as native scroll with the case easing behind it, or the Lenis library? Or I go native, which keeps the page fast."
- 2026-11-01, batch 1 answer: "battery is 8 hours, 32 with the case. noise cancelling is adaptive. fit, three tip sizes in the box. the button just says Buy. no model, the case is 62 by 46 by 24 millimeters. native's fine. site only for now, promo later."

# Archive (superseded; never build from this)
Nothing superseded yet.
````

## 4. Micro-interaction set

The ramble listed six control families in one breath. The repo answered tokens and stack, so the only question was the
quick "what must never move" line (M5), answered in four words. SCOPE is effect: one token set, one block per family.

What to notice:
- Every block carries TRIGGER, FRAME, STATES, INPUT, REDUCED, A11Y and QA, because every control is interactive.
- The state commits before any animation (INP 200 ms or less), and every hover has a focus-visible twin.
- The email address never appears in the file: D3 is data-bound to the repo, because the library is public.
- Springs that touch position and scale are named tokens; opacity and color always ride the fade tween.

````markdown
# Site micro-interactions: director prompt v1

> TYPE: web  ·  SCOPE (web): effect
> MODULES (web): micro
> STATUS: draft  ·  MODE: GATED  ·  Updated 2026-11-01
> PROJECT: C:/Users/alikh/Desktop/Vibecoding/example-site  ·  THIS FILE: C:/Users/alikh/Desktop/Vibecoding/motion-design/prompts/directed/2026-11-01-site-micro-interactions.director.md  ·  GALLERY: not saved yet
> Gleb edits Part A. Part B is direction: the builder may tune it and reports every change in Part C.
> Builder: the motion-design skill. It never adds copy, facts, scenes or components that this file does not name.

## Revisions (newest first)
- v1 2026-11-01: written from a voice ramble and one quick question (answered).

# Part A. Decide

## A1. What Gleb asked for
> "the buttons should feel really nice when you click, squishy but not childish, the nav thing where the line slides between links, copying the email should do a little check and a toast, toggles like iOS, and the project cards could tilt a bit" (voice, 2026-11-01)
Answers: M5 "the nav text and the card text stay still."
In one line: one token set for six control families: buttons, a magnetic CTA, the nav marker, toggles, copy email and
card tilt. Full ramble: Receipts.

## A2. Goal
Every control answers a press or hover within 150 ms on Gleb's Surface, feels physical and adult, and never makes a visitor wait on an animation.
First 3 s of motion are about: nothing self-starting; every move answers an input.
Success test: INP stays at 200 ms or less over 20 rapid clicks per control (perf.mjs), and H01 to H18 match B9.

## A3. Output
| Key | Value |
|---|---|
| Placement | example-site, every route: Button, MagneticButton (one per page), the nav marker in TopBar, Toggle, CopyEmail in the footer, ProjectCard on /work |
| Trigger and repeat | hover (fine pointer), press, focus-visible, drag (Toggle), click (CopyEmail); every time |
| Stack | Fixed: Next.js 15 App Router, React 19, motion 14.6.0, Tailwind v4. Suggested: nothing added |
| Tokens | src/lib/motion.ts; colors from @theme in src/app/globals.css; no inline numbers |
| Devices | desk1536@1.25 (Gleb's Surface Pro 9, Iris Xe, primary) · desk1920@1 · phone390@3 · WebKit smoke no |
| Prototype → integration | Prototype at qa/micro-proto/index.html (vanilla Motion 14.6.0 from the motion-ui template) with a state reel; integrate into src/components/ui/, src/components/TopBar.tsx and src/components/work/ProjectCard.tsx after the gate. Works only in those paths and src/lib/motion.ts |
| Speed caps | feedback within 150 ms; INP 200 ms or less |
| Lab mode | yes: renderAt(t) poses each control in a scripted state reel (0.5 s per state) for the named stills |

## A4. Copy
| ID | Text (verbatim) | Status | Source | Where |
|---|---|---|---|---|
| D1 | Email address copied | DRAFT | director | C5 toast |
| D2 | Open | DRAFT | director | C6 card link |
| D3 | {CONTACT_EMAIL from src/content/site.ts} | data-bound; never typed into this file | the repo | C5, copied to the clipboard |
Copy rules in force: the repo's CLAUDE.md (sentence case, no exclamation marks); no U+2013/U+2014; button labels
stay as the repo writes them.

## A5. Facts and disclosure
None: the controls make no claims.
Data-bound counts: none. Disclosure: the email address appears on the site as the repo already shows it and stays out
of this file (the library is public).

## A6. Assets
| Asset | Path | License / owner | Use | Status |
|---|---|---|---|---|
| Copy and check icons | src/components/ui/icons.tsx | own | C5 | OK |
| Geist | the repo's font files | OFL | labels, the toast | OK |
Logos are never redrawn. Fonts without a license file in the repo are swapped to Geist. Missing assets are PLACEHOLDER.

## A7. Open questions
| Q | Question | Blocks | Default if unanswered |
|---|---|---|---|
| Q1 | The magnetic pull on every primary button, or only on the page's main CTA? | the reach of C2 | only the main CTA, one per page |

## A8. Decisions the director made
| # | Decision | Why (quote, rule or evidence) | To change it, edit |
|---|---|---|---|
| 1 | one press scale, 0.97, for every button | "squishy but not childish": 3 percent reads as give | B3 press |
| 2 | tilt only on fine pointers; card text stays flat | Gleb: "the card text stay still" | C6 |
| 3 | the nav marker glides between links on SPRING.snappy (0.35 s, bounce 0.15) | "the line slides between links" | B3, C3 |
| 4 | the toggle knob stretches on two springs, one per edge | "toggles like iOS" | B3 SPRING.knobLead, SPRING.knobTrail |
| 5 | the clipboard write happens before any animation | INP 200 ms or less: state first, animation second | C5 |
| 6 | one magnetic CTA per page | two pulls compete for the one hero slot | C2, Q1 |
PARKED: a hover sound on the CTA (sound stays off on this site).

# Part B. Direct

## B1. Concept
CONCEPT: every control answers in its own material: buttons give, the nav line slides, toggles stretch, the copy icon
turns into a check, cards lean toward the pointer. CENTRAL RULE: motion is feedback for an input that already happened;
nothing moves on its own.
OBJECTS: each control's own parts (the button face, the marker line, the knob, the icon, the card's cover). CARRIER:
none; each control stands alone.

## B2. Look
Palette (from the repo's @theme in src/app/globals.css): paper #F4F2ED, ink #141414, muted #6B675F, accent #E8572A (only on: focus rings, the active-route underline, the toggle track when on, the copy check). No other hues.
Contrast (computed): ink #141414 on paper #F4F2ED 16.47:1 · paper #F4F2ED on ink #141414 16.47:1 (primary labels and the toast) · paper #F4F2ED on muted #6B675F 5.03:1 (the primary hover) · muted #6B675F on paper #F4F2ED 5.03:1 (inactive nav links) · accent #E8572A on paper #F4F2ED 3.22:1 (non-text: focus rings, the check icon, the toggle track).
Type: labels Geist 500 15/20; the toast Geist 500 14/20; minimum reading size 14 px.
Shape and texture: radius 10 px on buttons and 999 px on the toggle and the toast; shadow: the card's shadow lives on a
pseudo-element whose opacity animates; grain none; gradients none.

## B3. Motion tokens
| Token | Value | Used for |
|---|---|---|
| SPRING.touch | visualDuration 0.25, bounce 0.2 | press, hover lift, drag release |
| SPRING.snappy | visualDuration 0.35, bounce 0.15 | the nav marker's layout glide |
| SPRING.premium | visualDuration 0.5, bounce 0.1 | the toast arriving |
| SPRING.card | zeta 0.7 at 2.4 Hz = stiffness 227, damping 21.1, mass 1 | card tilt |
| SPRING.magnet | visualDuration 0.3, bounce 0.3 | the magnetic follow |
| SPRING.home | visualDuration 0.45, bounce 0.35 | the magnetic return |
| SPRING.knobLead | visualDuration 0.18, bounce 0.15 | the toggle knob's leading edge |
| SPRING.knobTrail | visualDuration 0.30, bounce 0.1 | the toggle knob's trailing edge |
| fade | duration 0.15, ease "easeOut" | every opacity and color change |
| EASE.enter | cubic-bezier(0.22, 1, 0.36, 1) | the marker drawing in, the card link reveal |
| EASE.expo | cubic-bezier(0.16, 1, 0.3, 1) | the check drawing |
| EASE.exit | cubic-bezier(0.7, 0, 0.84, 0) | the marker retracting, the toast leaving |
| DURATION.exit | 0.24 s | the toast leaving |
| press | scale 0.97 | every button |
| lift | y -2 px on buttons, -4 px on cards | hover |
| tilt | 7 degrees per axis at most (4 on tall cards), perspective 1200 px | the card's cover |
Rules: position and scale may spring; opacity and color always tween on fade. The app is wrapped once in
`<MotionConfig reducedMotion="user">`. State changes commit before any animation starts.

## B4. Timeline
Six control families, one block each, in order of frequency: C1 Button, C2 Magnetic CTA, C3 Nav marker, C4 Toggle, C5
Copy email, C6 Card tilt. Each STATES row is one state; t values come from the prototype's state reel.

## C1. Button (owner: src/components/ui/Button.tsx)
TRIGGER.  hover (fine pointer), press, focus-visible; every time.
FRAME.    Every primary and ghost button on every route; the box never changes size on hover or press.
STATES.   rest; hover: lift on SPRING.touch, the primary's background ink to muted on fade; press: press on SPRING.touch
  (whileTap), springing back on release; focus-visible: the ring shows on its first frame (2 px accent, offset 2 px)
  and only the offset eases 4 to 2 px over 0.12 s; disabled: no motion; loading: a spinner only after 150 ms, kept 400
  ms or more once shown, the label's width changing through layout.
INPUT.    Enter and Space trigger the press state; the click commits state on pointerup before any animation; rapid
  clicks never queue animations.
REDUCED.  No lift and no scale; the color fades stay.
A11Y.     Targets 24 x 24 px or larger (WCAG 2.5.8); the focus ring measures 3.22:1 against paper.
QA.       H01 rest · H02 hover · H03 pressed, 60 ms into the press · H04 focus-visible · H05 disabled · H06 loading at 200 ms.

## C2. Magnetic CTA (owner: src/components/ui/MagneticButton.tsx)
TRIGGER.  hover (fine pointer), press; every time.
FRAME.    The page's main CTA, one per page; its hit area stays the button's box.
STATES.   it follows the pointer up to 14 px in x and 8 px in y (0.6 of x) on SPRING.magnet; it returns on SPRING.home
  when the pointer leaves; press on SPRING.touch as in C1.
INPUT.    Pointer only. Keyboard focus shows C1's focus state without the pull; the rect is cached on pointerenter.
MOBILE.   Off: a plain C1 button.
REDUCED.  Off: a plain C1 button.
A11Y.     As C1; the pull never carries the focus ring off the button.
PERF.     No layout read per pointer move; one transform writer.
QA.       H07 pulled 14 px toward a pointer at the right edge · H08 home after leave.

## C3. Nav marker (owner: src/components/TopBar.tsx)
TRIGGER.  hover (fine pointer) and focus-visible on the nav links; every time.
FRAME.    One 1 px ink marker under the hovered or focused link in the top bar; the active route keeps a static accent
  underline with aria-current="page".
STATES.   first hover: the marker draws in from the left, scaleX 0 to 1 over 0.24 s on EASE.enter; between links it
  glides on SPRING.snappy (layoutId "nav-marker", 0.35 s); on leave it retracts to the right over 0.18 s on EASE.exit;
  the other links fade to muted on fade.
INPUT.    Pointer and keyboard drive the same marker; a fast sweep across links retargets the spring mid-flight.
REDUCED.  The marker jumps between links with no glide; the color still fades.
A11Y.     aria-current on the active link; the marker is decorative (aria-hidden).
NEVER.    Link text never moves.
QA.       H09 the marker mid-glide between two links · H10 focus-visible on a link, the marker under it.

## C4. Toggle (owner: src/components/ui/Toggle.tsx)
TRIGGER.  press, drag; every time.
FRAME.    A 44 x 26 px track with a 22 px knob; the pill never changes its box.
STATES.   on press the knob's leading edge rides SPRING.knobLead and its trailing edge SPRING.knobTrail, drawn with x and
  scaleX, so it stretches mid-travel; the track's color tweens on fade, muted to accent.
  Drag: the knob follows the pointer and springs from its release velocity on SPRING.touch; past the end it rubber-bands
  (elastic 0.2).
INPUT.    Click, tap, Space and drag toggle it; the state commits on release, before the knob moves.
REDUCED.  The knob snaps; the color fades.
A11Y.     role="switch" with aria-checked; Space toggles; the label is clickable.
QA.       H11 to H14: 0, 60, 120 and 200 ms after a click · H15 mid-drag past the end.

## C5. Copy email (owner: src/components/ui/CopyEmail.tsx)
TRIGGER.  click, or Enter on the copy button; every time.
FRAME.    The footer's contact row; the icon swaps in place in its 20 px box; the toast sits bottom center, 24 px above
  the viewport's edge.
STATES.   the clipboard write of D3 happens first. The copy icon scales 1 to 0.6 with opacity to 0 over 0.12 s on fade;
  the check draws pathLength 0 to 1 over 0.45 s on EASE.expo, starting at 0.08 s; the copy icon returns after 2.0 s.
  The toast (D1) enters y 24 to 0 on SPRING.premium with opacity on fade, holds 2.0 s (3 words need 1.4 s), and leaves
  y +12 with opacity 0 over DURATION.exit on EASE.exit; hover or focus pauses the hold.
INPUT.    A second click during the 2.0 s hold restarts the hold; a second toast never stacks.
REDUCED.  No travel; the icon and the toast crossfade in 0.12 s.
A11Y.     A role="status" polite region mounted at page load announces D1; the button keeps the repo's accessible name.
QA.       H16 the check mid-draw with the toast entering.

## C6. Card tilt (owner: src/components/work/ProjectCard.tsx)
TRIGGER.  hover (fine pointer), focus-visible; every time.
FRAME.    Project cards on /work; only the cover image tilts; the card's box and text stay put.
STATES.   the cover tilts toward the pointer up to tilt on SPRING.card; the card lifts on SPRING.touch; the
  shadow pseudo-element's opacity goes 0 to 1 on fade; the D2 link reveals through a mask from the left, 0.4 s on
  EASE.expo.
INPUT.    Focus-visible shows the lift and the link reveal without tilt.
MOBILE.   No tilt; a tap goes straight to the project.
REDUCED.  No tilt and no lift; the link shows at rest.
A11Y.     The whole card is one link; the reveal is decorative.
NEVER.    Card text never tilts or moves.
QA.       H17 tilted toward the top-left corner · H18 focus-visible lift without tilt.

## B5. Sound
none.

## B6. Versions, devices and fallbacks
Devices: desk1536@1.25 (primary), desk1920@1, phone390@3; no WebKit run (no pin, no lvh, no WebGL). One tier: nothing
here draws on a canvas. Frame 0 is each control at rest. Reduced-motion twins: every block's REDUCED line. Touch: hover
states sit behind (hover: hover) and (pointer: fine); taps get the press state. The a11y floor:
$LIB/prompts/always-web.md.

## B7. Budget
Performance (web): $LIB/prompts/always-web.md budgets, overrides: INP 200 ms or less measured over 20 rapid clicks per
control.
Machine:
```
BUDGET (16 GB RAM shared with Iris Xe, small SSD)
Deliverables now: the standalone prototype with its state reel; then the integrated components
Render: no MP4; previews = 18 named stills on one labeled sheet per device
Engine/site: site effect: prototype standalone, dev server only for integration, QA on a production build
Heavy steps: perf.mjs, next build, the dev server; one at a time under the lab lock; never --force
Check: node "$LIB/lab/status.mjs" --class heavy before each heavy step (exit 0 green, 1 amber, 2 red)
Stop and ask if: before a heavy step disk < 12 GB, RAM < 2 GB free, commit headroom < 5 GB or pagefile > 14 GB;
                 at any time disk < 8 GB or RAM < 1 GB
Cleanup: superseded stills and sheets; .next-build after live QA; keep the final sheets and perf.json
```

## B8. Banned
Everything in $LIB/prompts/ban-list.md, plus:
- (hard) copy beyond A4; the email address typed anywhere in this file or the gallery
- (default) box-shadow or width tweens; staggerChildren
- (default) bounce on opacity or color; tilt on text
- (default) content that only hover reveals; a control that waits on an animation before acting

## B9. QA
Gate (MODE GATED): H01, H03, H09, H12, H16 and H17 on one labeled sheet, from the prototype, before integration.
| ID | When (f, t, u, vh or state) | Device or aspect | The viewer should see |
|---|---|---|---|
| H01 | state: Button rest | desk1536 | the primary and ghost buttons at rest |
| H02 | state: Button hover | desk1536 | lifted 2 px, the primary on muted |
| H03 | state: Button press +60 ms | desk1536 | scaled near 0.97, the label sharp |
| H04 | state: Button focus-visible | desk1536 | the 2 px accent ring with its offset settled at 2 px |
| H05 | state: Button disabled | desk1536 | no lift, no ring |
| H06 | state: Button loading +200 ms | desk1536 | the spinner showing, the width changed through layout |
| H07 | state: CTA pulled | desk1536 | the CTA 14 px toward the pointer, its ring still on it |
| H08 | state: CTA home | desk1536 | back at rest after leave |
| H09 | state: nav glide midpoint | desk1536 | the marker between two links, the link text still |
| H10 | state: nav focus-visible | desk1536 | the marker under the focused link |
| H11 | state: Toggle +0 ms | desk1536 | the knob at its start, the track muted |
| H12 | state: Toggle +60 ms | desk1536 | the knob stretched mid-travel |
| H13 | state: Toggle +120 ms | desk1536 | the knob arriving, the track turning accent |
| H14 | state: Toggle +200 ms | desk1536 | the knob settled, the track accent |
| H15 | state: Toggle dragged past the end | desk1536 | the knob rubber-banding past the track's end |
| H16 | state: Copy +0.3 s | desk1536 | the check mid-draw, the toast entering with D1 |
| H17 | state: Card tilted | desk1536 | the cover tilted toward the top-left, the card text flat |
| H18 | state: Card focus-visible | desk1536, phone390 | lifted, the D2 link revealed, no tilt; on the phone no hover state |
Checks: always-web tests 1, 2, 7, 8, 10, 12 and 13, plus test 5 for INP; the test 1 scan finds no staggerChildren, no
visualDuration without bounce, and no box-shadow or width animation.
Acceptance: INP 200 ms or less; 0 console errors; a keyboard tab-through shows every focus state; touch emulation shows
no hover state.

## B10. Start
Use the motion-design skill with this file. Read motion-design's references/motion-react.md (the v14 traps) and
web-effects.md. Start from $LIB/templates/motion-react/src (MagneticButton, Toasts) and $LIB/templates/motion-ui for
the vanilla prototype. Tokens live in src/lib/motion.ts; no inline numbers. Stop at the gate. Then integrate, run the
acceptance tests, and save to the gallery with this file as prompt.md (--kind web, pushed once the PII scan reports no hits).

# Part C. Build log
Empty until motion-design builds from this file (director-prompt.md section 8).

# Receipts
- 2026-11-01, voice, the ramble: "the buttons should feel really nice when you click, squishy but not childish, the nav thing where the line slides between links, copying the email should do a little check and a toast, toggles like iOS, and the project cards could tilt a bit"
- 2026-11-01, read-back and the one question as spoken: "Six small things on one set of springs: buttons that give a little when you press, a line that glides between nav links, a check and a short toast when the email is copied, iOS-style toggles, and cards that lean toward your pointer. One quick one: what should never move? Or I'll keep all text still."
- 2026-11-01, answer: "the nav text and the card text stay still."

# Archive (superseded; never build from this)
Nothing superseded yet.
````

## 5. BOTH skeleton: the Fieldnote hero and its 30 s film

Two weeks on, Gleb asks for the promo that section 3 parked. The site part is section 3 unchanged, so this skeleton
writes it as "(as in section 3)"; a real file carries that text in full, and the earlier web-only prompt points here.
What the skeleton shows in full is what TYPE both adds: two goals, both output tables with the primary deliverable, the
CUES table, the FILM SHOTS, the FILM block, a LAB line per component, film-only bans and all three budgets.

What to notice:
- The cue table is the single timeline: moves start at 10 s per u, holds stretch to their caption's reading time and
  round up to whole beats, and the film-only cues (hook, CTA, end) have no site clock.
- The film drops the lead line and the caption eyebrows: the site's viewport holds 10 words, a film shot holds 7 (A8).
- The release cue runs 2.5 s so the lid lands on beat 40, which puts its sound on the grid.
- The 1:1 version is recomposed from the desktop poses; a 9:16 would start from the phone tier.

````markdown
# Fieldnote One hero and 30 s film: director prompt v1

> TYPE: both  ·  SCOPE (web): section  ·  GENRE (video): ad-30
> MODULES (web): load-intro, scroll-scene, 3d-hero, text-reveal
> STATUS: draft  ·  MODE: GATED  ·  Updated 2026-11-15
> PROJECT: C:/Users/alikh/Desktop/Vibecoding/fieldnote-site  ·  THIS FILE: C:/Users/alikh/Desktop/Vibecoding/motion-design/prompts/directed/2026-11-15-fieldnote-one-hero-and-film.director.md  ·  GALLERY: not saved yet
> Gleb edits Part A. Part B is direction: the builder may tune it and reports every change in Part C.
> Builder: the motion-design skill. It never adds copy, facts, scenes or components that this file does not name.

## Revisions (newest first)
- v1 2026-11-15: written from Gleb's promo request and batch 1 (answered); the site part restates the scroll-hero prompt of 2026-11-01, which now points here.

# Part A. Decide

## A1. What Gleb asked for
> "ok now the promo for the earbuds, thirty seconds, for X and LinkedIn, the same scroll thing but as a video, end on the buy link" (voice, 2026-11-15)
Answers: B1 "wide first, then square. music, make it yourself."
In one line: the scroll hero as it ships, plus a 30 s film of it for X and LinkedIn ending on the store URL. Full ramble: Receipts.

## A2. Goal
Site: in three trackpad swipes a visitor watches the case open, the buds rise and three facts land, then reaches the specs, with Buy visible from first paint.
Film: in 30 s a scroller on X watches the case open, reads the three facts and gets the store URL on a 2 s end card.
First 3 s of motion are about: the closed case catching a glint (the film's hook and the site's intro share it).
Success test: site H01 to H13 as in section 3; film H14 to H20 match B9; the muted sheet tells the film goal in 2 sentences.

## A3. Output
Primary deliverable: site; the film follows on the cue table.
| Key | Value |
|---|---|
| Placement | (as in section 3) fieldnote-site, route /, the hero section; the specs follow |
| Trigger, stack, devices, prototype, speed caps | (as in section 3): load then scroll-scrub; Next.js 15, motion 14.6.0, three 0.186.x; desk1536@1.25 primary; qa/hero-proto/ |
| Tokens | src/lib/motion.ts, src/components/hero/stage.ts and src/components/hero/cues.ts, imported by both deliverables |
| Lab mode | yes: the film renders from the prototype under ?render=1 through cues.ts |

| Key | Value |
|---|---|
| Canvas | 1920 x 1080 (16:9) master; 1080 x 1080 (1:1) recomposed second |
| fps | 30 |
| Duration | 30.00 s = 900 frames (0 to 899) |
| Loop | no: ends on the end card |
| Clock | beats at BPM 120: 1 beat = 15 f, 1 bar = 60 f; 60 beats, 15 bars |
| Engine | the site's own stage under the render contract (?render=1), three 0.186.x, rendered with --gpu |
| Template / start | $LIB/templates/dual-mode; the motion-react cues.ts bridge |
| Exemplars | twoclipping-402193 (one element, a scripted cursor), daniel-haida-636937 (launch arc); structure only |
| Text safe area | 16:9 and 1:1: 150 px sides, 90 px top and bottom |
| Variants | 1:1 as LAYOUT['1x1'], recomposed from the desktop poses; no cutdowns |
| Deliverables | two MP4s (16:9 and 1:1), 30 fps, 900 f, H.264 High yuv420p, AAC 48 kHz, -14 LUFS / -1 dBTP; full list in B6 |

## A4. Copy
| ID | Text (verbatim) | Status | Source | Where |
|---|---|---|---|---|
| L1 | Fieldnote One | LOCKED spelling (Gleb, 2026-11-01) | the scroll-hero prompt | C1 H1, film S2 and S11 |
| L2 | Earbuds that get out of the way. | LOCKED (Gleb, 2026-11-01) | src/app/page.tsx | C1 lead (site only) |
| L3 | Buy | LOCKED (Gleb, 2026-11-01) | the scroll-hero prompt | C1 CTA, C2, film S2, S10 and S11 |
| L4 | 8 hours. 32 with the case. | LOCKED (Gleb, 2026-11-01) | F1 | caption 01, film S4 |
| L5 | Adaptive noise cancelling. | LOCKED (Gleb, 2026-11-01) | F2 | caption 02, film S6 |
| L6 | Three tip sizes in the box. | LOCKED (Gleb, 2026-11-01) | F3 | caption 03, film S8 |
| L7 | {STORE_URL from src/content/site.ts} | LOCKED (data-bound) | the repo | film S11 |
| D1 | 01 / 03 · 02 / 03 · 03 / 03 | DRAFT (caption eyebrows) | director | C1 captions (site only) |
Copy rules in force: (as in section 3); no U+2013/U+2014.

## A5. Facts and disclosure
| ID | Claim | Source | Status | Used in |
|---|---|---|---|---|
| F1 | 8 hours of listening, 32 hours with the case | Gleb, batch 1, 2026-11-01 | OK | L4 |
| F2 | adaptive noise cancelling | Gleb, batch 1, 2026-11-01 | OK | L5 |
| F3 | three ear-tip sizes ship in the box | Gleb, batch 1, 2026-11-01 | OK | L6 |
Data-bound counts: none. Disclosure: Named Fieldnote One · Never shown: price, ratings, other brands.

## A6. Assets
| Asset | Path | License / owner | Use | Status |
|---|---|---|---|---|
| Case and buds | primitives from B2 MODEL | Fieldnote | site stage and film | default, approved |
| Geist, Geist Mono | the repo's font files | OFL | all text | OK |
| Music and SFX | lab/score.mjs | original, synthesized, owned: paid placement covered | the film's bed and cues | OK |
Logos are never redrawn. Product UI is rebuilt from tokens; screenshots stay out. Unlicensed fonts swap to Geist.

## A7. Open questions
| Q | Question | Blocks | Default if unanswered |
|---|---|---|---|
| Q1 | A 9:16 version for Reels as well? | nothing now | 16:9 and 1:1 only |

## A8. Decisions the director made
| # | Decision | Why (quote, rule or evidence) | To change it, edit |
|---|---|---|---|
| 1 | site first; the film renders from the prototype through cues.ts | the site is live and the film has no deadline | B4 FILM ORDER |
| 2 | moves at 10 s per u; holds stretched to whole beats | the film needs reading time the scroll never forces | B4 CUES |
| 3 | the film drops L2 and D1 | the site's first viewport holds 10 words; a film shot holds 7 | B4 FILM SHOTS S2, S4 |
| 4 | the film's hook is the intro's glint, 2 s early | frame 0 finished and moving; the product in its first frame | B4 CUES hook |
| 5 | release runs 2.5 s, so the lid lands on beat 40 | its sound lands on the grid | B4 CUES release |
| 6 | 1:1 recomposed from the desktop poses at scale 0.8 | X and LinkedIn feeds; Gleb: "wide first, then square" | B6 LAYOUT['1x1'] |
PARKED: a 9:16 cut (Q1) would start from the phone tier poses.

# Part B. Direct

## B1. Concept
(as in section 3) CONCEPT: the case is the stage: one object opens, presents its buds, and closes again. CENTRAL RULE:
every move is the product's own mechanism. OBJECTS: the case, its lid, two buds. CARRIER: the buds; in the film, the
closed case also carries the eye into the CTA.

## B2. Look
Palette (one tokens file both deliverables import): ground #F0EDE8, ink #1C1B1A, muted #6F6B64, corner #DEDAD3 (the backdrop's corners, dithered), accent #D97757 (only on: the lid's top deck and the Buy button). No other hues.
Contrast (computed): ink #1C1B1A on ground #F0EDE8 14.73:1 · muted #6F6B64 on ground #F0EDE8 4.54:1 (eyebrows, on the ground only) · ink #1C1B1A on accent #D97757 5.51:1 (the Buy label) · ink #1C1B1A on corner #DEDAD3 12.35:1 (film captions over the backdrop).
Type, shape, MODEL, materials and lights: (as in section 3); film captions Geist 500 at 64 px on 16:9, 56 px on 1:1.

## B3. Motion tokens
| Token | Value | Used for |
|---|---|---|
| EASE.enter | cubic-bezier(0.22, 1, 0.36, 1) | the lead, the specs rows |
| EASE.expo | cubic-bezier(0.16, 1, 0.3, 1) | type reveals |
| EASE.move | cubic-bezier(0.76, 0, 0.24, 1) | camera, scrubbed moves, the film cursor's glide |
| EASE.exit | cubic-bezier(0.7, 0, 0.84, 0), 0.24 s | captions out |
| EASE.seat | cubic-bezier(0.65, 0, 0.35, 1) | the buds descending on release |
| EASE.shut | cubic-bezier(0.32, 0, 0.67, 0) | the lid shutting on release |
| SPRING.premium | visualDuration 0.5, bounce 0.1 | the CTA's scale-in |
| FOLLOW | critically damped, zeta 1, 3.5 Hz | the site scene reads scroll through it |
| PARALLAX | critically damped, zeta 1, 1.2 Hz | the site's pointer offset |
| PUSH | camera distance 2 percent closer across each hold | holds, site and film |
| FLOAT | 0.05 units on a 4 s sine | site ambient; the film runs it on t |
| ENDPUSH | camera distance 1.5 percent closer across the end card | film S11 |
| CURSOR | scripted, 65 px per frame at most, aims where Buy will be, on EASE.move | film S10 |
| TAP | press dip to 0.85 for 4 f, ring 48 px fading over 12 f | film S10 |
Rules: (as in section 3). In the film every spring is closed-form on the beat grid.
CAMERA: (as in section 3) fov 30; elevation 12 to 19 degrees; never parked; in the film the camera keeps PUSH through
every hold and never freezes longer than 0.5 s.

## B4. Timeline
Film and site share src/components/hero/cues.ts; the film's frames derive from its beats at 120 BPM (frame = beat × 15).

| cue | site clock | film clock (30 s, 120 BPM) | note |
|---|---|---|---|
| hook | (none) | 0.0 to 2.0 s (beats 0 to 3) | film only: the closed case mid-glint at frame 0 |
| intro | 0 to 1.6 s from first paint | 2.0 to 4.0 s (beats 4 to 7) | copy readable at 2.65 s; 0.4 s of settled PUSH |
| open | u 0.04 to 0.18 | 4.0 to 5.5 s (beats 8 to 10) | 10 s per u, snapped to beats |
| holdA | u 0.18 to 0.36 | 5.5 to 8.5 s (beats 11 to 16) | L4 (6 words) needs 2.3 s, gets 3.0 |
| orbit | u 0.36 to 0.44 | 8.5 to 9.5 s (beats 17 to 18) | |
| holdB | u 0.44 to 0.62 | 9.5 to 12.5 s (beats 19 to 24) | L5 (3 words) needs 1.4 s, gets 3.0 |
| turn | u 0.62 to 0.70 | 12.5 to 13.5 s (beats 25 to 26) | |
| holdC | u 0.70 to 1.00 | 13.5 to 18.0 s (beats 27 to 35) | L6 (6 words) needs 2.3 s, gets 4.5; the longest hold |
| release | r 0 to 1 | 18.0 to 20.5 s (beats 36 to 40) | the lid lands at r 0.80 = 20.0 s, beat 40 |
| cta | (none) | 20.5 to 25.0 s (beats 41 to 49) | film only: the cursor taps Buy |
| end | (none) | 25.0 to 30.0 s (beats 50 to 59) | film only: the wordmark, Buy and the URL held |

FILM SHOTS:
| # | Beats | Seconds | Frames | Hero move (tokens) | On screen (IDs) | Hands off by | Sound |
|---|---|---|---|---|---|---|---|
| S1 HOOK | 0 to 3 | 0.00 to 2.00 | 0 to 59 | cue hook: frame 0 is the closed case on its poster pose with a glint already crossing the lid; PUSH | none | the intro starts on beat 4 | tick on beat 1 (f 15) |
| S2 INTRO | 4 to 7 | 2.00 to 4.00 | 60 to 119 | cue intro: H1 words rise on EASE.expo; the CTA scales in on SPRING.premium (0.5 s); then PUSH | L1, L3 | cue open on beat 8 | pop on beat 6 (f 90) |
| S3 OPEN | 8 to 10 | 4.00 to 5.50 | 120 to 164 | cue open: the lid opens and the buds rise on EASE.move; the copy leaves | none | cue holdA on beat 11 | whoosh on beat 9 (f 135) |
| S4 HOLD A | 11 to 16 | 5.50 to 8.50 | 165 to 254 | cue holdA: PUSH; caption 01 rises on EASE.expo | L4 | cue orbit on beat 17 | blip on beat 11 (f 165) |
| S5 ORBIT | 17 to 18 | 8.50 to 9.50 | 255 to 284 | cue orbit: the camera orbits to the side on EASE.move | none | cue holdB on beat 19 | none |
| S6 HOLD B | 19 to 24 | 9.50 to 12.50 | 285 to 374 | cue holdB: PUSH; a glint crosses the chrome caps; caption 02 on EASE.expo | L5 | cue turn on beat 25 | blip on beat 19 (f 285) |
| S7 TURN | 25 to 26 | 12.50 to 13.50 | 375 to 404 | cue turn: the buds turn on EASE.move | none | cue holdC on beat 27 | none |
| S8 HOLD C | 27 to 35 | 13.50 to 18.00 | 405 to 539 | cue holdC: PUSH; caption 03 on EASE.expo | L6 | cue release on beat 36 | blip on beat 27 (f 405) |
| S9 RELEASE | 36 to 40 | 18.00 to 20.50 | 540 to 614 | cue release: the buds reseat on EASE.seat; the lid shuts on EASE.shut and lands on beat 40 (f 600) | none | the closed case recenters for the CTA | thock on beat 40 (f 600) |
| S10 CTA | 41 to 49 | 20.50 to 25.00 | 615 to 749 | film only: the closed case at rest on PUSH; the cursor enters on beat 42 (f 630), glides on CURSOR and taps Buy on beat 46 (f 690) with TAP | L3 | Buy grows into the end card's button on EASE.enter from beat 48 | thock on beat 46 (f 690) |
| S11 END CARD | 50 to 59 | 25.00 to 30.00 | 750 to 899 | film only: the wordmark rises on EASE.expo from beat 50 (f 750); a still from beat 52 (f 780) with ENDPUSH | L1, L3, L7 | end | chord on beat 50 (f 750) |

Hold check (0.3 s/word + 0.5 s): L1 needs 1.1 s, gets 2.0 in S2 and 5.0 in S11 · L3 0.8, gets 2.0 and 9.5 · L4 2.3,
gets 3.0 · L5 1.4, gets 3.0 · L6 2.3, gets 4.5 · L7 1.4, gets 5.0. Words per shot: S2 3 · S4 6 · S6 3 · S8 6 · S10 1 ·
S11 6. Final hold: S11, 5.0 s, still for 4.0 s.

```
FILM
OUTPUT.   16:9 1920x1080 master; 1:1 1080x1080 recomposed from the desktop poses second; fps 30
TIME.     30 s at 120 BPM = 60 beats = 15 bars; cuts on beats, layout changes on bars
ARC.      hook 0 to 2 s (film only); thesis 2 to 5.5 s (intro, open); the scroll scene as the mechanism 5.5 to 18 s, its
          three holds carrying F1 to F3 as the proof; release 18 to 20.5 s; CTA 20.5 to 25 s; wordmark and URL 25 to 30 s
CURSOR.   scripted; it causes the only state change in S10; 65 px per frame at most; it aims where Buy will be; press dip
          15 percent
CAPTIONS. L4 to L6 burned in, one at a time, inside the safe area; no speech
SOUND.    synthesized cues and a light bed (Gleb: "music, make it yourself"); -14 LUFS, -1 dBTP; works muted first
EXPORT.   MP4 H.264 High yuv420p faststart; no GIF
ORDER.    site first; the first gate is the site's stills, then the film's beat map with H14 to H20
```

## C1. ScrollHero (owner: src/components/hero/*)
TRIGGER.  (as in section 3) load, then scroll-scrub through FOLLOW.
FRAME.    (as in section 3) calc(100lvh + P) with a sticky 100lvh stage.
SCROLL MAP. (as in section 3) the same P, split, px table and landings.
STATES.   (as in section 3) the intro, M1 to M3, holds A to C on PUSH, the release on EASE.seat and EASE.shut, the
  triggered captions.
INPUT.    (as in section 3) fine pointers only, on PARALLAX; native scroll.
MOBILE.   (as in section 3) tier C under 768 px.
REDUCED.  (as in section 3) no pin, the poster and three plates.
FALLBACK. (as in section 3) the reduced layout in place.
A11Y.     (as in section 3) the canvas aria-hidden; all copy in DOM text.
PERF.     (as in section 3) frameloop demand, the 5 s ambient window, the step-down ladder.
NEVER.    (as in section 3) Buy never moves; no turntable spin; captions never scrubbed.
LAB.      renderAt(t) reads cues.ts: inside a cue, t maps linearly onto its site clock (intro seconds, u or r);
  film-only cues set their own state (hook: the rest pose with the glint; cta and end: the closed case, the cursor,
  the end card); ?render=1 with ?t= ?u= ?r= ?tier=phone ?reduced=1 ?nostep=1.
QA.       H01 to H13 for the site; H14 to H20 for the film (B9).

## C2. TopBar Buy (owner: src/components/TopBar.tsx)
TRIGGER.  none: static from first paint.
FRAME.    (as in section 3) the sticky bar's right end.
STATES.   rest only; the stage's PUSH and FOLLOW never reach it.
REDUCED.  the same as rest.
LAB.      none: the film draws its own Buy from tokens in S2, S10 and S11.
QA.       H02 and H10.

## C3. Specs entrance (owner: src/components/Specs.tsx)
TRIGGER.  in-view at 20 percent, once.
FRAME.    (as in section 3) the section after the hero.
STATES.   (as in section 3) the heading, then the rows on EASE.enter, 60 ms apart.
REDUCED.  static.
LAB.      none: the film ends before the specs.
QA.       H11.

## B5. Sound
Film: synthesized (Gleb: "music, make it yourself"), window.MOTION_SCORE through lab/score.mjs; a bed at 120 BPM with
a pad from f 0, kick from beat 4 to beat 40, out over the CTA, and a resolving chord on beat 50; cues as in FILM SHOTS;
-14 LUFS, -1 dBTP after AAC; works muted first (every change visibly caused, all copy on screen). Site: none.

## B6. Versions, devices and fallbacks
Site: (as in section 3) devices, tiers A, C and S, the poster as frame 0, reduced twins, the always-web floor.
Film: LAYOUT['16x9'] from the desktop poses, the copy in the left third; LAYOUT['1x1'] recomposed: the case centered at
scale 0.8, captions under it at 56 px, everything inside 150 px sides and 90 px top and bottom; no cutdowns.
| File | Spec |
|---|---|
| out/fieldnote-film/fieldnote-30-16x9.mp4 | 1920x1080, 30 fps, 900 f, H.264 High, yuv420p, CRF 18, faststart, AAC 48 kHz, -14 LUFS / -1 dBTP |
| out/fieldnote-film/fieldnote-30-1x1.mp4 | 1080x1080, the same spec |
| score.wav, cue-sheet.json, poster-16x9.jpg, poster-1x1.jpg, sheet.jpg | each poster = f 840 of its aspect (`stills.mjs --t 28` with the query or size that selects each LAYOUT; motion-design ads.md section 11); the cue sheet from the cues file; sheet = 15 frames, one per bar |

## B7. Budget
Performance (web): $LIB/prompts/always-web.md budgets, overrides: none (as in section 3).
Render (video): 900 f per aspect × --blur 2 = 1,800 captures ÷ (3 to 9 frames per s) = 3 to 10 min per aspect before
the WebGL slowdown, which the 960x540 pass measures; --gpu makes every film render a heavy job, one aspect at a time.
Machine:
```
BUDGET (16 GB RAM shared with Iris Xe, small SSD)
Deliverables now: the site as in section 3; then the 30 s 16:9 MP4; then the 1:1 recompose
Render: streamed MP4 only; previews = 7 named film stills + one sheet + one 960x540 pass; no PNG frame folders
Engine/site: site effect: prototype standalone, dev server only for integration, QA on a production build; the film renders from the prototype
Heavy steps: WebGL stills, audits and renders (--gpu), perf.mjs, next build, the dev server; one at a time under the lab lock; never --force
Check: node "$LIB/lab/status.mjs" --class heavy before each heavy step (exit 0 green, 1 amber, 2 red)
Stop and ask if: before a heavy step disk < 12 GB, RAM < 2 GB free, commit headroom < 5 GB or pagefile > 14 GB;
                 at any time disk < 8 GB or RAM < 1 GB; a step would keep > 2 GB of frames
Cleanup: superseded stills, sheets and previews; .next-build after live QA; keep the MP4s, posters, sheets, perf.json, source
```

## B8. Banned
Everything in $LIB/prompts/ban-list.md, plus:
- (hard) copy beyond A4; any number beyond F1 to F3
- (hard) shake and white flashes never reach the site, whatever a later revision allows in the film
- (default) (as in section 3) turntable spins, glow, bloom, particles, lens flares, a dark-space ground, floating 3D text
- (default) scroll-snap, Lenis, preventDefault on wheel or touch; captions that change before their hold

## B9. QA
Gate (MODE GATED): the site's gate as in section 3 first; then the film's beat map (FILM SHOTS with computed frames)
and H14 to H19 on one labeled sheet, before the full render.
| ID | When (f, t, u, vh or state) | Device or aspect | The viewer should see |
|---|---|---|---|
| H01 to H13 | (as in section 3) | desk1536, desk1920, phone390 | (as in section 3) |
| H14 | f 0 | 16:9 | the closed case mid-glint; a finished frame |
| H15 | f 80 | 16:9 | H1 and Buy readable (2.65 s) |
| H16 | f 210 | 16:9 | the buds above the case, L4 settled |
| H17 | f 330 | 16:9 | the side view, L5 |
| H18 | f 480 | 16:9 | the tips visible, L6 |
| H19 | f 690 | 16:9 | the cursor's tap on Buy |
| H20 | f 840 | 16:9, 1:1 | the wordmark, Buy and the URL inside the safe area |
Checks: site as in section 3; film: audit.mjs --gpu; sheet.mjs --count 15; safe-area extent per aspect (`stills.mjs --query "...&safe=1"`, ads.md section 5); loudness
after AAC; the 2-sentence muted summary.
Acceptance: site as in section 3; film: 900 frames per aspect, every hold met, copy inside the safe area, -14 LUFS ±1.

## B10. Start
Use the motion-design skill with this file. Build the site exactly as in section 3: the prototype with its lab mode in
qa/hero-proto/, the gate, integration and the acceptance tests. Then add cues.ts from the CUES table, render the
prototype under ?render=1 through it (16:9 first, then 1:1, one at a time), review 2 to 4 rounds, and save one gallery
entry with this file as prompt.md (--kind both, pushed once the PII scan reports no hits).

# Part C. Build log
Empty until motion-design builds from this file (director-prompt.md section 8).

# Receipts
- 2026-11-15, voice, the ramble: "ok now the promo for the earbuds, thirty seconds, for X and LinkedIn, the same scroll thing but as a video, end on the buy link"
- 2026-11-15, read-back and batch 1 as spoken: "A 30-second film of the Fieldnote hero for X and LinkedIn: the case opens, the three facts land, and it ends on the Buy link held still. Two quick ones. One: wide only, or wide and then square? Two: music I make, or a track you send? Or I'll do wide then square with music I make."
- 2026-11-15, batch 1 answer: "wide first, then square. music, make it yourself."

# Archive (superseded; never build from this)
Nothing superseded yet.
````
