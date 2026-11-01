# Sound

The feed plays video muted until someone taps, so the picture must work in silence first. Sound then doubles the impact: each hit confirms a visual event. The model cannot listen, so every sound decision is checked by measuring the decoded audio, never by ear.

## Contents
1. Two ways to score
2. The cue format (`window.MOTION_SCORE`)
3. Render, measure, mux
4. Mix numbers
5. Timing rules
6. Licensed music and SFX
7. Measuring like the lab did

---

## 1. Two ways to score

| | Synthesized in code | Licensed samples |
|---|---|---|
| When | No assets allowed, exact sync wanted, loops | The user has a sound library or music; realism matters |
| How | `window.MOTION_SCORE` cues → `lab/score.mjs` (Web Audio, offline, seeded) | Cues with `{ file }`, aligned so the sample's **measured peak** lands on the event |
| Strength | Frame-exact, zero downloads, seamless loops | Natural texture; the most copied community template prefers library SFX |

Both can mix in one score.

## 2. The cue format

Declared in the piece as data (no audio code in the piece):
```js
window.MOTION_SCORE = {
  bpm: 120,
  offsetFrames: 1,              // hits land this many frames after the picture (0 = on the frame)
  bed: {
    kick: [0, 2, 4, 6],         // beat numbers, or 'every' / 'bars'
    shaker: 'offbeats',         // or [0.5, 1.5, ...]
    pad: { chords: [['D3','A3','F#4'], ['B2','F#3','D4'], ['G2','D3','B3'], ['A2','E3','C#4']], level: -24 },  // one chord per bar
    level: -6,                  // bed trim, dB
  },
  cues: [
    { t: 1.0, sound: 'click' },
    { t: 2.0, sound: 'ting', note: 'A5' },
    { t: 3.0, sound: 'whoosh', length: 0.35 },   // swells peak AT t (they build before it)
    { t: 5.15, sound: 'riser', length: 0.85 },   // risers start at t and peak at t + length
    { t: 6.0, sound: 'pop', note: 'D5', gain: -4 },
    { t: 4.0, file: 'sfx/door.wav', gain: -3 },  // licensed sample, relative to the piece
  ],
};
```
Built-in sounds (`$LIB/kit/score.js`): `kick` (160→48 Hz glide + 3 ms knock), `click` (band-passed noise + 1.8 kHz body), `tick`, `blip`, `pop` (pitch drop to the note), `thock` (200 Hz + 70 Hz), `ting` (partials under 8 kHz), `whoosh` (rising band-pass sweep into t), `swish` (falling sweep), `riser` (noise + rising triangle), `shaker`. Use cue times from the same TOKENS/cue table that drives the picture, so picture and sound cannot drift apart.

## 3. Render, measure, mux

```bash
node "$LIB/lab/score.mjs" piece.html                 # -> out/piece/score.wav + a sync report
node "$LIB/lab/render.mjs" piece.html --blur 4
node "$LIB/lab/encode.mjs" out/piece --mp4 --audio out/piece/score.wav --loopcheck
```
- Loops are rendered twice and the second pass kept, so tails crossing the seam wrap into the start: no click, no gap.
- DC is removed, peaks are normalized to -1.5 dBFS; `encode.mjs` applies `loudnorm=I=-14:TP=-1:LRA=11` at mux.
- The sync report prints where each hit actually peaks against its target (cue + offset). Anything beyond ±2 ms gets flagged. Fix the cause (phase, attack, a coinciding bed hit) rather than nudging times.

## 4. Mix numbers

- Integrated loudness about -14 LUFS for web video (some use -16); true peak ≤ -1 dBTP measured **after** the AAC encode (it can lift peaks ~1 dB; limit the WAV to about -2.2 dBTP if needed).
- Every hit 3-6 dB over the bed (K-weighted, first 60 ms).
- Phone speakers play nothing under ~150 Hz: keep most energy between 200 Hz and 6 kHz; put bass an octave up if it carries the loudness; nothing important above 8 kHz.
- Narration 10-15 dB over music; duck music ~18 dB while speaking.
- Mono-safe: no essential content in stereo differences.

## 5. Timing rules

- Light beats sound: a sound before its picture feels wrong sooner than one slightly late. The article lands each hit 1 frame after its picture (`offsetFrames: 1`); strong community prompts land transients on the event frame and move the motion ~0.05 s earlier to anticipate the beat. Pick one per piece and measure.
- Tonal hits start in cosine phase with a ≤ 0.5 ms attack so the first waveform peak sits on the target sample. Waveshapers and sine-phase starts push peaks 4-11 ms late.
- No compressor on the master in Web Audio: Chrome's `DynamicsCompressorNode` adds ~6 ms of lookahead delay to everything.
- Bed on the beat grid (beats computed from the index), hits on the picture's cue table.
- Every sound matches a movement you can see; swells peak on the event they lead into.

## 6. Licensed music and SFX

- Confirm the license permits the use (CC0, royalty-free with commercial terms, or generated); log the source next to the piece.
- Place every sample so its measured peak lands on the event (`score.js` does this for `{ file }` cues).
- For a song: analyse BPM, first beat, bar heads and the drop first; place the drop on a planned beat (e.g. beat 8); calibrate the grid to the real kick hits; the nominal BPM drifts.
- Never use copyrighted songs from YouTube links. If no legal music exists, deliver the visual master and a cue sheet.
- Ask before spending on paid audio APIs (TTS, music generation).

## 7. Measuring like the lab did

The lab's three scored loops needed 0, 5 and 12 sound follow-ups, all from measurements:
- hits peaking 8-11 ms late (waveshaper, phase-0 sines) → cosine-phase buffers whose attack crest lands on the exact sample;
- uneven hit levels over the bed (+10 dB ting, -8 dB drips) → trim each to 3-6 dB over the bed;
- 80% of the energy under 60 Hz → move the bass up an octave, open the filters, raise the pad;
- the limiter taking 3.4 dB off one hit where every partial crested together → re-phase harmonics, lower the coinciding kick;
- 16 ms of AAC padding at the seam → keep the WAV as the loop master; 2 ms raised-cosine fades for the single-loop MP4.

Measure with ffmpeg: `ffmpeg -i score.wav -af ebur128=peak=true -f null -` (integrated LUFS, true peak), and `score.mjs`'s sync report for hit timing.
