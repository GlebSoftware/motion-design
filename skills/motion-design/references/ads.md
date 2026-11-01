# Ads: 30 and 60 s animated ads, cutdowns and aspects

The video production track for ads and short videos over 10 s. Input is a director prompt with `TYPE: video` and
`GENRE: ad-30 | ad-60` (format: `$LIB/prompts/director-prompt.md`). The piece is one self-contained HTML file under the
render contract; every cut and aspect is data inside it, so a 30 s master, its 15 s and 6 s cutdowns and its 9:16,
16:9 and 1:1 versions all come from the same code. Start from `$LIB/templates/ad-scenes` (SCENES, CUTS,
`LAYOUT[aspect]`, a caption layer, a `MOTION_SCORE` per cut and the `window.AD` QA helpers).

## Contents
1. The track in ten steps
2. Reading the director prompt
3. Ad structure: 30 s, 60 s, 15 s, 6 s
4. SCENES, DIRECT and CUTS as data
5. `LAYOUT[aspect]`, safe areas and the extent check
6. The hook
7. Captions
8. Voice-over
9. Music and the licensing log
10. Render: preview, segments, variants
11. Posters, sheets and the deliverable spec
12. Part C and the gallery

---

## 1. The track in ten steps

1. **Read the prompt** (section 2). Run `node "$LIB/lab/lint-director.mjs" <file>.director.md`; a missing ad number gets a
   default, a C2 row, and a place at the gate. Confirm canvas, fps, BPM and the master aspect before frame 1.
2. **Copy the template.** TOKENS from B2 and B3, SCENES from the B4 SHOTS table, CUTS from A3's deliverables,
   `LAYOUT[aspect]` per version from B6. Beat frames come from beat indices, so a BPM change retimes everything.
3. **Gate** (MODE GATED) on a greybox build: every scene laid out in the master aspect with final copy and the key
   poses held at the named frames; moves between poses may be linear, with no sound, grain or blur yet. Show the beat map
   (`probe.mjs ad.html --expr "AD.beatmap()"`, written into C1 as `| Scene | Beats | Frames | Hero event (f) | Copy (ID,
   frames, hold s / need s) |`; any difference from SHOTS is a C3 row) and the B9 named stills on one labeled sheet
   (`stills.mjs ad.html --named page --sheet-only`). Stop until Gleb approves.
4. **Build the 30 s (or 60 s) master.** Review 2 to 4 rounds: `audit`, `sheet --count 15`, 5 frames around each key beat,
   `graph` on the carrier, `onion` on the hero landing. Fix the 3 worst notes per round.
5. **Sound** (B5): synthesized from `MOTION_SCORE`, or the licensed track (sections 8 and 9).
6. **Checks:** safe-area extent per aspect (section 5), contrast read off the stills over moving grounds, a 2-sentence
   muted summary from the contact sheet that matches A2, `audit --flashes --copy`.
7. **Low-res pass** of the whole master, then the final, streamed, by scene segments (section 10).
8. **Cutdowns, then aspects, one at a time:** 9:16, then 16:9, then 1:1 (4:5 when asked). One browser, one agent.
9. **Per deliverable:** poster per aspect, contact sheet, the cut's `score.wav`, its cue sheet (`AD.beatmap().events`
   through `probe.mjs`, as JSON), `.srt` when there is speech (`AD.srt()`).
10. **Part C, then save** (section 12). The MP4s stay out of the gallery; the HTML is the master.

```bash
P=ad.html; Q="cut=30&aspect=9x16"
node "$LIB/lab/audit.mjs" $P --flashes --copy --query "$Q"             # each cut and aspect audits on its own
node "$LIB/lab/probe.mjs" $P --expr "AD.beatmap()" --query "$Q"          # the gate's beat map (C1)
node "$LIB/lab/stills.mjs" $P --named page --sheet-only --query "$Q"     # the gate's named stills
node "$LIB/lab/sheet.mjs" $P --count 15 --query "$Q"                     # one frame per bar at 120 BPM
node "$LIB/lab/stills.mjs" $P --frames 313,314,315,316,317 --sheet --query "$Q"   # 5 frames around beat 21
```

## 2. Reading the director prompt

Read in the order `director-prompt.md` section 7 gives: header, newest Revisions line, Part A, Part B, then Part C when
resuming.

| Prompt section | What the ad build takes from it |
|---|---|
| Header | GENRE (ad-30, ad-60), MODE (GATED stops at the gate) |
| A3 VIDEO table | master canvas, fps, duration and frames, clock (BPM, frames per beat), text safe areas, variants, deliverables |
| A4 Copy | L and D lines with IDs and shots; the builder adds and edits none of them |
| A5 Facts | proof numbers and claims (F rows only); EXCLUDED rows never appear |
| A6 Assets | logo file (never redrawn), music license row, VO source, fonts (Geist when there is no license file) |
| B4 SHOTS | the scene list: beats, hero move, on-screen IDs, handoff, sound |
| B5, B6 | sound mode, VO, captions, license; aspects as LAYOUT, cutdowns as scene lists, GIF pass |
| B7, B9 | render budget and BUDGET block; gate stills, checks, acceptance |

**Numbers every ad prompt carries.** Duration and frames per cut; BPM and frames per beat; hook end frame;
product-visible frame (3 s or earlier for a performance ad: f 90 at 30 fps); CTA start frame; end-card duration (2 s or
more; 3 s or more at 60 s); words per shot (7 or fewer) and per cut; VO word count; safe-area pixels per aspect; caption
tokens; contrast ratio per text and ground pair; loudness; cutdown scene lists; render budget. A missing one is filled
from this file, logged in C2 and shown at the gate.

## 3. Ad structure: 30 s, 60 s, 15 s, 6 s

At 30 fps and 120 BPM a beat is 15 frames and a bar 60; section boundaries sit on bar heads. About 1 idea per 1 to 1.5 s.

**30 s** (900 frames, 60 beats, 15 bars)

| Section | Seconds | Frames | Beats | What happens | Copy |
|---|---|---|---|---|---|
| HOOK | 0 to 2 | 0 to 59 | 0 to 3 | frame 0 composed, motion by f 3 to 6, one pattern interrupt | ≤ 5 words or none |
| PROBLEM | 2 to 6 | 60 to 179 | 4 to 11 | one concrete pain, shown; the carrier enters | ≤ 7 |
| MECHANISM | 6 to 18 | 180 to 539 | 12 to 35 | 3 steps × 4 s; each transition demonstrates a feature | ≤ 5 per step |
| PROOF | 18 to 24 | 540 to 719 | 36 to 47 | an F-row number, a real quote, or a demonstration; last 2 beats calm | ≤ 7 |
| CTA | 24 to 26 | 720 to 779 | 48 to 51 | the action is visibly taken (tap or click on the CTA) | locked CTA, 2 to 4 words |
| END CARD | 26 to 30 | 780 to 899 | 52 to 59 | logo + CTA + URL, still for ≥ 2 s with a 1 to 1.5 percent push | ≤ 8 in total |

**60 s** (1800 frames, 120 beats, 30 bars): HOOK 0 to 2 s (f 0 to 59) · PROMISE 2 to 4 (60 to 119) · PROBLEM AND STAKES
4 to 12 (120 to 359) · MECHANISM 12 to 34 (360 to 1019; a re-hook near 24 s, f 720, bar 13) · PROOF 34 to 44 (1020 to
1319) · CALM BEAT + OFFER 44 to 50 (1320 to 1499) · CTA 50 to 54 (1500 to 1619) · END CARD 54 to 60 (1620 to 1799, held
3 s or more).

**Cutdowns are their own scene lists.** Every cut keeps HOOK, CTA and END CARD. Sections drop in this order: the second
proof, the problem, mechanism steps 3 and 2. Copy is re-budgeted per cut and sound re-rendered per cut.

| Cut | Scenes |
|---|---|
| 15 s (450 f, 30 beats: 7.5 bars, the half bar ending on the end card) | HOOK 0 to 2 (f 0 to 59) · one MECHANISM step 2 to 8 (60 to 239) · PROOF 8 to 10 (240 to 299) · CTA 10 to 12 (300 to 359) · END 12 to 15 (360 to 449) |
| 6 s bumper (180 f, 12 beats; YouTube bumpers stop at 6 s) | PRODUCT MOMENT as the hook 0 to 2 (0 to 59) · ONE CLAIM ≤ 5 words 2 to 4 (60 to 119) · LOGO + CTA 4 to 6 (120 to 179); about 10 words on screen in total |

At 128 BPM a 30 s ad is exactly 16 bars, at 14.0625 frames per beat: compute every beat frame as `round(n × 14.0625)`.
Adding a rounded 14 per beat drifts 2 frames by beat 32.

**Brand ad** (when A2 asks for a feeling over a tap): one idea, the brand at the end and never earlier, then the logo and
URL held in silence.

## 4. SCENES, DIRECT and CUTS as data

This is the structure `$LIB/templates/ad-scenes` ships; edit it in place. A scene knows its own beats and draws itself
from scene-local time; it never knows which cut it is in. A cut is its own re-directed scene list. Scene starts are a
running sum of whole beats, and every frame comes from `beatF(beat index)`, so no rounding accumulates.

```js
// ---------------------------------------------------------------- TOKENS (from B2 and B3; all numbers live here)
const BPM = 120, FPS = 30;
const SPB = 60 / BPM;                                  // seconds per beat
const beatT = (b) => b * SPB;                          // beat index -> seconds
const beatF = (b) => Math.round(b * SPB * FPS);        // beat index -> frame: frames always come from here

// ---------------------------------------------------------------- SCENES (from B4 SHOTS; master beats)
const SCENES = [
  { id: 'HOOK',    section: 'HOOK',     start: 0,  end: 4,  copy: ['D1'], hero: 'six task chips already drifting' },
  // ... PROBLEM, STEP1 to STEP3, PROOF, CTA
  { id: 'END',     section: 'END CARD', start: 52, end: 60, copy: ['L2', 'L1', 'L3'], hero: 'the pill docks under the wordmark' },
];

// ---------------------------------------------------------------- DIRECT (one pure function per scene)
// draw(b, len, S, st, T): b = scene-local beat, len = the beats this cut gives it (+ from), S = story state on entry,
// st = the frame state to fill, T = cut time in seconds (drift that must stay continuous across scenes).
// cues(len, S) -> [[beat, sound, extra]] for MOTION_SCORE, from the same timings as the picture.
const DIRECT = {
  HOOK: {
    needs: { where: 'chips', order: 'A', checked: 0 },   // the story state it draws when it opens a cut
    accepts: ['chips'],                                    // what it can follow (a wrong order warns in the console)
    exit: () => ({}),                                      // what it leaves for the next scene
    draw(b, len, S, st, T) { chipsAt(st, T); },
    cues: () => [[0, 'pop', { note: 'D5' }], [1, 'tick'], [2, 'tick']],
  },
  // ... one entry per SCENES id; kick: true adds the scene's beats to the kick bed
};

// ---------------------------------------------------------------- CUTS (from A3 deliverables)
// { id, beats (default: the scene's master length), from (start this many beats into the scene: mid-action hooks) }
const CUTS = {
  30: [{ id: 'HOOK' }, { id: 'PROBLEM' }, { id: 'STEP1' }, { id: 'STEP2' }, { id: 'STEP3' }, { id: 'PROOF' }, { id: 'CTA' }, { id: 'END' }],
  15: [{ id: 'HOOK' }, { id: 'STEP1' }, { id: 'STEP2', beats: 4 }, { id: 'PROOF', beats: 4 }, { id: 'CTA' }, { id: 'END', beats: 6 }],
  6:  [{ id: 'STEP2', beats: 4, from: 1 }, { id: 'PROOF', beats: 4 }, { id: 'END', beats: 4 }],
};
```

`buildTimeline(cut)` walks the cut's list, carries the story state `S` from each scene's `exit` into the next, and gives
every scene `at` (its first beat in the cut), `beats`, `from` and `len`. `renderAt(t)` finds the scene at `t / SPB`,
calls its `draw` with the scene-local beat, then paints the caption and the camera. A scene a cut shortens re-times its
own events to `len` (see `sortTiming`, `tapTiming` and `proofTiming`), which is what "re-directed" means here: a 15 s cut
is never the 30 s with frames cut out.

`MOTION_SCORE` is built per cut from every scene's `cues`, so each cut has its own score. `CAPTIONS` give word beats
scene-locally (section 7); `NAMED` lists the gate's stills as `{ id, scene, b, should }`, resolved per cut.

The template has one product in one linear story and a whole-cut push for a camera. A brief with a follow cam, a pull
back to two devices or several objects that hand state across scenes needs a camera layer and an event list compiled per
cut; budget that rewrite at the gate (a C2 row) and keep the DIRECT shape for everything else.

| URL key | Effect | Read by |
|---|---|---|
| `?cut=30\|15\|6` | picks the scene list; `MOTION.duration` follows | every lab tool through `--query` |
| `?aspect=9x16\|16x9\|1x1\|4x5` | picks `LAYOUT[aspect]`; `MOTION.width/height` follow | same |
| `?safe=1` | draws the text safe box (S toggles it in preview) | `stills --query` |
| `?gif=1` | drops the grain | GIF pass |

Every lab tool takes `--query`, so each cut and aspect is audited, scored, graphed and shot on its own:
`audit.mjs ad.html --query "cut=15&aspect=9x16"`, and `score.mjs ad.html --query "cut=15"` writes that cut's score to
`out/ad/cut-15/score.wav`. In render mode the stage scales to the viewport, so `--size 540x960` renders the same
composition smaller (section 10).

**The page reports on itself** through `window.AD`, and `probe.mjs` reads it from the lab (a light job):

| Call | Returns | From the lab |
|---|---|---|
| `AD.timeline` | each scene's beats, frames, `from` and entry state for this cut | `probe.mjs ad.html --expr "AD.timeline" --query "cut=15"` |
| `AD.beatmap()` | scenes, sound events (beat, frame, sound) and caption holds (frames on screen, hold against need) | `--expr "AD.beatmap()"`: the gate's beat map; its `.events` is the cue sheet |
| `AD.named()` | this cut's `NAMED` rows in the stills.json shape | `stills.mjs ad.html --named page` |
| `AD.extent()` | copy whose ink leaves the safe area at the current frame | `probe.mjs ... --expr "AD.extent()" --named page` (section 5) |
| `AD.srt()` | captions as `.srt` for this cut | `--expr "AD.srt()"` |

**Segment ranges** come from `AD.timeline`: each scene's `frames` is the `--from` and `--to` pair for its segment.

## 5. `LAYOUT[aspect]`, safe areas and the extent check

Each aspect is a recomposition: positions, scales and type sizes live in `LAYOUT[aspect]`, motion lives in the scene
code, and a new version is a new LAYOUT block. A crop of the 16:9 master loses the copy and shrinks the UI below reading
size.

| Aspect | Canvas | Use | Text, logo and CTA stay inside | Staging |
|---|---|---|---|---|
| 9:16 | 1080x1920 | Reels, TikTok, Shorts, Stories | x 90 to 950, y 250 to 1280 (platform UI covers the top 250 px, the bottom 640 px and the right 130 px) | vertical stack, hero in the middle band |
| 4:5 | 1080x1350 | feed ads | 90 px margins | headline above a centered hero |
| 1:1 | 1080x1080 | X, feeds | 150 px sides, 90 px top and bottom | centered hero |
| 16:9 | 1920x1080 | YouTube, X, decks | 150 px sides, 90 px top and bottom | copy in the left third, horizontal staging |

The 9:16 box is a working approximation of current platform UI. Check the platform's own spec before a paid placement and
update `LAYOUT` when it differs.

```js
// safe = [x0, y0, x1, y1]: text, wordmark and CTA stay inside; picture may run past it.
const LAYOUT = {
  '9x16': { w: 1080, h: 1920, safe: [90, 250, 950, 1280],
            cap: { x: 90, y: 300, w: 860, size: 92 }, card: { x: 100, y: 560, w: 820, k: 1 },
            field: [90, 560, 950, 1260], cta: { cx: 520, cy: 800 }, end: { x: 90, y: 590, size: 132, pillY: 790, urlY: 940 } },
  '16x9': { w: 1920, h: 1080, safe: [150, 90, 1770, 990],
            cap: { x: 150, y: 380, w: 640, size: 88 }, card: { x: 900, y: 194, w: 800, k: 1 },
            field: [880, 150, 1770, 930], cta: { cx: 1300, cy: 540 }, end: { x: 150, y: 330, size: 132, pillY: 530, urlY: 680 } },
  // '1x1' and '4x5' follow the same shape
};
```

`cap` places the caption block, `card` the product (`k` scales it), `field` the box loose objects scatter in, `cta` the
pill's center and `end` the end card. A piece with another product adds its own keys; the rule is one block per aspect and
no motion in it.

- **Type is sized to the short side.** Reading text 64 px or more at a 1080 short side; UI text inside a full-screen phone
  mock 40 px or more. Measure in the real font (`__ready` after `document.fonts.ready`).
- **Fill the device.** A phone or card mock shows content over 70 percent or more of its visible screen; size rows and
  type up, or crop the device at the frame edge, before leaving half a screen empty.
- **Keep the hero in the 9:16-safe center even in a 16:9 master,** so the vertical recompose stays cheap.
- **Phone poses are the base of 9:16.** In a dual-mode piece the phone tier's composition is where the 9:16 starts.

**The extent check.** `AD.extent()` lists every visible copy element (caption, pill label, wordmark, URL, row labels and
tags) whose ink leaves the safe area at the current frame, as `{ what, overBy: { left, top, right, bottom } }` in canvas
px. It measures the glyphs: a Range rect is the font's content box, which at line-height 1.0 sits about 14 px above a 96 px
headline's ink, so the method trims that inset with the canvas text metrics. Overruns of 2 px or less are anti-aliasing
and are ignored. Run it at every named still in every aspect:

```bash
for A in 9x16 16x9 1x1; do
  node "$LIB/lab/probe.mjs" ad.html --expr "AD.extent()" --named page --query "cut=30&aspect=$A" --out out/ad-extent
done
```

Pass: every row prints `[]`. For the eye, shoot the same moments with the box drawn:
`stills.mjs ad.html --named page --sheet-only --query "cut=30&aspect=$A&safe=1"`. C5 line:
`safe-area extent: 9x16 0 over · 16x9 0 over · 1x1 0 over`.

## 6. The hook

- Frame 0 is a finished composition and motion starts by frame 3 to 6. No fade from black, no logo intro: viewers decide
  in the first second.
- Hook text is on screen at frame 0 or lands by frame 6, so it meets the hold rule inside 2 s (5 words need 2.0 s).
- The hook has its own sound (a tick, a pop), so the first sound-on second lands too.
- The product is visible by 3 s in a performance ad, as the product in action.
- SHOTS names one hook type:

| Hook type | Frame 0 shows |
|---|---|
| Mid-action | something already moving |
| Bold line | 5 words or fewer from an L or D line |
| Wrong-looking object | a pattern interrupt |
| Result first | the "after" before the "before" |
| A number | an F row with its source |

## 7. Captions

With speech, captions are burned in: most feed autoplay is muted, and the story has to read without sound. Without
speech the on-screen copy carries the argument and needs no captions.

| Rule | Value |
|---|---|
| Words per caption | 7 or fewer, one idea, line breaks placed by hand |
| Layers | one text layer at a time: a caption never shares the screen with other copy |
| Highlight | each word goes from `CAP.dim` to `CAP.ink` over 0.2 s from its timestamp |
| Tokens (B2) | font, weight, size per aspect (`L.type.cap`), max width inside the safe box, position, plate if needed |
| Contrast | ≥ 4.5:1 on every frame for both `CAP.dim` and `CAP.ink`, over moving grounds too |
| Text | from the script (A4 or the VO lines); the transcript supplies times only |
| Timing without VO | `ad-scenes` `CAPTIONS` rows give each word's beat inside its scene; a VO's word timestamps replace them 1:1 |

```js
// WORDS: from the VO timestamps (section 8): [{ w: "Add", s: 6.12, e: 6.38 }, ...]
// CAPTIONS: word-index ranges with hand-placed lines: [{ id: "V1", words: [0, 5], lines: [[0, 2], [3, 5]] }, ...]
function drawCaptions(t, L) {
  const c = CAPTIONS.find((c) => t >= WORDS[c.words[0]].s - CAP.lead && t < WORDS[c.words[1]].e + CAP.tail);
  capEl.hidden = !c;
  if (!c) return;
  renderLines(capEl, c, L);                                      // spans per word, sized from L.type.cap
  for (let i = c.words[0]; i <= c.words[1]; i++) {
    const k = clamp((t - WORDS[i].s) / 0.2, 0, 1);
    wordEl(i).style.color = mixHex(CAP.dim, CAP.ink, k);        // rgb lerp per frame: deterministic
  }
}
```

**`.srt` sidecar** for platforms with closed captions (YouTube, LinkedIn, Meta), written from the same data:

```js
// node make-srt.mjs words-30.json captions-30.json > deliverables/ad/ad-30.srt
import { readFileSync } from 'node:fs';
const W = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const C = JSON.parse(readFileSync(process.argv[3], 'utf8'));
const ts = (x) => new Date(Math.round(x * 1000)).toISOString().slice(11, 23).replace('.', ',');
console.log(C.map((c, i) => [i + 1, `${ts(W[c.words[0]].s)} --> ${ts(W[c.words[1]].e)}`,
  ...c.lines.map(([a, b]) => W.slice(a, b + 1).map((x) => x.w).join(' ')), ''].join('\n')).join('\n'));
```

## 8. Voice-over

**Word budget** at about 2.4 words per second, with 1 s of silence at the head and 2 s at the tail (6 s: 0.5 s and 1 s):

| Cut | 6 s | 15 s | 30 s | 60 s |
|---|---|---|---|---|
| VO words | about 11 | about 29 | about 65 | about 137 |

Recount the script's words; an overrun is a C3 row for Gleb (the script is A4 copy).

**Who voices it** (A6): Gleb's recording, TTS, or none. Paid TTS needs Gleb's yes in chat before the first call: name the
service, the character count and the cost.

**Word timestamps** go into `words-<cut>.json` as `[{ "w": "Add", "s": 6.12, "e": 6.38 }]`.

```python
# Gleb's recording: faster-whisper, local. First use needs `pip install faster-whisper` and a 0.15 to 0.5 GB model
# download (base or small): ask Gleb before installing, and check the disk floor first.
from faster_whisper import WhisperModel
m = WhisperModel("small.en", device="cpu", compute_type="int8")
segments, _ = m.transcribe("vo-30.wav", word_timestamps=True)
words = [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)} for s in segments for w in s.words]
```

```js
// TTS with ElevenLabs POST /v1/text-to-speech/{voice_id}/with-timestamps (paid: ask first).
// The response carries audio_base64 and a character alignment; group characters into words:
const { characters: ch, character_start_times_seconds: s, character_end_times_seconds: e } = res.alignment;
const words = []; let cur = null;
ch.forEach((c, i) => {
  if (/\s/.test(c)) { cur = null; return; }
  if (!cur) words.push(cur = { w: '', s: s[i], e: e[i] });
  cur.w += c; cur.e = e[i];
});
```

Check that the word count matches the script before using the times; a mismatch means the transcript split or merged a
word, and the caption text still comes from the script.

**Timestamps drive captions and cuts.** A shot change goes on the first beat at least 0.15 s after a phrase's last word
ends. When that beat falls inside the next phrase, move the whole next phrase later by up to one beat, or cut words. When
the narrator pauses, the picture keeps moving (holds carry their push).

**Mix.** Narrator 10 to 15 dB over the music, music ducked about 18 dB while speaking, then `encode.mjs --audio`
normalizes the whole mix to -14 LUFS and -1 dBTP after AAC.

```bash
FF="$LIB/lab/node_modules/ffmpeg-static/ffmpeg.exe"
"$FF" -i out/ad/cut-30/score.wav -af ebur128 -f null - 2>&1 | grep "I:" | tail -1   # bed loudness (the summary line)
"$FF" -i vo-30.wav -af ebur128 -f null - 2>&1 | grep "I:" | tail -1             # VO loudness; set the bed volume for a 10 to 15 LU gap
"$FF" -i out/ad/cut-30/score.wav -i vo-30.wav -filter_complex \
  "[1:a]adelay=1000|1000,asplit[vo][key];[0:a]volume=-3dB[b];[b][key]sidechaincompress=threshold=0.02:ratio=20:attack=15:release=300[bed];[bed][vo]amix=inputs=2:normalize=0[a]" \
  -map "[a]" -ar 48000 out/ad/mix-30.wav
```

`adelay` places the VO at its 1 s head. Measure the duck: short-term loudness of the bed inside a VO phrase against
outside it differs by about 18 dB when the duck is right; raise `ratio` or lower `threshold` when it falls short.

## 9. Music and the licensing log

| Option, safest first | Notes |
|---|---|
| 1. Synthesized score (`score.mjs`) | original and frame-exact; holds up at 30 s and thins out over 60 s |
| 2. Gleb's licensed track | the license names paid advertising on the target platforms; a royalty-free license without that clause leaves the ad organic-only |
| 3. CC0 | attribution optional; log the source |
| 4. A platform's commercial library | cleared on that platform only |
| 5. No music | the visual master plus the cue sheet (`AD.beatmap().events`) |

**60 s ads ask Gleb for a licensed track by default** (A7 carries the question, with "synthesized score" as the default if
unanswered). Without one, deliver the synthesized `score.wav` and the cue sheet (`AD.beatmap().events`, every event with
its beat and frame; `MOTION_SCORE` in the source holds the same cues) so a track can replace it later. Tracks
ripped from YouTube or commercial songs without a license never go in.

**The licensing log** lives in A6 (the director's row) and PROCESS.md (what the builder measured):

| Field | Example |
|---|---|
| Source and license | library name, track title, license name and URL |
| Covers paid ads on | Reels, TikTok, YouTube (or "organic only") |
| Attribution | required text, or none |
| BPM, first beat, drop | 118 BPM, first downbeat 0.412 s, drop at bar 9 |
| Edits supplied | 15/30/60 s edits or stems, with bar heads |

**Fitting the picture to a track.** Read BPM from the license page, then measure the kick peaks in 10 ms windows and fit
the first downbeat and the grid to them; place the drop on a planned beat (beat 8 is a strong default).

```bash
"$FF" -i track.wav -af "lowpass=f=120,asetnsamples=480,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.Peak_level:file=kick.txt" -f null -
```

`kick.txt` lists `pts_time` and peak level per 10 ms window (at 48 kHz); local maxima above the bed are kicks. Set
`MOTION_SCORE.bpm` and an `offset` for the first downbeat so every beat frame is computed from the real grid. Licensed
cues inside a score are `{ file }` cues aligned by their measured peak (`references/sound.md` section 6).

**A licensed track never goes into the public gallery:** music licenses forbid redistribution unless they say otherwise. The
gallery keeps the synthesized `score.wav`, the cue sheet and the license row.

## 10. Render: preview, segments, variants

**Preview.** A low-res pass of the whole master at the final fps, with sound, for Gleb to watch for timing:

```bash
node "$LIB/lab/score.mjs" ad.html --query "cut=30"                       # -> out/ad/cut-30/score.wav
node "$LIB/lab/render.mjs" ad.html --size 540x960 --query "cut=30&aspect=9x16" --audio out/ad/cut-30/score.wav --out out/ad-preview
```

**Final, by scene segments.** Each segment is a small MP4; a fix re-renders only its scene. `--to` is inclusive.

```bash
node "$LIB/lab/status.mjs" --class heavy        # finals with --blur are heavy: 0 green, 1 amber, 2 red
P=ad.html; Q="cut=30&aspect=9x16"; O=out/ad-30-9x16
node "$LIB/lab/render.mjs" $P --query "$Q" --out $O --blur 4 --from 0   --to 59     # hook
node "$LIB/lab/render.mjs" $P --query "$Q" --out $O --blur 4 --from 60  --to 179    # problem
# ... one call per scene, ranges from AD.timeline (section 4)
node "$LIB/lab/encode.mjs" $O --concat --audio out/ad/cut-30/score.wav              # join, then mux at -14 LUFS / -1 dBTP
```

- When scene boundaries move, delete the old `seg_*.mp4` files first: `--concat` joins every segment in the folder in
  name order.
- Motion blur goes on finals only. Counters and static text read frame time (`Math.floor(t * fps) / fps`) so they stay
  sharp under blur.
- `render.mjs` prints an ETA; run long finals in the background and keep reviewing from sheets.

**Variants, one at a time.** Cutdowns from CUTS, then aspects: 9:16, 16:9, 1:1. Each is a heavy step with its own
preflight; one browser and one agent render them in sequence.

```bash
for V in "15 9x16" "6 9x16" "30 16x9" "30 1x1"; do
  set -- $V
  node "$LIB/lab/status.mjs" --class heavy; [ $? -ge 2 ] && break   # red stops the loop; amber runs alone, noted in C7
  node "$LIB/lab/render.mjs" ad.html --query "cut=$1&aspect=$2" --out out/ad-$1-$2 --audio out/ad/cut-$1/score.wav
done
```

Variants count as heavy even without blur: a run of renders holds the browser and ffmpeg for minutes each, back to back.
Render any variant longer than 30 s by segments.

**Render budget** (3 to 9 captures per second at 1080p; 1080x1920 costs the same as 1920x1080):

| Job | Captures | Time |
|---|---|---|
| 30 s master, no blur | 900 | 2 to 5 min |
| 30 s master, `--blur 4` | 3,600 | 7 to 20 min |
| 60 s master, `--blur 4` | 7,200 | 13 to 40 min |
| 15 s and 6 s cuts, no blur | 630 | 1 to 4 min |

## 11. Posters, sheets and the deliverable spec

**Posters per aspect** at `MOTION.poster` (the end card or the best product frame), as JPEG covers:

```bash
FF="$LIB/lab/node_modules/ffmpeg-static/ffmpeg.exe"
mkdir -p deliverables/ad
for A in 9x16 16x9 1x1; do
  node "$LIB/lab/stills.mjs" ad.html --t 28 --query "cut=30&aspect=$A" --out out/ad-posters/$A
  # a --query run lands in a folder named after the query: stills/cut-30-aspect-9x16/f0840_t28.000.png
  "$FF" -y -i out/ad-posters/$A/stills/cut-30-aspect-$A/f*_t28.000.png -q:v 2 deliverables/ad/poster-$A.jpg
done
```

**Contact sheet per cut:** `sheet.mjs ad.html --count 15 --query "cut=30&aspect=9x16"` (one frame per bar for the 30 s;
`--count 8` for the 15 s, `--count 6` for the 6 s).

**Deliverables** move from `out/` into `deliverables/<slug>/` beside the piece, because `clean.mjs` treats render folders
in `out/` as regenerable. `render.mjs` and `encode.mjs` always write `anim.mp4`, so the deliverable name comes with the
move: `cp out/ad-30-9x16/anim.mp4 deliverables/ad/<slug>-30-9x16.mp4`. A standalone ad lives in the project's `qa/`
folder or in `$LIB/out/<slug>/` (gitignored; `clean.mjs` keeps a folder that holds `index.html`). Lab output lands in
`<piece dir>/out/<piece>/` unless `--out` names it, so the commands above pass `--out` to keep the paths short.

| File | Canvas | Frames at 30 fps | Video | Audio |
|---|---|---|---|---|
| `<slug>-30-9x16.mp4` (master) | 1080x1920 | 900 | H.264 High, yuv420p, faststart | AAC 48 kHz, -14 LUFS, ≤ -1 dBTP after encode |
| `<slug>-15-9x16.mp4` | 1080x1920 | 450 | same | same |
| `<slug>-06-9x16.mp4` | 1080x1920 | 180 | same | same |
| `<slug>-30-16x9.mp4` | 1920x1080 | 900 | same | same |
| `<slug>-30-1x1.mp4` | 1080x1080 | 900 | same | same |
| `<slug>-30-4x5.mp4` (when asked) | 1080x1350 | 900 | same | same |
| `<slug>-<cut>.srt` | sidecar | | | when there is speech |
| `poster-<aspect>.jpg` | per aspect | | | |
| `score-<cut>.wav` (renamed from `out/ad/cut-<cut>/score.wav`), `cue-sheet-<cut>.json` | per cut | | | cue sheet: `AD.beatmap().events` (scene, beat, frame, sound) |

Platform limits worth checking at delivery: X takes up to 1920x1080 at up to 60 fps and 140 s without Premium; GIFs for
X stay at 15 MB, 1280x1080 and 350 frames or less; YouTube bumpers stop at 6 s. Measure loudness on the final file:
`"$FF" -i deliverables/ad/<slug>-30-9x16.mp4 -af ebur128=peak=true -f null -`.

## 12. Part C and the gallery

What an ad writes into Part C (`director-prompt.md` section 8):

| Line | Ad content |
|---|---|
| C2 | defaults filled for missing ad numbers; the measured track grid; VO timing changes |
| C3 | SHOTS or SCENES changes; any copy or VO overrun (Needs Gleb) |
| C4 | each round: sheet path, still IDs, frame notes ("f 315: landing squash peaks 2 f late") |
| C5 | audit lines; flashes per second; safe-area extent per aspect; contrast pairs read off stills; muted summary; loudness and true peak per file; caption word counts |
| C6 | the deliverables table with sizes |
| C7 | `status.mjs` before and after; the heaviest render and its time; guard refusals; cleanup |

**Save** after the PII scan (pushed by default when it is clean; any hit, or Gleb saying no, keeps it local):

```bash
node "$LIB/lab/save-piece.mjs" ad.html --title "Stackd 30 s ad" --kind video \
  --prompt "$LIB/prompts/directed/2026-11-01-stackd-30s-ad.director.md" --process PROCESS.md \
  --engine seek --tags "ad,30s,9x16,cutdowns" --also deliverables/ad/score-30.wav,deliverables/ad/cue-sheet-30.json \
  --stills <sheet.jpg> --push
```

The gallery gets the HTML (every cut and aspect inside it), the prompt with Part C, PROCESS.md (the exact render and
segment commands, how to change copy, colors and timing through TOKENS and SCENES), the synthesized score and the cue
sheet. MP4s, licensed tracks, Gleb's voice recordings and client names or figures stay out: the repo is public.
