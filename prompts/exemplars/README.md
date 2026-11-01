# Exemplar prompts

32 of the strongest Opus 5.5 motion prompts from [yihui-dev/awesome-opus5-5-videos](https://github.com/yihui-dev/awesome-opus5-5-videos) (MIT, see `LICENSE-awesome-opus5-5-videos.txt`), picked out of 703 for variety and teachability. Every file credits its author and links the original post with the video. Live remakes: [skillry.dev/ai-videos/opus-5-5](https://skillry.dev/ai-videos/opus-5-5).

Read one before writing a brief in the same genre. Steal the structure and the kind of numbers, never the copy. Do not paste a long prompt into a new project unchanged: stale references from someone else's brief are a known failure.

**Truncated at the source** (the end of the prompt is missing): heyiamnick-119558, gdgtify-393073, everestchris6-399895.

## Motion graphics and explainers

| File | Genre | Why it is here | What to steal |
|---|---|---|---|
| [twoclipping-402193](twoclipping-402193.md) | UI morph loop | The most reused prompt in the corpus (~19 copies) | The XML skeleton (`<inputs> <direction> <structure> <build> <gotchas> <start>`), one shape never cut, springs summed per retarget, the two edges on different springs, drag then release, one frame per beat as a preview |
| [twoclipping-551116](twoclipping-551116.md) | Launch trailer with real media | Beat map from a real song | Inputs with defaults, the drop on beat 8, motion rules (1.03-1.07 push, 0.55 s glides, 0.35 s color fades), 8 subframes on whips, motion metrics against a reference |
| [twoclipping-747965](twoclipping-747965.md) | Product film | Glass, goo and iris recipes | "the whole film inside the period", morph timing table, ease by area for irises |
| [heyiamnick-119558](heyiamnick-119558.md) | Showreel loop (truncated) | Highest craft | One-line concept, three-ink rendering spec, the spring formula with an omega range, 0.05 s anticipation, empty border in pixels, a storyboard named by bars |
| [brainextends-606193](brainextends-606193.md) | Timecoded brand UI film | ~1 s per idea | `<persistent_player>` as a block for the connecting element, outgoing titles leave before incoming arrive, static text stays sharp under subframe blur |
| [howdevelop-733090](howdevelop-733090.md) | Dev-tool launch | Copy written per segment | `On-screen:` text per segment, accuracy guardrails, works muted, 9:16-safe center |
| [daniel-haida-636937](daniel-haida-636937.md) | Apple-tier brief from a real repo | The most complete long brief | SOURCE OF TRUTH paths, Good/Bad transition lists, a numbered restraint list, a self-rejection quality bar, 10 deliverables |
| [notdwd-766641](notdwd-766641.md) | Compact launch animation | The best short template (~1.1k chars) | Spec parenthetical, `Story: a → b → c`, numeric rules, "5 stills, harsh-director critique, fix the 3 worst, then render" |
| [notdwd-998633](notdwd-998633.md) | Brand film | Sells one feeling | One hero object as the only saturated color, brand last, word-timestamp captions, film finish, mix numbers |
| [techhalla-498547](techhalla-498547.md) | Kinetic identity bumper | Strict system | Four-hex palette "no other hues", three-role type with tracking, LOCKED message, required techniques, density rule (every beat for 16, then every other) |
| [gdgtify-929495](gdgtify-929495.md) | Kinetic spoken word | Words as architecture | A CENTRAL VISUAL RULE, phrase cues instead of beats, a 400 ms stillness, glyph-path rules, loop closed by occlusion, QUALITY GATE |
| [gdgtify-393073](gdgtify-393073.md) | Math proof machine (truncated) | Explainer accuracy | LOCKED COPY + CENTRAL EXAMPLE + IMPORTANT LOGIC |
| [astrothewizard-618782](astrothewizard-618782.md) | Science explainer | Autonomous, sourced | Simulate the real process, real numbers with stated uncertainty, VO + captions + score, audio measured numerically |
| [tanabe-fragm-706979](tanabe-fragm-706979.md) | 15 s self-intro (Japanese) | Process-ordered | Concept → palette/type with reasons → 0.5 s storyboard table → build → pass line; 0-2 / 2-10 / 10-13 / 13-15 s structure |
| [pound75423-464968](pound75423-464968.md) | Music video | Built from song analysis | BPM/bars/energy pre-pass, per-beat cut rotation rules, effect intensity by section |
| [verbove-268381](verbove-268381.md) | Explainer, terse rules | Short form of the UI family | `<rules>` one-liners, "never fade black into the accent", all aspect ratios |
| [flxrnc-251921](flxrnc-251921.md) | UI morph with a mascot | Numbers instead of adjectives | Cursor rules (aim where the target lands, < 65 px/frame), camera settles slower than the shape |
| [koushikde-937635](koushikde-937635.md) | Résumé animation | Compact | One-line idea, "no corner labels, no fake HUD numbers" |
| [ror-fly-880547](ror-fly-880547.md) | Recipe explainer | Short but concrete | A process shown start to finish with measurements as they happen |

## 3D, interactive and games

| File | Genre | Why it is here | What to steal |
|---|---|---|---|
| [twoclipping-496100](twoclipping-496100.md) | UI film (labeled 3D) | Director template at full strength | `<start>` gate (beat map + 4 stills), liquid glass recipe, goo from blur + alpha threshold, the frame-diff pop scan, gotchas |
| [everestchris6-399895](everestchris6-399895.md) | Autonomous studio brief (truncated) | Closest thing to a skill | Fresh critic + ledger, reference study by frame difference, measured quality bar (≤1 s frozen per 30 s, 4.5:1 contrast), `<3d>` rules |
| [op7418-814408](op7418-814408.md) | 3D reward reveal (Chinese) | Best true-3D craft | Normal+depth outline pass, toon ramp with 3 lights, five-phase reveal, tween-cancel gotcha, screenshot self-check questions |
| [gdgtify-989608](gdgtify-989608.md) | Typographic 3D trajectory | One central visual rule | Reading holds before ornament, 3 camera moves each with a purpose, arc-length sampling, `seek/ready/frame(n)` API |
| [froessell-562325](froessell-562325.md) | Game PRD | Game-feel doctrine | Juice stack, 50-100 ms hit stop, shake scaled to impact, milestones "do not continue until it does" |
| [niegramotny-197521](niegramotny-197521.md) | Racing game build brief | Engineering grade | Track and vehicles as data, shared control interface, staged build checks |
| [zacxbt-944604](zacxbt-944604.md) | Pixel sprite spec | All numbers | 128x96 logical canvas, 24 colors, pose quantized to an 8-12 fps feel, state machine, pooled particles |
| [godsboy7777-150194](godsboy7777-150194.md) | Marble computer | Honesty rule | "every toggle flip must be caused by a marble", DEMO button for recording |
| [tanabe-fragm-322001](tanabe-fragm-322001.md) | 190k-instance reveal | Instancing at scale | Camera gotchas (never exactly overhead; zero velocity at stops), color-matching the final frame |
| [xanares-738984](xanares-738984.md) | Demoscene raymarcher | Music-driven SDF | JSON onset map to parameters, live vs offline sample counts, one page as player and renderer |
| [aichrislee-938609](aichrislee-938609.md) | Interactive anatomy | Reusable recipe | Parts list, Explode, hover labels, "Do not ask me any questions. Just build it." |
| [twoclipping-041659](twoclipping-041659.md) | Word-timed film | Speech-driven | Word timestamps, "the last frame of one scene is the first frame of the next" |
| [morse-369333](morse-369333.md) | UI morph | Clean springs | Springs summed per target change, edges on separate springs |
