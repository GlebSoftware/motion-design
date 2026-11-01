# Video genres

The genre modules for TYPE video and for the film half of TYPE both. Each section gives the structure in seconds,
frames and beats, the numbers the prompt has to carry, the questions the genre adds (each with the default used when
Gleb skips it), and where the build starts. The director copies these into the prompt; motion-design builds from the
prompt and follows its own `references/ads.md` for the production track. The format they land in is
`$LIB/prompts/director-prompt.md`.

Frames are always derived: `frame = round(beat × 60 / BPM × fps)` or `round(t × fps)`. Write the beat or the second,
then compute the frame. A running sum of rounded frames drifts (2 frames by beat 32 at 128 BPM and 30 fps).

Lines marked **(gen)** come from general advertising and platform knowledge, outside the library. They go into the
prompt with "verify against the platform's current spec".

## Contents

1. [Shared defaults](#1-shared-defaults)
2. [From genre to prompt](#2-from-genre-to-prompt)
3. [Ads: performance or brand](#3-ads-performance-or-brand)
4. [Ad, 30 s](#4-ad-30-s)
5. [Ad, 60 s](#5-ad-60-s)
6. [Cutdowns: 15 s and 6 s](#6-cutdowns-15-s-and-6-s)
7. [Ad rules for every cut and aspect](#7-ad-rules-for-every-cut-and-aspect)
8. [Launch film and UI demo](#8-launch-film-and-ui-demo)
9. [Loop](#9-loop)
10. [Short animation](#10-short-animation)
11. [Explainer](#11-explainer)
12. [Logo sting](#12-logo-sting)
13. [3D product shot](#13-3d-product-shot)
14. [Kinetic type](#14-kinetic-type)
15. [Music-synced piece](#15-music-synced-piece)
16. [Start table: engine, template, exemplars](#16-start-table-engine-template-exemplars)
- [Appendix A. Number tables](#appendix-a-number-tables)

## 1. Shared defaults

Used when Gleb skips a slot. Each one lands in A8 with its reason and "to change it, edit ...".

| Thing | Default | Lands in |
|---|---|---|
| Canvas | ads, Reels, TikTok, Shorts: 1080x1920 (9:16). X: 1080x1080. Films, decks, YouTube: 1920x1080 | A3 Canvas |
| fps | 60 for UI and 3D loops; 30 for ads and launch films; 24 for filmic and hand-made pieces; GIF 25 | A3 fps |
| Clock | 120 BPM: 1 beat = 15 f at 30 fps, 30 f at 60, 12 f at 24; 1 bar = 4 beats | A3 Clock |
| Palette | the chosen template's TOKENS (the default paper palette in `modules-web.md` Defaults when none is chosen yet); brand or repo tokens win; 3 to 5 hex, one accent with "only on:", no other hues, no gradients on UI chrome | B2 |
| Type | Geist: display 800, text 500, tracking -0.03 em on display, tabular numerals on counters | B2 |
| Motion | preset CALM; SNAPPY or POSTER when the feel table says so (`interview.md` sections 4 and 5) | B3 |
| Camera | CONSTRAINED: a locked frame, a 1 to 3 percent push per hold, punch-ins on key beats only | B3 |
| Stagger | letters 1 f or 30 ms; words 60 to 120 ms; list items 40 to 80 ms; secondaries 100 to 200 ms after the hero at 50 to 70 percent of its travel | B3 |
| Holds | text on screen 0.3 s per word + 0.5 s; 7 words per shot at most; final hold 1.5 s or more (2 s on ads); no freeze over 0.5 s without a push | B4 |
| Sound | MP4: synthesized cues and a light bed (`lab/score.mjs`), -14 LUFS, -1 dBTP after AAC. GIF: silent. 60 s ads ask for a licensed track first | B5 |
| Texture | flat, with 1.5 to 2 percent seeded grain dropped on `?gif=1` | B2 |
| Mode | GATED: the beat map plus 4 to 6 named stills before the full render | header, B9 |
| Render | streamed MP4 (the `render.mjs` default); previews without blur; `--blur 4` on finals only | B7 |

## 2. From genre to prompt

| Genre item | Goes to |
|---|---|
| GENRE value | header `GENRE (video):` one of ad-30, ad-60, loop, launch-film, explainer, sting, kinetic-type, 3d-product, music, short-animation |
| Length, fps, clock | A3 VIDEO table. Duration reads `<s> s = <frames> frames (0 to <frames - 1>)`; Clock reads `beats at BPM <n>: 1 beat = <f> f, 1 bar = <f> f` |
| Structure table | B4 SHOTS: one row per section (S1, S2, ...), beats first, frames derived, boundaries on bar heads |
| Numbers that must appear | the section each line names (B2, B3, B4, B6) |
| Genre questions | batch 1 or 2 when the ramble leaves them open; unanswered ones become A7 rows with the default shown here |
| Start | A3 Engine, Template / start, Exemplars; B10 |
| Render budget | B7 (Appendix A, render time) |

`lint-director.mjs` recomputes the A3 Duration, every SHOTS boundary from its start beat, every `f <n>` in the hero and
sound columns against the eighth-note grid, every "beat N (f M)" pair in B4 and B6, the words per shot (7 at most), each
copy ID's hold from its landing ("D5 on reveal, beat 31 (f 465)" in the On screen cell), and the final hold. Write
anticipation as "2 frames ahead of beat 20" in those columns, so only beat-locked frames carry `f <n>`. Diagram labels
that live in the picture (an explainer's node names) are marked "labels" in the A4 Where cell: they are exempt from the
7-word cap, and their hold still applies.

## 3. Ads: performance or brand

| | Performance ad (default) | Brand ad |
|---|---|---|
| Goal | a tap now: install, sign up, buy | one feeling and one idea; features stay out |
| Product or brand on screen | by 3 s (f 90 at 30 fps), as the product in action; a logo intro spends the first second on nothing | brand at the end only (notdwd-998633) |
| Ending | CTA shot plus an end card of 2 s or more | "<Brand> is live.", then logo and URL held in silence |
| Proof | a sourced number from A5, a real quote with attribution, a before and after, or a demonstration | the hero object's color frame on the music drop |
| Density | 1 idea per 1 to 1.5 s: 12 to 15 compositions per 30 s at 1.4 to 3.5 s each (everestchris6-399895) | 1 idea per 2 to 3 s |

Read it from the ramble: "installs", "sign-ups", "conversions" mean performance; "hype", "vibe", "awareness",
"launch" mean brand. Ask only when both appear.

**Client ads and the public library.** Client names, client figures and offer terms stay in the client's project. A5
cites them by path (`{OFFER from <project>/src/content/offer.ts}`), Receipts mark them `[client]` and `[figure]`, and
the gallery sample uses a fictional or generic product (contract rule 11).

## 4. Ad, 30 s

GENRE `ad-30`. 30.00 s = 900 frames at 30 fps (0 to 899). 120 BPM: 1 beat = 15 f, 1 bar = 60 f; 60 beats, 15 bars.
Every section starts on a bar head.

| # | Section | Seconds | Frames | Beats | Bars | What happens | Copy budget |
|---|---|---|---|---|---|---|---|
| S1 | HOOK | 0.00 to 2.00 | 0 to 59 | 0 to 3 | 1 | frame 0 is a finished composition; motion starts by frame 3 to 6; one pattern interrupt (7.1) | 5 words, or none |
| S2 | PROBLEM | 2.00 to 6.00 | 60 to 179 | 4 to 11 | 2 to 3 | one concrete pain, shown; the carrier enters | 7 words |
| S3 to S5 | MECHANISM | 6.00 to 18.00 | 180 to 539 | 12 to 35 | 4 to 9 | 3 steps of 4 s (heads on beats 12, 20, 28); each transition demonstrates a feature (howdevelop-733090); one hero per shot; the carrier moves between steps | 5 words per step |
| S6 | PROOF | 18.00 to 24.00 | 540 to 719 | 36 to 47 | 10 to 12 | a fact counting up, a real quote with attribution, a before and after, or a demonstration; beats 46 to 47 are calm: no new events, push only | 7 words |
| S7 | CTA | 24.00 to 26.00 | 720 to 779 | 48 to 51 | 13 | the action visibly taken: a tap or a cursor click on the CTA | the locked CTA, 2 to 4 words |
| S8 | END CARD | 26.00 to 30.00 | 780 to 899 | 52 to 59 | 14 to 15 | logo, CTA and URL or store line, still for 2.0 s (60 f) or more with a 1 to 1.5 percent push; the music resolves on beat 52 | 8 words in all |

Numbers this genre adds to the prompt: product-visible frame (f 90 or earlier); hook end frame (f 59); CTA start
frame (f 720); end-card still frames (60 or more); words per shot and in all (30 to 35 on screen); the carrier and
its path; the proof's A5 ID. Section 7.8 has the full checklist.

When the music must phrase in fours, 128 BPM gives exactly 16 bars in 30 s. A beat is then 14.0625 f, so every beat
frame is `round(n × 14.0625)` (beat 32 = f 450, beat 64 = f 900). Name the BPM in A8.

Worked prompt: `examples.md` section 1 (Stackd).

## 5. Ad, 60 s

GENRE `ad-60`. 60.00 s = 1800 frames at 30 fps (0 to 1799); 120 beats, 30 bars at 120 BPM.

| # | Section | Seconds | Frames | Beats | Bars | What happens |
|---|---|---|---|---|---|---|
| S1 | HOOK | 0.00 to 2.00 | 0 to 59 | 0 to 3 | 1 | as in the 30 s |
| S2 | PROMISE | 2.00 to 4.00 | 60 to 119 | 4 to 7 | 2 | one line saying what the viewer gets from watching |
| S3 | PROBLEM AND STAKES | 4.00 to 12.00 | 120 to 359 | 8 to 23 | 3 to 6 | a mini-story (a character or a context) with 2 beats of escalation |
| S4 to S7 | MECHANISM | 12.00 to 34.00 | 360 to 1019 | 24 to 67 | 7 to 17 | 4 steps of 11 beats (5.5 s, heads on beats 24, 35, 46, 57), or 3 steps of 12, 16 and 16 beats on bar heads (24, 36, 52); a re-hook pattern interrupt on beat 48 (24.00 s, f 720, bar 13) (gen) |
| S8 | PROOF | 34.00 to 44.00 | 1020 to 1319 | 68 to 87 | 18 to 22 | 2 proof points, from A5 only |
| S9 | CALM BEAT + OFFER | 44.00 to 50.00 | 1320 to 1499 | 88 to 99 | 23 to 25 | the rhythm slows to half the events per beat (daniel-haida-636937); price, trial or how to start from A5 only; any objection answered |
| S10 | CTA | 50.00 to 54.00 | 1500 to 1619 | 100 to 107 | 26 to 27 | as in the 30 s |
| S11 | END CARD | 54.00 to 60.00 | 1620 to 1799 | 108 to 119 | 28 to 30 | held 3 s or more; the VO tag line if there is a VO |

- **Music.** A synthesized score holds up at 30 s and thins out over 60 s. The 60 s default asks Gleb for a licensed
  track in batch 1 (M-SOUND). Unanswered, A7 carries it with "synthesized `score.wav`, plus its cue sheet for a later
  swap (`AD.beatmap().events` through `probe.mjs`; the `MOTION_SCORE` cue table in the source holds the same cues)" as
  the default. The track's license covers paid placement on the named platforms, or the ad stays organic.
- **Words.** About 60 on screen in all; VO 137 words at most (7.5).
- **Render.** 60 s of 1080p is a heavy job. Render by scene segments (`render.mjs --from <f> --to <f>`, joined with
  `encode.mjs out/<piece> --concat`) so a changed scene re-renders alone; one 540x960 (or 960x540) pass of the whole
  master runs before any final.
- **Cost.** A 60 s ad renders four times as long as a 15 s one; offer the 30 s first when the ramble's content fits it.

## 6. Cutdowns: 15 s and 6 s

Cutdowns are re-directed scene lists. Build the master as a list of scene functions and define each cut as its own
list (`CUTS`): a trim of the master starts mid-thought or loses the CTA.

- Every cut keeps HOOK, CTA and END CARD.
- Drop in this order: the second proof, the problem, mechanism step 3, mechanism step 2.
- Each scene gets its own beat list in the cut; beats restart at 0 and frames are derived again.
- Copy is re-budgeted per cut: 15 s about 20 words on screen, 6 s about 10, end card included.
- Check each named pose in a cut table against the token durations: a move that is mid-arc at f 0 started half its
  duration before the cut, so it needs a token that long; a still lands after the enter it shows has settled; typing
  runs at 6 keys a second at most (start the cutdown mid-word before compressing the keys).
- Synthesized sound re-renders per cut from the cue table. A licensed track needs edit points on bar heads; ask whether
  its library ships 15, 30 and 60 s edits or stems (gen).
- B6 writes each cut as a table (Scene, Beats, Frames, Content); the deliverables table names one file per cut.

**15 s** (450 f at 30 fps; 30 beats at 120 BPM = 7.5 bars, the half bar sits in the end card; or 8 bars at 128 BPM):

| Section | Seconds | Frames | Beats |
|---|---|---|---|
| HOOK | 0.00 to 2.00 | 0 to 59 | 0 to 3 |
| MECHANISM (one hero step; the problem is implied) | 2.00 to 8.00 | 60 to 239 | 4 to 15 |
| PROOF | 8.00 to 10.00 | 240 to 299 | 16 to 19 |
| CTA | 10.00 to 12.00 | 300 to 359 | 20 to 23 |
| END CARD | 12.00 to 15.00 | 360 to 449 | 24 to 29 |

**6 s bumper** (180 f; 12 beats, 3 bars; YouTube bumpers stop at 6 s (gen)):

| Section | Seconds | Frames | Beats |
|---|---|---|---|
| HOOK = PRODUCT MOMENT (the carrier's best frame) | 0.00 to 2.00 | 0 to 59 | 0 to 3 |
| ONE CLAIM (5 words or fewer) or the hero move finishing | 2.00 to 4.00 | 60 to 119 | 4 to 7 |
| LOGO + CTA | 4.00 to 6.00 | 120 to 179 | 8 to 11 |

The scene-list shape in the `ad-scenes` template: each cut lists scene IDs, with `beats` when the cut shortens a scene
and `from` when it opens mid-action (motion-design `references/ads.md` section 4):

```js
const CUTS = {
  30: [{ id: 'HOOK' }, { id: 'PROBLEM' }, { id: 'STEP1' }, { id: 'STEP2' }, { id: 'STEP3' }, { id: 'PROOF' }, { id: 'CTA' }, { id: 'END' }],
  15: [{ id: 'HOOK' }, { id: 'STEP1' }, { id: 'STEP2', beats: 4 }, { id: 'PROOF', beats: 4 }, { id: 'CTA' }, { id: 'END', beats: 6 }],
  6:  [{ id: 'STEP2', beats: 4, from: 1 }, { id: 'PROOF', beats: 4 }, { id: 'END', beats: 4 }],
};
```

A cut may merge two steps into one hero step when the merge reads as one move (Stackd's 15 s runs ADD and SYNC as one
scene). Worked cuts: `examples.md` section 1, B6.

## 7. Ad rules for every cut and aspect

### 7.1 The hook (first 1 to 2 s)

- Frame 0 is a finished composition and the first motion starts by frame 3 to 6. A fade up from black or a logo intro
  loses the viewer in the first second.
- Pick one hook type and name it in S1:

| Hook type | What frame 0 shows |
|---|---|
| mid-action | something already moving |
| bold line | 5 words or fewer from A4 |
| wrong-looking object | a pattern interrupt |
| result first | the "after" before the "before" |
| a number | from A5 only, with its source |

- Hook text is on screen at frame 0 or arrives by frame 6, so it meets the hold rule inside 2 s (5 words need 2.0 s,
  which means present from frame 0).
- The hook has its own sound (a tick, a pop), so the first sound-on second lands too.

### 7.2 Aspects and LAYOUT

Each aspect is recomposed from data. A crop of the master cuts copy and shrinks UI below reading size. Pick the master
canvas before frame 1: changing it later re-directs every shot.

| Aspect | Canvas | Use | Text, logo and CTA inside (gen, verify against the platform's current spec) | Staging |
|---|---|---|---|---|
| 9:16 | 1080x1920 | Reels, TikTok, Shorts, Stories | x 90 to 950, y 250 to 1280 (platform UI covers about 250 px at the top, 640 px at the bottom, 130 px on the right) | vertical stack; the hero in the middle band |
| 4:5 | 1080x1350 | feed ads | 90 px margins | centered hero, headline above |
| 1:1 | 1080x1080 (or 1440x1440) | X, feeds | 150 px sides, 90 px top and bottom | centered hero |
| 16:9 | 1920x1080 | YouTube, X, decks | 150 px sides, 90 px top and bottom | horizontal staging, copy in the left third |

- Layout lives in data: `LAYOUT[aspect]` holds positions, scales and type sizes, and motion stays in the scene code, so
  a new aspect is a new LAYOUT block.
- Keep important content inside the 9:16-safe center even in a 16:9 master (howdevelop-733090); the vertical recompose
  stays cheap.
- Aspects render one at a time after the master: 9:16, then 16:9, then 1:1.
- Pictures may run outside the safe area; text, logo and CTA stay inside. The `?safe=1` named stills per aspect check
  the content box (motion-design `references/ads.md` section 5: `stills.mjs ad.html --named page --sheet-only --query
  "cut=30&aspect=<A>&safe=1"`), and `probe.mjs ad.html --expr "AD.extent()" --named page --query "aspect=<A>"` lists any
  ink outside it.

```js
// the ad-scenes shape: safe = [x0, y0, x1, y1]; positions and sizes only, no motion
const LAYOUT = {
  '9x16': { w: 1080, h: 1920, safe: [90, 250, 950, 1280], cap: { x: 90, y: 300, w: 860, size: 92 }, card: { x: 100, y: 560, w: 820, k: 1 } },
  '16x9': { w: 1920, h: 1080, safe: [150, 90, 1770, 990], cap: { x: 150, y: 380, w: 640, size: 88 }, card: { x: 900, y: 194, w: 800, k: 1 } },
  '1x1':  { w: 1080, h: 1080, safe: [150, 90, 930, 990],  cap: { x: 150, y: 130, w: 780, size: 74 }, card: { x: 150, y: 340, w: 740, k: 0.86 } },
};
```

### 7.3 Type sizes

- Size type to the short side. Reading text is 64 px or larger at 1080 (gdgtify-989608's minimum reading height); UI
  text inside a full-screen phone mock is 40 px or larger.
- Headlines take 2 lines at most and sit on the safe edge (x 90 on 9:16). The Stackd example sets the headline at 96
  px and list rows at 52 px inside the phone.
- A label outside a device mock (a CTA pill's label) meets the 64 px floor too; size the pill to the label, never the
  label to the pill.
- Every still is checked at 360 px wide (a phone feed) before the gate.

### 7.4 Captions for muted autoplay

- The story reads with the sound off: every change visibly caused, the argument carried by on-screen copy. B5 states a
  2-sentence muted summary that matches A2.
- With speech: burned-in captions of 7 words or fewer, one idea each, hand-placed line breaks, one text layer at a time.
  Each word goes from grey to white over 0.2 s on its timestamp (notdwd-998633).
- Captions get their own B2 tokens: font, size (64 px or larger at 1080), max width (inside the safe area), position,
  the grey and white values, and a contrast of 4.5:1 or more on every frame.
- A `.srt` sidecar ships where the platform supports closed captions (gen).

### 7.5 Voice-over

- **Word budget** at 2.4 words per s, with 1 s of silence at the head and 2 s at the tail (6 s: 0.5 s and 1 s): 6 s 11
  words, 15 s 29, 30 s 65, 60 s 137 (gen, about 145 wpm). The director counts the script and puts an overrun in A7.
- **Voice:** Gleb's recording, TTS (ask before any paid API spend), or none.
- **Timing:** word timestamps drive captions and cuts (faster-whisper in twoclipping-041659; ElevenLabs
  `/with-timestamps` in notdwd-998633). When the narrator pauses, the picture keeps moving.
- **Mix:** narrator 10 to 15 dB over the music; music ducked about 18 dB under speech; -14 LUFS integrated, -1 dBTP or
  lower after the AAC encode.

### 7.6 Music licensing

In order of safety:

1. Synthesized score (`score.mjs`): original and frame-exact; strong to 30 s, thin at 60 s.
2. Gleb's licensed track with a license that covers paid advertising on the named platforms (gen: "royalty-free" alone
   leaves ads uncovered).
3. CC0.
4. A platform's commercial library, cleared for that platform only (gen).
5. No music: the visual master plus a cue sheet (daniel-haida-636937).

- Defaults: 30 s and shorter take 1. 60 s asks for 2, with 1 plus its cue sheet (`AD.beatmap().events`) as the A7
  default.
- Tracks ripped from YouTube and commercial songs without permission never go in.
- A6 logs the music: source, license name and URL, ads coverage, attribution, BPM, first-beat time, drop time.
- For a song: analyze BPM, first beat, bar heads and drop; place the drop on a planned beat (twoclipping-551116 puts
  it on beat 8); calibrate the grid to the real kick hits.

### 7.7 Ad questions

Beyond the must-asks in SKILL.md, each with its default:

| Question as spoken | Goes to | Default |
|---|---|---|
| "Is there an offer, like a price or a free trial? Exact wording?" | A5 | no offer on screen |
| "Where does the button go: an app store, a URL, a handle?" | A4, end card | a URL Gleb supplies; PLACEHOLDER until then |
| "Any legal line that must show, like 'Terms apply'?" | A4 as an L line, held 0.3 s per word + 0.5 s | none |
| "Is the music cleared for paid ads on these platforms?" | B5, A6 | synthesized |
| "Which cutdowns and aspects?" | B6 | 15 s and 6 s cuts in the master aspect, directed in B6 and rendered after the master is approved |

### 7.8 Numbers every ad prompt carries

| Number | Where |
|---|---|
| duration and frames per cut | A3, B6 |
| BPM and frames per beat | A3 Clock |
| hook end frame | B4 S1 |
| product-visible frame (f 90 or earlier on performance ads) | B4, A2 success test |
| CTA start frame | B4 |
| end-card duration and still frames | B4 |
| words per shot and per cut | B4 hold check, B6 |
| VO word count | B5 |
| safe-area pixels per aspect | A3 Text safe area, B6 LAYOUT |
| caption tokens | B2 |
| contrast ratio per text and ground pair | B2 Contrast |
| loudness | B5, A3 Deliverables |
| cutdown scene lists | B6 |
| render budget | B7 |

### 7.9 Devices, taps, camera and type in ad shots

Numbers the director sets so the builder never has to guess them:

| Thing | Rule |
|---|---|
| Device fill | a phone or card mock shows content over 70 percent or more of its visible screen; size rows and type up (100 px rows, 52 px labels on a 600 px wide phone) or crop the device at the frame edge. Check it on the hero still |
| Neighbors | at every named pose, the hero and any neighbor device sit fully in frame or clearly out of it; a 25 px sliver of a second phone reads as a mistake |
| Camera | camera moves get CAM lines apart from the Hero column (`director-prompt.md` section 6), each with an origin and a layer (picture only while copy is read; copy never scales with a push). A follow cam rides the subject's own curve 1 to 2 f behind, or a spring of 3 Hz or more, so the subject lands within 2 f of center; a 1 Hz follow on a 15 f flight reaches 75 percent by the landing. Write where the hero is at its landing frame |
| Push across a shot change | the push continues through a no-cut shot change on the same curve; it never resets, which would pop 3 percent |
| Tap | a touch dot that arrives 0.25 s before the beat plus a ring whose first frame is 1.4x the target or wider (a 40 px checkbox: a 56 px ring start). Shoot tap stills 3 to 4 f after the beat, or name the anticipation frame |
| Reveal through a mask | a full line-height rise (96 px for a 96 px line), or a rise plus a fade over the first 40 percent; a 40 px rise leaves most of the line visible on its first frame |
| Lift and edges | a lift is a scale token (1.04 to 1.06) and a shadow or edge token; with "shadow none" in the look, a flying card gets a 1 px edge at ink 12 percent |
| Typing | 6 keys a second at most; Enter lands on its beat |
| Sound cues | name `kit/score.js` built-ins only: kick, click, tick, pop, ting, thock, whoosh, swish, riser, shaker, blip; a chord is several tings with notes (`ting D5`, `ting F#5`, `ting A5`) |

## 8. Launch film and UI demo

GENRE `launch-film`. Arc: chaos, control, clarity, brand (daniel-haida-636937).

| Beat | What happens |
|---|---|
| hook | by 1 to 2 s: a cursor, a prompt, a glint |
| thesis | one line |
| mechanism | 3 steps; each transition demonstrates a feature |
| proof | a counter, a chart drawing, a calendar filling |
| CTA | a click on the CTA |
| wordmark | held 0.3 s per word + 0.5 s, 1.5 s or more |
| fold | back to frame 0 when it loops |

Lengths: 15 s at 60 fps = 900 f (30 beats at 120 BPM), or 30 s at 30 fps = 900 f (60 beats). The UI morph loop runs 7
bars = 28 beats = 14 s.

Numbers that must appear:
- 1 idea per 1 to 1.5 s, with copy at 3 to 4 words per beat;
- the cursor under 65 px per frame, aiming where the target will be when it lands, with a 15 percent press dip;
- content swaps of 0.12 to 0.15 s with 8 to 12 px of blur; morph glides of 0.55 to 0.8 s;
- each state filling about 50 percent of the frame;
- the camera following the subject on its own curve 1 to 2 f behind (or a spring of 3 Hz or more), so the subject lands
  within 2 f of center; the subject springs at zeta 0.72 and settles in 0.35 s (section 7.9).

| Question as spoken | Goes to | Default |
|---|---|---|
| "Where does the real UI live: a repo, tokens, screenshots?" | A6 | rebuilt from tokens; screenshots stay reference only |
| "Which three features ship today?" | A5 | the 3 most visual items in the ramble, each TO CONFIRM; planned features never shown as shipped (howdevelop-733090) |
| "Launch date and domain?" | A4 | PLACEHOLDER |
| "What should a viewer think right after?" | A2 | drafted from the ramble |

Start: `ui-morph-seek` (one element that never cuts, a scripted cursor, springTrack retargeting); `ad-scenes` when the
film ships with cutdowns or aspects. Exemplars: twoclipping-402193, twoclipping-747965, howdevelop-733090,
daniel-haida-636937, brainextends-606193.

## 9. Loop

GENRE `loop`. Frame 0 is the finished composition → a hero event per bar → close by occlusion, by matched position and
velocity, or with both ends at rest → frame N-1 flows into frame 0.

| Loop | Frames at 60 fps | Frames at 30 fps | GIF frames at 25 fps | Bars at 120 BPM |
|---|---|---|---|---|
| 4 s | 240 | 120 | 100 | 2 |
| 6 s | 360 | 180 | 150 | 3 |
| 8 s | 480 | 240 | 200 | 4 |
| 14 s | 840 | 420 | 350 (X's GIF maximum) | 7 |

Numbers that must appear:
- the period, and whole cycles per periodic element (`sin(2π(k · phase + offset))` with k an integer);
- the close method;
- the grain seed `round(t · fps) mod N`;
- a cursor that wraps at `t mod T` with its velocity matched;
- the GIF pass: 25 fps, 800 to 1200 px, 15 MB or less, 350 frames or fewer for X; grain, soft gradients and vignette
  dropped on `?gif=1`;
- a breath (scale 1.000 → 1.012 → 1.000, one cycle per period) when the loop has holds, so nothing freezes.

`render.mjs` renders frames 0 to N-1; frame N is frame 0 again.

| Question as spoken | Goes to | Default |
|---|---|---|
| "Where does it live: an X post, a site hero, Slack?" | A3 | X: 1080x1080 |
| "GIF too?" | B6 | loops of 14 s or less: MP4 and GIF |
| "Sound on the MP4?" | B5 | synthesized cues on the MP4; the GIF is silent |

Start: CSS keyframes (`kinetic-type-css`), `ui-morph-seek`, `halftone-canvas`, `three-studio`. Exemplars:
twoclipping-402193, flxrnc-251921, gdgtify-929495 (occlusion close). A loop that also lives on a site is TYPE both
(`modules-web.md` section 14). Worked prompt: `examples.md` section 2.

## 10. Short animation

GENRE `short-animation`. Establish the character and world by 2 s (frame 0 composed) → want → attempt 1 fails →
attempt 2 differs → turn or gag → payoff → button (a 1 to 2 s reaction or callback).

Lengths: 10 to 30 s at 24 fps (15 s = 360 f, 30 s = 720 f); on twos (12 drawings per s inside 24 fps) for a hand-made
look.

Numbers that must appear:
- a character spec with a never-change list ("body 76 x 54 units, drawn about 250 px wide", heyiamnick-119558);
- anticipation frames; squash 1.25 × 0.7 on landing and stretch 0.85 × 1.28 at takeoff with volume kept; overlap lags of
  4 and 6 f; follow-through at 2.2 Hz with damping 0.22; 25 f of air per hop;
- the camera language;
- one recurring motif, visual or sound.

| Question as spoken | Goes to | Default |
|---|---|---|
| "Does the character exist as art or files, or do I design it?" | A6 | designed in code from a B2 spec, approved from a still |
| "What do they want, and what's the gag?" | B1 | drafted from the ramble |
| "Any dialogue?" | A4, B5 | none: expressions and captions, because procedural lip-sync reads as jittery |

Start: Canvas 2D or three.js (`halftone-canvas`, `three-studio`). Exemplars: heyiamnick-119558 (mascot spec, truncated
at the source), twoclipping-041659 (word-timed).

## 11. Explainer

GENRE `explainer`. One core question as the hook (0 to 3 s) → intuition or analogy → the mechanism with one worked
example in real numbers → consequence or twist → a recap of 7 words or fewer → name or source. Business variant:
problem → what it does → how it works in 3 steps → one proof point → name.

Lengths: 30 to 90 s at 30 fps (60 s = 1800 f); 60 fps for simulations (astrothewizard-618782: 60 s at 60 fps = 3600 f).

Numbers that must appear:
- every on-screen value with its A5 source and its stated uncertainty;
- the simulation spec: steps and seed ("an actual random walk", simulated frame by frame);
- the VO word budget and caption tokens (7.4, 7.5);
- one central visual rule ("every mechanical action corresponds to an operation in the proof", gdgtify-393073).

| Question as spoken | Goes to | Default |
|---|---|---|
| "Beginner or expert?" | A2 | a smart stranger |
| "The one takeaway?" | A2, the recap line | drafted from the ramble, DRAFT |
| "Sources, or a facts file?" | A5 | no number on screen without one |
| "Voice-over, or captions only?" | B5 | captions only |

Start: Canvas 2D or DOM (`halftone-canvas`); Remotion for long VO-driven pieces or a series (motion-design
`references/engines.md`). Exemplars: astrothewizard-618782, gdgtify-393073 (truncated), ror-fly-880547. Research and
client data stay in the project; the gallery copy runs on synthetic data of the same shape.

## 12. Logo sting

GENRE `sting`. Build (40 percent: strokes, shards or masks) → lock (20 percent) → settle with a micro-breath (scale
1.000 → 1.012 → 1.000) and hold (40 percent, 1.5 s or more). Example: 5 s at 60 fps = 300 f: build f 0 to 119, lock f
120 to 179 (the lock frame f 120 is beat 4 at 120 BPM), hold f 180 to 299 (2.0 s).

Lengths: 3 to 10 s.

Numbers that must appear:
- logo size on the canvas and its safe padding;
- the lock frame and the hold frames;
- one sound hit on the lock frame (+1 f, or on the frame with anticipation);
- the poster frame: the lockup, since frame 0 may be empty.

| Question as spoken | Goes to | Default |
|---|---|---|
| "Can you send the vector SVG?" | A6 | required: a logo is never redrawn; without it the sting runs on a PLACEHOLDER wordmark in Geist and stays unpublished |
| "Intro, outro or bumper?" | A3 | outro |
| "Light and dark versions?" | B6 | light only |
| "Transparent background?" | A3 | no; confirm the lab exports alpha before promising it |

Start: `motion-sequence` (one Motion timeline, frame-exact through manual timing). Gallery: `survey-loader-mark-sting`
and `rings-converge-logo-sting` once back-saved (check `$LIB/CATALOG.md`). Gleb's GA monogram may appear in samples;
client marks stay out of the library.

## 13. 3D product shot

GENRE `3d-product`. Glint or establish → anticipation (the lid presses 1.5 degrees shut and holds 3 f) → the hero move
on a spring → a hold with a float (0.05 units on a 1 s sine) → return → loop.

Lengths: a 6 to 10 s loop at 60 fps (6 s = 360 f, 8 s = 480 f), hits on beats at 120 BPM.

Numbers that must appear (B2 MODEL, B3 CAMERA):
- **MODEL:** units, real dimensions, bevels, parts, and a never-change list;
- **materials:** satin roughness 0.38 with clearcoat 0.35; chrome metalness 1 with roughness 0.04 to 0.06;
- **lights:** key 2.2 to 3.0, warm white, upper front left; fill 0.6, cool; rim 2 to 4;
- **CAMERA:** fov 30, elevation 12 to 55 degrees (never overhead), never parked, one push-in with its time and ease;
- **contact shadow** 0.5 to 0.55, the exposure, and the background matched to the brand color by measurement.

| Question as spoken | Goes to | Default |
|---|---|---|
| "Real dimensions, or reference photos?" | A6, B2 MODEL | primitives from stated dimensions, approved from a still |
| "Finish and color of each part?" | B2 | the template's satin ceramic and chrome |
| "The one feature to show?" | B1 | the product's own mechanism: a hinge, a lid, a dial |
| "Where's the logo, and from which file?" | A6 | none on the model |

Start: `three-studio` (three.js r186 pinned; WebGL stills and renders take `--gpu` and are heavy jobs). Read
`$LIB/reference/research/prompts-3d-interactive-skillry.md`. Exemplars: everestchris6-399895 (`<3d>` rules),
op7418-814408, tanabe-fragm-322001 (camera gotchas).

## 14. Kinetic type

GENRE `kinetic-type`. Locked lines in their exact order; each line on a phrase cue (a spoken word) or a beat (a
bumper); a central visual rule gives the key words physical roles; one 400 ms stillness; the loop closes by occlusion.

Lengths: 5 to 20 s at 60 fps (5 s = 300 f, 20 s = 1200 f).

Numbers that must appear:
- words per line (7 or fewer) and per-line holds (0.3 s per word + 0.5 s);
- letter stagger 1 f or 30 ms; word stagger 60 to 120 ms;
- type roles with weight, size and tracking (display -40 to -80, mono +20, in thousandths of an em);
- misregistration in px, on impact frames only;
- the minimum reading height;
- the cue sheet.

| Question as spoken | Goes to | Default |
|---|---|---|
| "The exact words, spelled, with case?" | A4 | case decided and logged in A8 (lowercase without a period for a statement) |
| "Which one to three words land hardest?" | B1 | the verbs |
| "Monument, or street poster?" | B2, B3 | monument: CALM |
| "To a voice, or to a beat?" | B4 | a beat; with speech, phrase cues ("do not force the speech onto a dance beat", gdgtify-929495) |

When the words are the objects (each word acts out its meaning), letters may spring; log that in A8 as the one
exception to "text never overshoots".

Start: `kinetic-type-css` for loops of 10 s or less; Canvas or DOM `renderAt` for glyph-path work. Exemplars:
techhalla-498547 (bumper), gdgtify-929495 (spoken word). Worked prompt: `examples.md` section 2.

## 15. Music-synced piece

GENRE `music`. A pre-pass comes before any shot: BPM, first-beat time, bar heads, drop time, and a section map with
energy levels (pound75423-464968); the grid is calibrated to the real kick hits.

- Cut on every beat with rotating framings; adjacent beats never share a framing.
- Quiet sections get breathing cuts.
- Effect intensity by section: intro 40 percent, verse 70, chorus 100.
- The drop lands on a planned beat.

Lengths: the track, or a 15, 30 or 60 s excerpt (pound75423 used 1280x720 at 30 fps).

Numbers that must appear:
- BPM, first beat (s), drop (s and beat index), section boundaries in beats;
- flashes at 3 per second or fewer (above 180 BPM a flash on every beat breaks that);
- intensity per section;
- every beat frame as `round(n × 60 / BPM × fps)`, counted from the first beat.

| Question as spoken | Goes to | Default |
|---|---|---|
| "Can you send the track and its license?" | A6, B5 | required: no track, no piece |
| "Which section?" | A3 | the first chorus, 30 s |
| "Lyrics or locked words?" | A4 | none |
| "What material: characters, photos, or code only?" | A6 | code only |
| "Is anyone sensitive to flashing?" | B8 | flashes capped at 3 per second either way |

Start: Canvas 2D (`halftone-canvas`). Exemplars: pound75423-464968, twoclipping-551116, twoclipping-041659,
xanares-738984 (an onset map driving parameters).

## 16. Start table: engine, template, exemplars

| Genre | Engine | Template (`$LIB/templates/`) | Read first |
|---|---|---|---|
| Ad: 30 s, 60 s, cutdowns, aspects | DOM/SVG `renderAt` | `ad-scenes` (SCENES, CUTS, `LAYOUT[aspect]`, caption layer, MOTION_SCORE per cut); `ui-morph-seek` for cursor and morph code | twoclipping-747965, howdevelop-733090, notdwd-766641 |
| Launch film, UI demo | DOM/SVG `renderAt` | `ui-morph-seek`; `ad-scenes` when it has cuts or aspects | twoclipping-402193, daniel-haida-636937, brainextends-606193 |
| Brand film | Canvas and three.js | `three-studio`, `halftone-canvas` | notdwd-998633 |
| Loop (UI) | DOM/SVG `renderAt` | `ui-morph-seek` | twoclipping-402193, flxrnc-251921 |
| Loop (type) | CSS keyframes or DOM | `kinetic-type-css` | gdgtify-929495 |
| Short animation | Canvas 2D or three.js | `halftone-canvas`, `three-studio` | heyiamnick-119558 |
| Explainer | Canvas 2D or DOM; Remotion when long | `halftone-canvas` | astrothewizard-618782, gdgtify-393073 |
| Logo sting | Motion sequence (manual timing) | `motion-sequence` | the gallery stings in `CATALOG.md` |
| 3D product shot | three.js r186 | `three-studio` | everestchris6-399895, op7418-814408 |
| Kinetic type | CSS or Canvas | `kinetic-type-css` | techhalla-498547, gdgtify-929495 |
| Music-synced | Canvas 2D | `halftone-canvas` | pound75423-464968, twoclipping-551116 |
| A site piece that also ships as a film | one `drawFrame` for both clocks | `dual-mode` (vanilla), or `motion-react` with the `cues.ts` bridge | `modules-web.md` section 14 |
| Many variants, or over 60 s | Remotion | motion-design `references/engines.md` section 8 | none |

Paper ground per template, for the warm look (`interview.md` section 5.1): `three-studio` backdrop `#F0EDE8` (the
default paper palette, `modules-web.md` Defaults); `ad-scenes` card `#F3F1EC` (its stage `#0F0F0E` is the dark look);
`halftone-canvas` and `kinetic-type-css` read theirs from TOKENS. Exemplars live in
`$LIB/prompts/exemplars/`: read them for structure and for the kind of numbers they carry, and keep their copy and
their stale references out of the prompt.

## Appendix A. Number tables

**Duration × fps × BPM**

| Duration | Frames at 24 / 25 / 30 / 60 fps | Beats at 120 (bars) | Beats at 128 (bars) | Frames per beat at 30 fps (120 / 128) |
|---|---|---|---|---|
| 6 s | 144 / 150 / 180 / 360 | 12 (3) | 12.8 (avoid) | 15 / 14.0625 |
| 8 s | 192 / 200 / 240 / 480 | 16 (4) | 17.07 (avoid) | 15 / 14.0625 |
| 10 s | 240 / 250 / 300 / 600 | 20 (5) | 21.33 (avoid) | 15 / 14.0625 |
| 14 s | 336 / 350 / 420 / 840 | 28 (7) | 29.87 (avoid) | 15 / 14.0625 |
| 15 s | 360 / 375 / 450 / 900 | 30 (7.5) | 32 (8) | 15 / 14.0625 |
| 20 s | 480 / 500 / 600 / 1200 | 40 (10) | 42.67 (avoid) | 15 / 14.0625 |
| 30 s | 720 / 750 / 900 / 1800 | 60 (15) | 64 (16) | 15 / 14.0625 |
| 60 s | 1440 / 1500 / 1800 / 3600 | 120 (30) | 128 (32) | 15 / 14.0625 |

**Beat frames, 30 fps.** At 120 BPM beat n is frame 15n and bar heads fall every 60 f: beat 4 = f 60, 8 = 120, 12 =
180, 16 = 240, 20 = 300, 24 = 360, 28 = 420, 32 = 480, 36 = 540, 40 = 600, 44 = 660, 48 = 720, 52 = 780, 56 = 840,
60 = 900. Eighths sit at 15n + 8 (JavaScript `Math.round` rounds the half up). At 128 BPM compute `round(n ×
14.0625)`: beat 4 = f 56, 8 = 113, 16 = 225, 32 = 450, 48 = 675, 64 = 900.

**Holds** (0.3 s per word + 0.5 s)

| Words | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| Seconds | 0.8 | 1.1 | 1.4 | 1.7 | 2.0 | 2.3 | 2.6 |
| Frames at 30 fps | 24 | 33 | 42 | 51 | 60 | 69 | 78 |
| Frames at 60 fps | 48 | 66 | 84 | 102 | 120 | 138 | 156 |

The linter counts every whitespace-separated token with a letter or digit as a word: "8 hours." is 2 words, "01 / 03"
is 2.

**Word budgets**

| | 6 s | 15 s | 30 s | 60 s |
|---|---|---|---|---|
| On-screen words (7 per shot at most) | about 10 | about 20 | 30 to 35 | about 60 |
| VO words (2.4 words per s, 1 s head, 2 s tail; 6 s: 0.5 s and 1 s) (gen) | 11 | 29 | 65 | 137 |

**Platform limits in the library** (motion-design `references/numbers.md` section 8)

| Item | Limit |
|---|---|
| X video | up to 1920x1080, H.264 High, yuv420p, AAC, up to 60 fps, 140 s or less without Premium |
| X GIF | 15 MB or less, 1280x1080 or less, 350 frames or fewer, 25 fps exact (GIF delays are stored in 1/100 s) |
| Loudness | -14 LUFS integrated, -1 dBTP or lower after AAC |
| Flashes | 3 per second at most; no saturated red flashes (WCAG 2.3.1) |

**Render time on this machine** (3 to 9 frames per s at 1080p, times N with `--blur N`; 1080x1920 costs about the
same as 1920x1080)

| Piece | Captures at `--blur 4` | Time | Job class |
|---|---|---|---|
| 6 s at 30 fps | 720 | 1 to 4 min | heavy (blur) |
| 8 s at 60 fps | 1,920 | 4 to 11 min | heavy (blur) |
| 15 s at 30 fps | 1,800 | 3 to 10 min | heavy (blur) |
| 30 s at 30 fps | 3,600 | 7 to 20 min | heavy (blur) |
| 60 s at 30 fps | 7,200 | 13 to 40 min | heavy (blur, over 30 s) |

B7 writes it as `frames × blur ÷ (3 to 9 frames per s) = <n> min`. Review passes run without blur and a 2D streamed
render of 30 s or less is a light job; `--blur`, `--scale 2`, `--gpu` and anything over 30 s of 1080p are heavy and
run one at a time under the lab lock. Renders stream to MP4: `--frames` folders stay off this machine (the guard
estimates 2.9 MB per 1080p PNG frame).
