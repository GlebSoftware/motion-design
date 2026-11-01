# Directed brief (one screen)

The fallback format for tiny jobs: a short loop, one micro-interaction, a tweak to a gallery piece. Anything with copy or facts, a video over 10 s, or a place on a site gets a full director prompt ([director-prompt.md](director-prompt.md)), usually written by the motion-director skill.

Fill every line before pressing enter. Write GOAL first (if you cannot say it in one sentence, nothing downstream will rescue it), then TIME, because every other number hangs off the frame count.

```
GOAL:   <what the viewer should feel or do, in one sentence>
OUTPUT: one self-contained HTML file, <engine + pinned version>, <W> x <H>
TIME:   <seconds> s x <fps> fps = <frames> frames. Loop: <yes/no>. <BPM> BPM (1 beat = <fps*60/BPM> frames)
LOOK:   ground <hex>, ink <hex>, ONE accent <hex> (where it appears); <font> <weight> <size> px <tracking> em per role;
        texture (grain %, vignette %)
MOTION: enter <cubic-bezier>, exit <cubic-bezier> (40% shorter), move <cubic-bezier>; springs at zeta <n> (<Hz>);
        stagger <ms>; content swaps <s> with <px> blur
SHOTS:  <t0> to <t1> s: <one hero move>, hands off by <cut / match cut / carried object>
        <t1> to <t2> s: ...
SOUND:  <none | synthesized cues | licensed SFX by measured peak>; hits <+1 frame | on the frame>
BANNED: <start from ban-list.md, plus anything specific>
QA:     stills at <named moments>; contact sheet; audit; then the full render
```
For 3D add:
```
MODEL:  units, dimensions, bevels, parts; what must never change (proportions, logo)
CAMERA: fov, elevation, orbit range, push-ins with time + ease; never parked
```

---

## Filled examples

Filled prompts live with the motion-director skill: [references/examples.md](../skills/motion-director/references/examples.md) holds a 30 s ad, an 8 s loop, a scroll hero, a micro-interaction set and a site-plus-film skeleton, all in the [director-prompt.md](director-prompt.md) format. Every gallery entry also keeps the prompt it was built from as `prompt.md`.

A brief gets the first build with the whole choreography; the review rounds finish it. Keep every follow-up with the work ([follow-ups.md](follow-ups.md)).
