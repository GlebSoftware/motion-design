# Director template (XML)

The structure behind the most reused Opus 5.5 motion prompt (twoclipping-402193, ~19 copies; see `exemplars/`). Use it for long pieces or when handing a piece to another agent. Replace every `<…>`.

```xml
<inputs>
Ask me for: <the 3-6 things only I know: e.g. 8-12 UI states, brand colors or "black and white + one accent",
a royalty-free song around 120 BPM, the exact headline copy>.
If I skip any, use the defaults: <defaults for each>.
</inputs>

<direction>
<One paragraph.> <Concept in one line.> <Canvas color, component colors, ONE accent, font per role with size and
tracking.> <Motion feel: springs everywhere, overshoot under 2%; or eased tweens with named curves.>
<Camera rule: zooms so each state fills the frame / locked / slow 1.03-1.07 push on every scene.>
<Continuity rule: one element, never cut; content swaps with a short blur.> The last frame is the first frame, so it loops.
Banned: <bouncy easing, particle bursts, glows, gradients on UI chrome, mismatched icon strokes, dead time,
crossfades, anything that looks like a template, + your own>.
</direction>

<structure>
<BPM> BPM, <bars> bars = <beats> beats = <seconds> s, something happens on every beat.
<State 1> → <state 2> → <state 3> → ... → back to <state 1>.
<or beat-indexed: "Beats 1-4: ...", "Beats 5-8: ...">
</structure>

<build>
1. One HTML file, <W>x<H>, <fps> fps. Every style is computed from time inside seek(t): no CSS transitions, no timers,
   no state carried between frames. window.MOTION declares size, fps, duration, loop.
2. Springs are closed-form step responses. A value that changes target many times is the sum of one spring per change,
   so it stays a pure function of time.
3. <Special technique: e.g. "the tab indicator's two edges ride different springs, so the leading edge stretches ahead">
4. <Interaction: e.g. "drags: while held the value follows the cursor; on release a spring starts from the release
   position and velocity">
5. Cursor: real clicks and drags, aimed where the target will be when it lands, under 65 px per frame.
6. Render with Playwright: <4> subframes per frame blended with ffmpeg tmix for motion blur at <fps> fps.
7. Sound: <every UI sound placed by its measured peak / synthesized cues>, mix at -14 LUFS, -1 dBTP.
8. Export MP4 (H.264 High, yuv420p, CRF 18, faststart) and a 1200 px GIF at 25 fps.
</build>

<gotchas>
<3-5 failures already learned, e.g.:>
Counters read the frame's time, not the subframe's, or the digits smear.
Text inside a morphing shape needs its own clip and separate enter/exit timing.
Loop the cursor with t mod T and match its velocity at the wrap, not just its position.
Never set will-change on camera-scaled elements: it blurs the text.
</gotchas>

<start>
Ask me for the inputs, then show me the state list on the beat grid and <4-6> named stills
(<open>, <key change>, <payoff>, <last frame>) before you write the full film.
</start>
```

Variants worth knowing (all in `exemplars/`): `<persistent_player>` as its own block for a connecting element (brainextends-606193); ALL-CAPS sections with a CENTRAL VISUAL RULE and QUALITY GATE (gdgtify-929495); a ruled long brief with SOURCE OF TRUTH paths and a self-rejection quality bar (daniel-haida-636937); the compact one-paragraph form (notdwd-766641).
