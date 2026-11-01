# Ban list (living)

Start every brief's BANNED line (a director prompt's B8) from this list. After each first render, name what the model used anyway and add it under "Learned" with the date and piece. A general line like "avoid a generic AI look" swaps one default for another; naming the exact pattern is what works.

Every line carries a tag. **(hard)** covers legal, safety, disclosure, brand and truth: nobody overrides it. **(default)** covers taste: Gleb lifts one for a piece with a dated revision in that piece's director prompt, because a taste ban that fits one piece can block the next. A piece's own EXCLUDED facts are (hard) bans and are repeated by name in its B8.

## Baseline

- (default) purple or blue gradients; gradients on UI chrome
- (default) glow, lens flares, neon
- (default) bloom, unless the prompt states it as a budget on named elements (threshold and intensity written in B2 or PERF, for example threshold 0.9, intensity 0.6, data points only)
- (default) floating particles as decoration, particle bursts (particles that form the subject are allowed)
- (default) everything fading in at once; fade-and-slide-up on every element
- (default) symmetric centered title-card stacks (one centered hero is fine)
- (default) text that moves while it is being read
- (default) crossfades between unrelated scenes; hard cuts with no reason
- (default) bouncy or elastic easing on text and UI chrome
- (default) camera shake (except as scaled impact feedback); camera zooms into tiny points
- (default) spinning logos, generic spinning turntables
- (default) fake dashboards, stock futuristic HUD, corner labels and frames with no live meaning; a HUD is allowed when every element on it is live or data-bound
- (default) tiny code nobody can read; animator jargon on screen ("easing", "stagger", "squash")
- (default) wobbly "worm" graph lines; random glitches; white flashes; pop-in slams
- (default) beat-snapped rotations (rotate continuously instead)
- (default) mismatched icon strokes
- (default) generic AI clichés: brains, robots, neural nets, sparkles, starfields, rockets
- (default) dark-space backgrounds by default; stock footage
- (default) dead time; holds longer than 1.5 s without a push
- (default) anything that looks like a template
- (hard) invented taglines, slogans, claims or numbers, and any copy beyond A4 (words and facts come from Gleb or a
  source the prompt names; A4 D lines the director drafted are allowed: captions of 7 words or fewer that state only A5
  facts or what is visibly happening)
- (hard) more than 3 flashes per second; saturated red flashes (WCAG 2.3.1)
- (hard) a redrawn, recolored or distorted logo
- (hard) unlicensed fonts, music or footage (a font without a license file is swapped to Geist)
- (hard) client names or figures, research data, personal contact data or credentials in anything saved to the gallery (the library repo is public)

## Learned

| Date | Piece | Ban | What went wrong |
|---|---|---|---|
| 2026-10-26/27 | alikhver.com, round 2 | (default) a loader that runs ahead of real loading, or blocks content beyond 1.4 s | progress ran ahead of what had loaded, and a 3.2 s loader read as "an absolute eternity"; now weighted real progress with a 0.125 s damped lag, capped at 1.4 s, skipped on any input |
| 2026-10-26/27 | alikhver.com, round 2 | (hard) a count typed digit by digit | the half-typed number read as a different count; type the name, land the count whole |
| 2026-10-26/27 | alikhver.com, round 2 | (hard) an empty placeholder box, or "000", before the data arrives | a header read "000" before its data played; the element stays hidden until its own entrance |
| 2026-10-26/27 | alikhver.com, round 2 | (default) a page crossfade through gray | the background passed through flat gray and read as a gray gutter; the page keeps its color until the transition's clip passes |
| 2026-10-26/27 | alikhver.com, round 2 | (default) blurred copy over a map | the copy turned unreadable; the overlay's twin takes no blur |
| 2026-10-26/27 | alikhver.com, round 2 | (default) dead space between set pieces | empty stretches ("dead snow") between set pieces lost the eye; one continuous thread now carries it from piece to piece |
| 2026-10-26/27 | alikhver.com, round 2 | (default) text moving while it is read | notes slid while shown; copy moves only after the user scrolls, and swaps use line masks |
| 2026-10-26/27 | alikhver.com, round 2 | (default) fade-and-rise on every element | every block arrived the same way, so nothing ranked; reveals are ranked and most blocks enter still |
