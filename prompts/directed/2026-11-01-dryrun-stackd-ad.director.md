# Stackd 30 s ad, roommate sync: director prompt v1

> TYPE: video  ·  GENRE (video): ad-30
> STATUS: building  ·  MODE: GATED  ·  Updated 2026-11-01
> PROJECT: standalone  ·  THIS FILE: C:/Users/alikh/Desktop/Vibecoding/motion-design/prompts/directed/2026-11-01-dryrun-stackd-ad.director.md  ·  GALLERY: not saved yet
> Gleb edits Part A. Part B is direction: the builder may tune it and reports every change in Part C.
> Builder: the motion-design skill. It never adds copy, facts, scenes or components that this file does not name.

## Revisions (newest first)
- v1 2026-11-01: written from a voice ramble (a dry run of the motion-director skill). Gleb was away, so no batch reached him: the read-back and batches 1 and 2 are in Receipts as prepared, and every answer runs on its A7 default. MODE GATED: the gate is his first look.

# Part A. Decide

## A1. What Gleb asked for
> "I want like a thirty second ad for Stackd, it's our grocery list app, the thing is when you're at the store and your roommate adds stuff it shows up instantly ... it should show the list syncing like the items flying from one phone to the other" (voice, 2026-11-01)
Answers: none (Gleb away; batches 1 and 2 prepared, unsent).
In one line: a 30 s Reels and TikTok ad whose hero is one grocery item flying from the roommate's phone at home onto yours in the store. Full ramble: Receipts.

## A2. Goal
A Reels or TikTok viewer who shares groceries sees a roommate's item land on their phone by 10.5 s and taps "Download free" within 30 s.
First 3 s of motion are about: your phone in the store, checking off the last item on a Stackd list.
Success test: the Stackd list is on screen at f 0; H04 (f 315) shows the row landed on phone B; the muted 15-frame sheet tells A2 in 2 sentences.

## A3. Output
| Key | Value |
|---|---|
| Canvas | 1080x1920 (9:16), master aspect fixed before frame 1 |
| fps | 30 |
| Duration | 30.00 s = 900 frames (0 to 899); no loop, it ends on the end card |
| Clock | beats at BPM 120: 1 beat = 15 f, 1 bar = 60 f; 60 beats, 15 bars |
| Engine | one self-contained HTML file, plain DOM/SVG with window.renderAt(t); no animation library |
| Template / start | $LIB/templates/ad-scenes (SCENES, CUTS, LAYOUT, MOTION_SCORE per cut); exemplars twoclipping-747965, howdevelop-733090, notdwd-766641 for structure only |
| Text safe area | 9:16: x 90 to 950, y 250 to 1280 (verify against the platform's current spec); pictures may run outside |
| Variants and deliverables | the 30 s master plus 15 s (450 f) and 6 s (180 f) cuts as scene lists, 9:16 only (Q4); three MP4s, 1080x1920, 30 fps, H.264 High yuv420p, AAC 48 kHz, -14 LUFS, -1 dBTP; full list in B6 |

## A4. Copy
| ID | Text (verbatim) | Status | Source | Where |
|---|---|---|---|---|
| D1 | At the store. | DRAFT | director | S1 |
| D2 | Your roommate just remembered. | DRAFT | director | S2 |
| D3 | They add it. | DRAFT | director | S3 |
| D4 | It's on your list. | DRAFT; shows F1, states no time | director | S4 |
| D5 | Grab it. Check it off. | DRAFT | director | S5 |
| D6 | One list. Nothing forgotten. | DRAFT | director | S6 |
| D7 | Download free | DRAFT, TO CONFIRM (Q2): Gleb said it with "or something" | ramble | S7, S8 pill |
| D8 | Stackd | DRAFT spelling as transcribed, TO CONFIRM (Q1) | ramble | S8 wordmark |
| D9 | Groceries · Bread · Eggs · Coffee · Lemons · Oat milk | DRAFT (generic list header and five demo rows) | director | list UI (B2) |
| D10 | {DONE}/{TOTAL} · All done | DRAFT (in-app strings; counts read from D9's rows) | director | list header |
Copy rules in force: standalone (no CLAUDE.md); no U+2013/U+2014; sentence case, statements keep their periods, D7 and D8 carry none.

## A5. Facts and disclosure
| ID | Claim | Source | Status | Used in |
|---|---|---|---|---|
| F1 | An item one roommate adds shows up on the other's phone ("it shows up instantly") | Gleb, ramble, 2026-11-01 | OK as a demonstration; "instantly" on screen TO CONFIRM (Q5, default: no time stated) | S4, D4 |
| F2 | Checking an item off updates it for everyone | none | TO CONFIRM (Q6, default: the check shows on phone B only) | S5 |
| F3 | Stackd is free to download | Gleb, "download free", 2026-11-01 | OK for D7 only; platforms TO CONFIRM (Q7, default: no store line) | S7, S8 |
| X1 | "40,000 users" | retracted by Gleb, 2026-11-01 | EXCLUDED | never |
Data-bound counts: the counter reads {DONE}/{TOTAL} from D9's rows. Disclosure: Named Stackd · Never shown: user counts, ratings, store badges, sync times.

## A6. Assets
| Asset | Path | License / owner | Use | Status |
|---|---|---|---|---|
| Stackd logo (SVG), brand green | none yet; green spoken as "like 2F9E6B I think" | Stackd | S8 wordmark, never redrawn; B2 accent | PLACEHOLDER: D8 in Geist 800, ink, blocks publishing; green TO CONFIRM (Q3) on H03 |
| List screen UI | none yet | Stackd | rebuilt as DOM from B2 | default list UI (B2), approved from H03 (Q8) |
| Geist; music and SFX | Google Fonts as ad-scenes loads it; lab/score.mjs | OFL; original synthesized score, owned | all text; bed and cues | OK |
Logos are never redrawn. Product UI is rebuilt from tokens; screenshots stay out. Unlicensed fonts swap to Geist.

## A7. Open questions
| Q | Question | Blocks | Default if unanswered |
|---|---|---|---|
| Q1 | Spelling: Stackd, S-T-A-C-K-D? | publishing | Stackd as transcribed |
| Q2 | Last line: "Download free" or "Get Stackd free"? | S7, S8 copy | "Download free" |
| Q3 | Logo SVG, and is the green exactly 2F9E6B? | publishing; the accent | D8 in Geist 800 as PLACEHOLDER; accent #2F9E6B, checked on H03 |
| Q4 | Vertical plus 15 and 6 s cuts, or a 16:9 YouTube version too? | B6 deliverables | 9:16 master and both cuts; no 16:9 (Shorts takes the 9:16 master) |
| Q5 | May the ad say "instantly" (F1)? | D4 wording | no time word; the landing shows it |
| Q6 | Does a check-off update for everyone (F2)? | one detail of S5 | the check shows on B only; a yes adds A's checked row to S5 |
| Q7 | Where does "Download free" point, and is it free on iOS and Android? | the end-card store line | no URL and no store line on the end card |
| Q8 | Screenshots or tokens of the real list screen? | the final look of S1 to S6 | the default list UI in B2, approved from H03 |

## A8. Decisions the director made
| # | Decision | Why (quote, rule or evidence) | To change it, edit |
|---|---|---|---|
| 1 | TYPE video, GENRE ad-30, performance; 30 fps at 120 BPM | "thirty second ad", "end with 'download free'", no site named; 30 fps halves the render of 60, with 15 f per beat and 15 whole bars | header, A3 |
| 2 | paper ground #F3F1EC (the ad-scenes card color), Geist type | "Apple-ish but warmer" maps to the paper ground; the brand font is unknown | B2 |
| 3 | objects spring at zeta 0.62, 2.6 Hz; text at zeta 1.0 | "fun but not cringe" (interview.md 5.1) | B3 obj, text |
| 4 | synthesized bed and cues, no VO | "no voiceover, just music, maybe make the music yourself"; ads of 30 s default to synthesized | B5 |
| 5 | two phones: yours in the store (B), the roommate's at home (A); the carried "Oat milk" row is the hero | "when you're at the store and your roommate adds stuff it shows up instantly"; "flying from one phone to the other" | B1, B4 S4 |
| 6 | the Stackd list on screen from f 0; proof by demonstration (your list goes from 4/4 to 5/5), no stats | performance ads show the product by f 90; X1 retracted, no sourced number | B4 S1, S6 |
| 7 | MODE GATED with no question asked; blurred finals only on a green heavy check | Gleb away, and every prompt plans a gate, so the gate is where he meets the defaults; status.mjs 2026-11-01: heavy RED (RAM 1.4 GB free, commit headroom 1.9 GB) | header, B9, B7 |
PARKED: "maybe YouTube": Shorts takes the 9:16 master; a 16:9 LAYOUT waits on Q4.

# Part B. Direct

## B1. Concept
CONCEPT: one grocery item travels from the phone where it is added at home onto the phone in the store. CENTRAL RULE:
every move is the list's own mechanism (checking, typing, adding, syncing); nothing moves for decoration.
OBJECTS: phone A (the roommate's, at home), phone B (yours, in the store), the list, the "Oat milk" row. CARRIER: the
"Oat milk" row (S3 to S5), then its checkbox circle, which grows into the CTA pill (S6 to S8).

## B2. Look
Palette (Gleb's green as the accent; the rest from the ad-scenes TOKENS): ground #F3F1EC, ink #161615, panel #FFFFFF (phone screens), muted #6F6B64 (counter, bezels, dividers), accent #2F9E6B (only on: checkboxes, the carried row's tick, the CTA pill). No other hues. No gradients.
Contrast (computed): ink #161615 on ground #F3F1EC 16.04:1 · ink #161615 on panel #FFFFFF 18.11:1 · muted #6F6B64 on panel #FFFFFF 5.30:1 (the counter) · ink #161615 on accent #2F9E6B 5.37:1 (the CTA label and checks).
Every label on the green is ink: green text on paper would measure 2.99:1, and white over the green 3.37:1.
Type: Geist only. Headline 800, 96 px, tracking -0.03 em, line height 1.0, 2 lines at most, left-aligned at x 90,
block top at y 250. List header 600, 52 px. Rows 500, 44 px. Counter 600, 44 px, tabular figures. CTA label 700, 50
px. Wordmark 800, 132 px. Minimum reading size: 64 px outside the phone, 40 px inside it at scale 1.0.
Shape and texture: phone radius 72 px; shadow none; grain 1.5 percent, seeded per frame, dropped on ?gif=1 (no GIF
ships); no vignette.
Phones: generic rounded rects 600 x 1240 px at scale 1.0 with a 14 px bezel in muted, no notch, no brand marks; the
hero phone centered at x 540, top at y 470. At scale 0.62 two phones sit side by side, centers at x 290 (A) and 790 (B).
List UI (default until Q8): header 110 px with D9's header at left and the counter at right; rows 84 px; side padding
32 px; a 40 px round checkbox with a 2 px ink stroke, filled with the accent and an ink check when done; 1 px dividers
in muted at 30 percent; done rows struck through (3 px ink at 55 percent). Five rows end at y 1014 (screen top 484 +
header 110 + 5 x 84), inside the safe area.
CTA pill: 600 x 132 px, radius 66 px, in S7; 440 x 104 px, radius 52 px, on the end card under the wordmark.
End card: wordmark left-aligned at x 90, baseline at y 760; the pill at x 90, y 820 to 924.

## B3. Motion tokens
| Token | Value | Used for |
|---|---|---|
| enter | cubic-bezier(0.22, 1, 0.36, 1), 18 f | arrivals; the pill growing |
| exit | cubic-bezier(0.7, 0, 0.84, 0), 8 f (44 percent of enter) | departures |
| move | cubic-bezier(0.76, 0, 0.24, 1) | pull backs, recenters, the row's x in flight |
| fall | cubic-bezier(0.32, 0, 0.67, 0) | the row's y as it drops into B's list |
| reveal | rises 40 px through a mask line on enter's curve over 15 f | headlines, the wordmark |
| obj | spring zeta 0.62, 2.6 Hz (8.4 percent overshoot, settles in 0.41 s) | rows, checkboxes, the pill; position and scale only |
| text | spring zeta 1.0, 2.5 Hz (settles in 0.37 s) | text position; it never overshoots |
| cam | spring zeta 1.0, 1.0 Hz (settles in 0.93 s) | the camera following the row in S4 |
| push | scale 1.00 to 1.03 across each shot, ease-in-out-sine | holds never freeze |
| endpush | scale 1.000 to 1.015 across the end card's still | S8 |
| punch | scale 1.00 to 1.04 to 1.00 over 12 f on obj; once | S4's landing on B |
| squash | 1.06 x 0.94 for 4 f on a landing, volume kept | landings |
| flight | 1 beat (15 f), arcing 70 px above the straight path | the carried row |
| check | box fills over 4 f, the check draws over 9 f, the strike over 12 f | every check-off |
| stagger | rows 2 f apart, in shifts and in the S6 collapse | siblings |
| swap | content swaps over 4 f with 10 px of blur; counts swap whole | screen and counter changes |
| anticipate | beat-locked events start 2 f before their beat and land on it | every beat event |
| typeon | characters = floor(progress × length), seeded keystroke jitter of ±2 f; the caret blinks only while idle | S3 typing |
| tap | ring 64 px, scale 0.6 to 1.0, opacity 0.35 to 0 over 12 f; press dip to 0.96 for 4 f | taps |
Rules: one hero per shot; secondaries start 4 f after the hero at 60 percent of its travel; copy lands one beat after
its hero event; opacity and color never spring; text never overshoots; the camera settles slower than its subject (cam
0.93 s against obj 0.41 s). Camera: a locked frame, push in every shot, one punch.

## B4. Timeline
Clock: beats at 120 BPM (frame = round(beat × 60 / 120 × 30) = beat × 15). Frames are derived; edit beats.

| # | Beats | Seconds | Frames | Hero move (tokens) | On screen (IDs) | Hands off by | Sound |
|---|---|---|---|---|---|---|---|
| S1 HOOK | 0 to 3 | 0.00 to 2.00 | 0 to 59 | Hook type: mid-action. Frame 0 finished: phone B at scale 1.0 on the Stackd list at 3/4, D1 already set; tap on the fourth row's checkbox on beat 1 (f 15), check on obj, the counter swaps to 4/4; push | D1 | no cut: the pull back starts on beat 4 | thock on beat 1 (f 15); pad from f 0 |
| S2 PROBLEM | 4 to 11 | 2.00 to 6.00 | 60 to 179 | Pull back 1.00 to 0.62 on move from beat 4 (f 60) to beat 6 (f 90): phone A enters at left on the same list (rows are texture at this scale); A's keyboard rises on enter on beat 8 (f 120); push | D2 on reveal, beat 6 (f 90) | A grows to 1.0 and recenters on move from beat 10 (f 150) while B leaves right on exit; cut on beat 12 | kick from beat 4 (f 60); swish peaking on beat 12 (f 180) |
| S3 ADD | 12 to 19 | 6.00 to 10.00 | 180 to 299 | Phone A at scale 1.0; typeon "Oat milk" from beat 13 (f 195), done 8 frames before Enter; Enter on beat 16 (f 240): the row springs in on obj at the top of the list, the rows below shift down 84 px with stagger, A's counter swaps to 4/5; push | D3 on reveal, beat 17 (f 255) | the row lifts on anticipate, 2 frames ahead of beat 20 | tick per key; click and pop on beat 16 (f 240) |
| S4 SYNC | 20 to 27 | 10.00 to 14.00 | 300 to 419 | The hero: the "Oat milk" row lifts off A 2 frames ahead of beat 20 and travels one flight (x on move, y on fall) while the camera follows it right on cam, A leaving left and B arriving at 1.0; it lands in B's list on beat 21 (f 315) with squash, B's counter swaps to 4/5, punch on B from f 315 | D4 on reveal, beat 22 (f 330) | B stays as S5's hero (no cut) | whoosh peaking on beat 21 (f 315); pop on beat 21 (f 315) |
| S5 CHECK | 28 to 35 | 14.00 to 18.00 | 420 to 539 | tap on B's "Oat milk" checkbox on beat 30 (f 450), check on obj, the counter swaps to 5/5; push | D5 on reveal, beat 31 (f 465) | the strike line runs on across the whole list (match) | thock on beat 30 (f 450) |
| S6 PROOF | 36 to 47 | 18.00 to 24.00 | 540 to 719 | B's five struck rows collapse upward with stagger from beat 36 (f 540) into one row reading D10's "All done" and 5/5 by beat 38 (f 570); the "Oat milk" checkbox stays in place as the carrier; beats 46 to 47 calm: no new events, push only | D6 on reveal, beat 41 (f 615) | the carrier checkbox grows into the CTA pill on enter from beat 48 | kick out from beat 44 (f 660); riser over beats 46 to 47 (f 690 to 719) |
| S7 CTA | 48 to 51 | 24.00 to 26.00 | 720 to 779 | the carrier finishes growing into the CTA pill (B2) on enter; D7 on reveal, beat 49 (f 735); tap on beat 50 (f 750) with tap's press dip | D7 | the pill shrinks to its end-card size and docks on move from beat 51 (f 765) | thock on beat 50 (f 750) |
| S8 END CARD | 52 to 59 | 26.00 to 30.00 | 780 to 899 | the wordmark rises on reveal from beat 52 (f 780); a still from beat 54 (f 810) to the end with endpush | D8, D7 | end | chord on beat 52 (f 780); the bed resolves on beat 52 and rings out by beat 59 (f 885) |

Hold check (0.3 s/word + 0.5 s): D1 needs 1.4 s, gets 2.0 (f 0 to 59) · D2 1.7, gets 3.0 (f 90 to 179) · D3 1.4, gets
1.5 (f 255 to 299) · D4 1.7, gets 3.0 (f 330 to 419) · D5 2.0, gets 2.5 (f 465 to 539) · D6 1.7, gets 3.5 (f 615 to
719) · D7 1.1, gets 5.5 (f 735 to 899) · D8 0.8, gets 4.0 (f 780 to 899).
Words per shot: S1 3 · S2 4 · S3 3 · S4 4 · S5 5 · S6 4 · S7 2 · S8 3. On screen in all: 26, plus D9's rows and D10.

## B5. Sound
- Mode: synthesized (Gleb: "maybe make the music yourself"), declared as window.MOTION_SCORE and rendered by
  lab/score.mjs; cue times come from the same beats as the picture; offsetFrames 0 (motion anticipates by 2 f).
- Bed: 120 BPM; a pad from f 0 with one chord per bar at -24 dB; kick on every beat from beat 4 to beat 43; shaker on
  offbeats, beats 12 to 43; a resolving chord on beat 52.
- Cues: as in B4. Mix: hits 3 to 6 dB over the bed; -14 LUFS integrated, -1 dBTP or lower after AAC.
- Works muted: you check off the last item in the store, and the oat milk your roommate adds at home lands on your
  list. You grab it, check it off, and tap Download free.
- VO: none (Gleb: "no voiceover"). Captions: none (no speech).
- License: an original synthesized score, owned, so paid placement on Reels and TikTok is covered. A licensed track can
  replace the bed later from the MOTION_SCORE cue table; its license must cover paid social ads.

## B6. Versions, devices and fallbacks
LAYOUT['9x16'] only until Q4; text safe area x 90 to 950, y 250 to 1280. The cuts reuse SCENES through
CUTS = { 30, 15, 6 }; each keeps HOOK, CTA and END CARD and derives its frames again from its own beats.

15 s cut: 450 f; beats 0 to 29 = 7.5 bars, the half bar in the end card.
| Scene | Beats | Frames | Content |
|---|---|---|---|
| HOOK | 0 to 3 | 0 to 59 | S1 as in the 30 s |
| ADD+SYNC | 4 to 15 | 60 to 239 | phone A at 1.0; typeon from beat 4; Enter on beat 6 (f 90); D3 on beat 7 (f 105); the row lifts 2 frames ahead of beat 8 and lands in B on beat 9 (f 135); D4 on beat 10 (f 150) |
| CHECK | 16 to 19 | 240 to 299 | tap on beat 17 (f 255), the counter swaps to 5/5; D5 dropped |
| CTA | 20 to 23 | 300 to 359 | the pill on enter from beat 20; D7 on beat 21 (f 315); tap on beat 22 (f 330) |
| END CARD | 24 to 29 | 360 to 449 | the wordmark on reveal from beat 24 (f 360); a still from beat 26 (f 390) with endpush |
Copy in the 15 s: D1, D3, D4, D7, D8 = 13 words; ADD+SYNC carries 7.

6 s cut: 180 f; beats 0 to 11 = 3 bars.
| Scene | Beats | Frames | Content |
|---|---|---|---|
| SYNC as hook | 0 to 5 | 0 to 89 | frame 0: the row mid-arc between A and B; it lands in B on beat 1 (f 15) with squash and punch; D4 on beat 2 (f 30) |
| CTA+END | 6 to 11 | 90 to 179 | the wordmark and the pill under it on enter from beat 6 (f 90); a still from beat 7 (f 105) with endpush |
Copy in the 6 s: D4, D8, D7 = 7 words.

| File | Spec |
|---|---|
| out/stackd-ad/stackd-30-9x16.mp4 | 1080x1920, 30 fps, 900 f, H.264 High, yuv420p, faststart, AAC 48 kHz, -14 LUFS, -1 dBTP |
| out/stackd-ad/stackd-15-9x16.mp4 | the same spec, 450 f |
| out/stackd-ad/stackd-06-9x16.mp4 | the same spec, 180 f |
| score.wav | one per cut, from lab/score.mjs |
| poster.png, sheet.jpg | poster = f 840 of the 30 s; sheet = 15 frames, one per bar (sheet.mjs --count 15) |
| stackd-ad.html | source: TOKENS, SCENES, CUTS, LAYOUT['9x16'] |
Not delivered: 16:9, 1:1 and GIF (Q4 default).

## B7. Budget
Render (video): 900 + 450 + 180 = 1,530 frames; finals at --blur 4 = 6,120 captures ÷ (3 to 9 frames per s) = 11 to 34
min, one cut at a time. Review passes run without blur and are light jobs (2D, 30 s or less).
Machine at writing (status.mjs, 2026-11-01): disk 15.3 GB free, RAM 1.4 GB free, commit headroom 1.9 GB, pagefile 15.3
GB allocated; light AMBER, heavy RED. The gate's stills and sheet are light and run now; the blurred finals wait for a
green `status.mjs --class heavy`, and until then the unblurred render is the draft master (A8 row 7).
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
- (hard) any stated sync time, "instantly" included, until Q5 says yes
- (hard) copy beyond A4; green text on paper or white
- (hard) Apple, iPhone or Android marks and device shapes ("Apple-ish" borrows the restraint, nothing else)
- (default) notches, a Dynamic Island, device-brand frames
- (default) confetti, emoji or sparkles on a check
- (default) bounce on text; text that moves while it is read
- (default) a logo intro; a fade from or to black
- (default) a dark ground (the ad-scenes template ships one; this piece swaps it for the paper ground)

## B9. QA
Gate (MODE GATED): the beat map (B4 with computed frames) + 6 named stills H01 to H06 on one labeled sheet, before the full build.
| ID | When (f, t, u, vh or state) | Device or aspect | The viewer should see |
|---|---|---|---|
| H01 | f 0 | 9:16 | a finished frame: phone B on the Stackd list at 3/4, D1 readable; nothing fading in |
| H02 | f 150 | 9:16 | both phones at 0.62, D2 settled, A's keyboard up |
| H03 | f 240 | 9:16 | the Enter press: "Oat milk" springing into A's list; the default list UI and the green to approve (Q3, Q8) |
| H04 | f 315 | 9:16 | the row landed in B's list with squash, the punch starting, B's counter at 4/5 |
| H05 | f 450 | 9:16 | the tap ring on B's checkbox; D5 not in yet |
| H06 | f 840 | 9:16 | the end card: wordmark and pill inside x 90 to 950, y 250 to 1280 |
Cuts, from sheets: 15 s at f 0, 90, 135, 255, 390; 6 s at f 0, 15, 105.
Checks: audit.mjs --flashes --copy; stills.mjs --named (the table above); sheet.mjs --count 15; 5 frames around beats
16, 21, 30, 50, 52; graph.mjs --track on the carried row over f 296 to 320 (no linear stretch, no dead stop);
onion.mjs --range 296-320 --mode darken; every still viewed 360 px wide; AD.extent() in the console at each named
still (the safe area); the 2-sentence muted summary from the sheet; loudness after AAC.
Acceptance: 900, 450 and 180 frames; every hold in B4's hold check met; all copy inside the safe area; -14 LUFS ±1 and
-1 dBTP; audit with 0 FAIL.

## B10. Start
Use the motion-design skill with this file. Read $LIB/CATALOG.md, the three exemplars in A3 and motion-design's
references/ads.md. Start from $LIB/templates/ad-scenes: it already draws a generic list app on SCENES and CUTS; swap its
single card for the two phones in B2, its dark ground for the paper ground, then fill TOKENS from B2 and B3, COPY from
A4, SCENES from B4, CUTS and LAYOUT from B6; no inline numbers. Build in $LIB/out/stackd-ad/. Stop at the gate: Gleb
answered nothing, so the gate is his first look at every default. Then build the 30 s, review 2 to 4 rounds, render it,
then the 15 s and 6 s from the same SCENES, one at a time, and save to the gallery with this file as prompt.md (pushed
once the PII scan reports no hits).

# Part C. Build log
Builder: motion-design, 2026-11-01 (dry run, stopped at the gate). Files: $LIB/out/dryrun/stackd/stackd-ad.html (the piece),
stills.json (B9 as stills.json), beatmap.mjs (prints the beat map from the piece's PURE block, no browser). Started from:
$LIB/templates/ad-scenes (TOKENS, LAYOUT, SCENES, DIRECT, CUTS, NAMED, MOTION_SCORE per cut, AD helpers, inline player).
Engine: plain DOM + SVG with window.renderAt(t), no animation library; Geist 500 to 800 from Google Fonts.

## C1. Status
gate shown 2026-11-01: the beat map below + H01 to H06 on one sheet ($LIB/out/dryrun/stackd/out/stackd-ad/stills/stills/sheet.jpg).
Waiting for Gleb. Nothing past the gate: no blurred finals (heavy RED), no score.wav, no cutdown renders, not saved.

Beat map, computed from SCENES and CUTS (frame = beat × 15):
| Scene | Beats | Frames | Events (f) |
|---|---|---|---|
| S1 HOOK | 0 to 3 | 0 to 59 | D1 set at f 0 · tap on Lemons f 15 (press f 13 to 17), 3/4 to 4/4 · thock f 15 |
| S2 PROBLEM | 4 to 11 | 60 to 179 | pull back f 60 to 89 · D2 f 90 · A keyboard f 120 to 137 · recenter on A f 150 to 179 · swish peaks f 180 |
| S3 ADD | 12 to 19 | 180 to 299 | keys f 195, 199, 205, 211, 216, 222, 228, 232 · rows make room from f 230 · Enter and row in f 240, A 4/5 · D3 f 255 |
| S4 SYNC | 20 to 27 | 300 to 419 | lift f 298 · flight f 300 to 314, camera f 301 to 315 · land f 315 (squash, punch, B 4/5) · D4 f 330 |
| S5 CHECK | 28 to 35 | 420 to 539 | tap on Oat milk f 450, 5/5 · D5 f 465 |
| S6 PROOF | 36 to 47 | 540 to 719 | collapse f 540 to 569, All done f 566 · D6 f 615 · kick out from f 660 · riser f 690 to 719 |
| S7 CTA | 48 to 51 | 720 to 779 | B leaves f 720 to 727 · checkbox grows to the pill f 720 to 737 · D7 f 735 · tap f 750 · dock f 765 to 779 |
| S8 END CARD | 52 to 59 | 780 to 899 | wordmark f 780 · chord f 780 · still with endpush f 810 to 899 · poster f 840 |
15 s (450 f): HOOK f 0 to 59 · ADD+SYNC f 60 to 239 (keys f 60 to 82, Enter f 90, D3 f 105, lift f 118, land f 135, D4 f 150)
· CHECK f 240 to 299 (tap f 255) · CTA f 300 to 359 (D7 f 315, tap f 330, dock f 345) · END f 360 to 449 (still f 390).
6 s (180 f): SYNC as hook f 0 to 89 (flight f -15 to 14, land f 15, D4 f 30) · CTA+END f 90 to 179 (enter f 90, still f 105).
Every beat frame matches B4 and B6.

## C2. Decisions added (not in this file)
| # | Decision | Why | Where (file:line or token) |
|---|---|---|---|
| 1 | Built in $LIB/out/dryrun/stackd/ (B10 names $LIB/out/stackd-ad/) | the dry run's instruction | folder |
| 2 | Camera as a world transform: screen x = 540 + (x - fx) × s; phone tops stay at y 470 at every scale | B2 gives poses at 1.0 and 0.62 only; a fixed top keeps both phones under the headline | `CAM`, `camAt` |
| 3 | Phone spacing follows the camera scale: 806 world px at 0.62 (B2's x 290 and 790), 1080 at 1.0 | at a fixed 806 px a 25 px sliver of the other phone stays in frame at 1.0 | `spacing()` |
| 4 | The flying row is a copy; A keeps its Oat milk row | a sync copies (F1); an emptied slot on A would show a move | `flyAt` |
| 5 | Keys carry no letters; each keystroke lights the key where its letter sits; the field has no placeholder | key letters and a placeholder would be copy beyond A4 | `keysHTML`, `paintKeyboard` |
| 6 | The typed row enters at the top slot (scale 0.85 to 1.0 on obj, 4 f fade) as the field clears on a 4 f blur swap | B4 names the spring and leaves its start pose open | `rowAt` 'spring' |
| 7 | Push 3 percent per shot about (540, 760); the previous shot's push eases out over 1.5 beats; CTA and END push about (90, 765) | no pop at a shot change without a cut; docked copy never crosses x 90 | `pushAt`, `L.origin` |
| 8 | Headlines sit outside the push; the end card (wordmark, pill) takes endpush | B8 bans text that moves while read; B3 names endpush for the end card | `#pic`, `.head` |
| 9 | Reveal = the 40 px rise plus an opacity ramp over its first 8 f | a 40 px rise alone shows the top 56 px of a 96 px line on its first frame | `reveal()`, `copyAt()` |
| 10 | Flight y rises decelerating to the 70 px apex, then drops on fall | start and end y are equal, so fall shapes the descent | `flyAt` |
| 11 | Lift: the card scales to 1.04 on obj from f 298; card = white, 2 px border in muted at 30 percent, radius 20 | B3 gives no lift amount; with shadow none a white card on paper has no edge | `LIFT`, `.rbg` |
| 12 | The landed row hands its 1.04 back on obj with squash; B's counter swaps on f 315 | continuity from the flight | `rowAt` 'land' |
| 13 | S6: rows slide up to the top slot 2 f apart on move (18 f each), fading over their last 8 f; the top row's strike fades, then its label swaps to All done | B4 names the collapse and leaves its mechanics open | `collapseRows` |
| 14 | S7: B leaves on exit (8 f, fade + 60 px sink) while the checkbox grows; the pill drops the box's ink stroke over 6 f and its check over 4 f | B4 names the growth and leaves the phone's exit open | `pillAt`, `phoneAt` |
| 15 | S7 pill centered at (540, 765); its tap ring 0.4 × the pill width right of center, on the end cap | B2 gives the pill's size only | `L.pill` |
| 16 | 6 s hook: camera at the pair pose at f 0, onto B at 1.0 on cam from the landing | "mid-arc between A and B" needs both phones in frame | `DIRECT.SYNC` (hook) |
| 17 | 6 s CTA+END: wordmark and pill rise 40 px on enter from f 90 | the 6 s carrier box is unchecked white, so no green box to grow | `CTAEND` |
| 18 | 15 s: a hard cut to A at 1.0 with the keyboard up on beat 4; D3 leaves as D4 enters at f 150 | B6 starts typing on beat 4 | `ADDSYNC` |
| 19 | End chord = three tings (D5, F#5, A5); pad one chord per bar (D, Bm, G, A), resolving to D from the end-card bar | score.js has no chord built-in | `scoreFor` |
| 20 | Counter swap: the new count arrives at 10 px blur and 40 percent opacity, clear over 4 f | B3 swap | `countAt` |

## C3. Deviations from Part B (any Part A conflict is listed here and needs Gleb)
| Ref (section or ID) | Prompt said | Built | Why | Needs Gleb? |
|---|---|---|---|---|
| B3 tap | ring 64 px | ring 96 px, same scale and opacity | 0.6 × 64 = 38 px starts inside the 40 px checkbox: H05 round 0 showed no tap | no |
| B3 cam, B4 S4 | the camera follows on cam (zeta 1.0, 1.0 Hz) | the camera rides the row's x on move, 1 f behind, B centered on f 315 | the 1 Hz spring reached 75 percent by f 315: B landed 265 px right of center and clipped, with a 25 px sliver of A (H04 round 0) | no |
| B3 stagger, B4 S3 and S4 | rows shift down 84 px with stagger on the event | bottom row first, starting 10 f before Enter and 12 f before the landing | top-first stagger ran rows into rows that had not moved (H04 round 0); Oat milk sprang in over Bread (H03 round 0) | no |
| B3 flight, B6 6 s | 1 beat | 2 beats (f -15 to 14) in the 6 s only | mid-arc at f 0 and the landing at f 15 need 30 f of flight | no |
| B4 S2 | B leaves right on exit | B leaves with the camera on move | one move carries both phones; spacing (C2 3) takes B fully out | no |
| B6 6 s | still from beat 7 (f 105) | still from f 105; the 18 f enter settles at f 108 | the enter token outlasts the beat | no |

## C4. Review rounds
- Round 0 (2026-11-01): reviewed $LIB/out/dryrun/stackd/gate-sheet-r0.jpg (H01 to H06). f 240: Oat milk drawn over Bread
  before its slot opened. f 315: Eggs over Coffee; B 265 px right of center and clipped; A visible at x 0 to 25. f 450:
  no tap visible. Fixed all three (C3 rows 1 to 3).
- Round 1 (2026-11-01): reviewed out/stackd-ad/stills/stills/sheet.jpg (H01 to H06) and out/stackd-ad/stills/cut-6/sheet.jpg
  (6 s at f 0, 8, 15, 30, 90, 105). Open notes, worst first:
  - H01 to H05: rows end at y 1014 and the phone runs to y 1710, so 55 percent of every product shot is empty white screen.
  - 6 s f 0 to 8: at 0.62 the row's label is 27 px and it falls across B's header; the hook does not read at phone size.
  - H05 f 450: the 96 px ring at 35 percent ink reads faint at 360 px wide; a touch dot arriving 0.25 s early (ad-scenes `tapAt`) reads.
  - H02 f 150: D2's second line ends about 25 px above the phone tops.
  - 15 s: 8 keys in 22 f (f 60 to 82), 11 keys a second.
  - B2: the 14 px bezel in muted reads as a heavy outline on the paper ground.
  BANNED additions: none yet.

## C5. QA results
lint-director: 0 FAIL, 0 WARN, 8 PASS. audit (master, --copy): contract holds; 4 probe frames deterministic; no console
errors; no U+2013 or U+2014; network warn = Google Fonts only. Safe-area extent (graph --expr "AD.extent().length", all 900
master frames): pill and wordmark 0 over; every headline reports 14 px over the top edge, which is the font's content box at
line height 1.0; the glyph ink starts near y 266. Not run yet (after the gate): --flashes, sheet --count 15, 5 frames
around beats 16, 21, 30, 50, 52, graph and onion on the carried row (f 296 to 320), the 15 s sheet, loudness.

## C6. Deliverables
| File | Spec | Size |
|---|---|---|
| $LIB/out/dryrun/stackd/out/stackd-ad/stills/stills/sheet.jpg | gate sheet, H01 to H06, JPEG 1600 px wide | 187 KB |
| $LIB/out/dryrun/stackd/out/stackd-ad/cut6-lowres/anim.mp4 | 6 s cut, 540x960, 30 fps, streamed H.264, no audio | 2.3 MB |

## C7. Resources
Before: disk 15.2 GB free, RAM 1.9 GB, commit headroom 1.5 GB, pagefile 15.3 GB (light AMBER, heavy RED). After: disk 20.6
GB, RAM 3.8 GB, commit 5.9 GB, pagefile 15.5 GB (heavy still refused on the pagefile). Light jobs only, each under the lab
lock: stills 3 runs (about 10 s each), audit 14 s, graph 900 frames 33 s, 6 s render at 540x960 17 s. No guard refusals,
no servers, no lock waits. Disk used: 18 MB, most of it 12 full-size PNG stills that stills.mjs writes beside each sheet.

## C8. For Gleb
1. The gate: approve the beat map and H01 to H06, or give notes. Q1 to Q8 all run on their defaults; H03 is where the
   green #2F9E6B and the default list UI get approved (Q3, Q8).
2. B2 contradicts itself: the CTA label is 50 px, below B2's 64 px floor outside the phone. Built at 50 (343 px wide); at
   64 px the label measures about 439 px and does not fit the 440 px end pill.
3. The phone is 55 percent empty below the list. Rows of 100 px with 52 px labels, or a phone cropped by the frame bottom,
   would fill it; both change B2.
Next note: put the touch dot on every tap so H05 and the CTA tap read at phone size.

# Receipts
- 2026-11-01, voice, the ramble: "ok so I want like a thirty second ad for Stackd, it's our grocery list app, the thing is when you're at the store and your roommate adds stuff it shows up instantly, um, it should feel kind of fun but not cringe, like Apple-ish but warmer, we're gonna run it on Instagram reels and TikTok mostly, maybe YouTube too, and I want it to end with 'download free' or something, colors are our green which is like 2F9E6B I think, oh and no voiceover, just music, maybe make the music yourself, and it should show the list syncing like the items flying from one phone to the other, oh and we have 40,000 users, actually no, don't say that, I'm not sure about the number."
- 2026-11-01, read-back and batch 1, prepared and unsent (Gleb away): "Here's what I heard. A 30-second Reels and TikTok ad for Stackd, S-T-A-C-K-D, your grocery list app. The big moment: your roommate adds something at home and it flies onto your phone in the store. Bouncy on the objects, calm on the text, your green, no voiceover, music I make in code. It ends on 'Download free'. I'm leaving the user count out. Three quick ones. One: should the last line be exactly 'Download free', or 'Get Stackd free'? Or I'll use 'Download free'. Two: vertical with a 15 and a 6 second cut, or a wide YouTube version too? Say nothing and I'll do vertical with both cuts. Three: can you send the logo file, and is the green exactly 2F9E6B? Or I'll set Stackd in Geist on that green as a placeholder you check on a still."
- 2026-11-01, batch 2, prepared and unsent: "Two facts and a link. One: can the ad say 'instantly', or should it just show it? Or I'll show it without saying it. Two: when you check something off, does it check off for your roommate too? Or I'll show it on your phone only. Three: where does Download free go, and is it free on iPhone and Android? Or the end card carries no store line."
- Answers: none; every A7 row runs on its default.

# Archive (superseded; never build from this)
Nothing superseded yet.
