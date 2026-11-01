# Follow-ups that work

Pick one or two per round. Pasting all of them at once turns a fix into a rewrite. Each points at frames.

```
Render stills at frames 0, 24, 48, 72 and 96. Describe each in one sentence as a viewer would. Does that match the shot list? Fix what does not.
Make a contact sheet of every 12th frame. Mark every frame where two things move at once, then fix the hierarchy.
Onion-skin frames 24 to 47 at 25% opacity. Spacing should tighten near the keys. Adjust the easing until it does.
Plot the hero's x position and scale per frame. Show me where the motion is linear or stops dead, then fix it with our tokens.
Review this like a senior motion designer: 10 notes ordered by impact, each with a frame number and the exact code change. Apply the top 5.
Show me 5 stills (open, key change, payoff, hold, last frame), critique them like a harsh motion director, fix the 3 worst problems, then render.
It is too busy. Remove 30% of the motion and keep only the moves that guide the eye.
The ending is abrupt. Add a 36-frame hold with a 2% push, then let it settle on a spring at damping ratio 0.8.
The fix at frame 84 did not hold. Render frames 83 and 85 side by side and list every difference. Find the line of code that causes it, fix only that line, then render both frames again.
Check 5 frames around every beat. Anything that lands late gets moved to land on its beat.
Scan the frame-to-frame differences for single-frame spikes 3x their neighbours and fix each pop.
```

## When a note arrives as a feeling, translate it before sending

| Note | Send this |
|---|---|
| Make it pop | Scale 1.0 to 1.08 to 1.0 over 6 frames, peak on the beat. |
| Make it feel premium | Ease-out-quint on entrances, springs at damping ratio 0.8, no overshoot on text, camera at half speed. |
| It drags | Shorten each hold by 12 frames (one beat at 120 BPM, 24 fps) so every cut stays on the grid. |
| It feels busy | One hero move at a time; everything else starts 150 ms later at 60% of its travel. |
| It looks like AI | List the defaults it used by name, ban each one, and render again. |
| It's a slideshow | Add one connecting element; every transition is caused by an object that carries the next shot in. |
| Too fast and bumpy | Half the camera speed; holds with a slow push; fewer events per beat after the first 16. |
| It feels robotic | Replace linear moves with eases; add 2-6 frame overlaps and follow-through on the parts. |

## Receipts

Count your follow-ups and keep every prompt with the work (the director prompt's `# Receipts` section, saved as the gallery entry's prompt.md; director-prompt.md section 8). "One prompt" makes people suspicious; receipts convince them, and they are how the next piece starts ahead.
