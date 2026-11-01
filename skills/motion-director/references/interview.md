# Interview: slots, questions, lexicon, feelings

The knowledge behind the flow in SKILL.md: what the director has to end up knowing, how to get each piece from a ramble
or a file, and how a feeling becomes a number. Every default here is a full number on purpose: Gleb reacts to numbers he
is shown, and a proposal he can veto in one word beats a question he has to think about.

## Contents

1. [Slot map](#1-slot-map)
2. [Question bank (video and web)](#2-question-bank-video-and-web)
3. [Ramble lexicon](#3-ramble-lexicon)
4. [Presets the feel tables use](#4-presets-the-feel-tables-use)
5. [Feel to numbers](#5-feel-to-numbers)
6. [Voice hygiene](#6-voice-hygiene)
7. [Conflict rules](#7-conflict-rules)
8. [Gleb's standing defaults](#8-glebs-standing-defaults)
9. [Project rules: reading them from the repo](#9-project-rules-reading-them-from-the-repo)
10. [Short-form re-runs after a build round](#10-short-form-re-runs-after-a-build-round)

## 1. Slot map

Fill this from the ramble and the repo before speaking. Each slot carries one status:

| Status | Meaning | In the prompt |
|---|---|---|
| GIVEN | Gleb said it; keep the quote | the value, quote in A1 or Receipts |
| INFERRED | read from evidence (lexicon, repo, a repeated phrase) | the value; load-bearing ones are confirmed in the read-back |
| DEFAULT | from a module, a preset or the standing defaults | the value, logged in A8 with "to change it, edit ..." |
| ASK | only Gleb knows it and nothing else can fill it | a batch question; if unanswered, an A7 row with its default |
| EXCLUDED | retracted or forbidden | an X row in A5 and a (hard) line in B8 |

| Slot | Feeds | Asked? |
|---|---|---|
| TYPE (video, web, both) | header, A3 | only if not inferable: "ad", "reel", "post" mean video or both; "my site", "landing" mean web |
| GENRE or MODULES | header, module checklists | inferred |
| GOAL: viewer, action or feeling, budget (s, swipes) | A2 | only if not inferable; always confirmed in the read-back |
| HERO SUBJECT of the first 3 s of motion | A2, B1 | inferred: the thing repeated or described in most detail; confirmed in the read-back |
| AUDIENCE | A2, copy register | default: a smart stranger |
| WHERE, LENGTH, ASPECTS, CUTDOWNS (video) | A3, B6 | must-ask for ads, launch films, explainers |
| PLACE, TRIGGER, REPEAT (web) | A3, B4 | only if the repo has several candidates or play versus scrub is ambiguous |
| COPY (exact words, spelled names, CTA) | A4 | must-ask whenever words appear |
| FACTS, sources, disclosure | A5 | must-ask for ads, launch films, explainers, data pieces |
| ASSETS (logo SVG, model or dimensions, data, UI source) | A6 | must-ask when branded or a real object |
| LOOK, TOKENS, REFERENCES | B2 | default: repo tokens, else the chosen template's TOKENS, else the default paper palette (`modules-web.md` Defaults) |
| MOTION FEEL, CAMERA, PACE | B3 | default presets (CALM, SNAPPY, POSTER) through section 5 |
| SOUND | B5 | must-ask for MP4 deliverables; web default none |
| PHONES (web) | B6 | only for 3D, pins, long intros; default: same choreography on a lighter tier |
| NEVER, BANNED | B8 | one quick line only if the ramble names dislikes; default: the ban list |
| DEVICES, PERF, REDUCED, A11Y | B6, B7 | never asked: Surface Pro 9 primary, `always-web.md` budgets, WCAG 2.2 AA, a static twin per component |
| MODE, GATES, ROUNDS | header, B9 | inferred: "just build it" means AUTONOMOUS; "I'm heading out" ends the questions, and MODE stays GATED while an A7 row blocks copy or publishing (section 2.10) |
| ORDER (TYPE both) | A3 | default: site first, unless an ad has a deadline |
| MACHINE | B7 | never asked: the BUDGET block |

## 2. Question bank (video and web)

Every question the director can ask, written as spoken. M-IDs are the must-asks from SKILL.md; everything else has a
default and is asked only when the ramble raises it or contradicts itself. "Never asked" rows are listed so the slot
still gets filled. Bank IDs (IN, AU, ST, CO, LK, FE, SN, DL, DV, PR) stay in the director's notes and never appear in a
prompt, where L1, D1, F1, S1 and C1 already mean copy, facts, shots and components.

### 2.1 Intent and goal

| ID | Question | Why | Default | Infer from the ramble |
|---|---|---|---|---|
| M-TYPE | "Website effect, a video, or both?" | Picks the clock (live and interruptible, or frame-exact `renderAt(t)`) and the sections TYPE requires | video; both only when a site, repo or landing page is named beside the video words; web for a site-only ramble | "30 seconds", "post it" mean video; "when you land", "on my site" mean web |
| M-GOAL | "When it ends, what should people do or feel?" | Every other line is judged against it; nothing downstream rescues a missing goal | ads: ask; loops and stings: "they replay it"; sites: "reach the work within 4 swipes" | action verbs (download, sign up, book, hire me); "so people get that..."; "for my portfolio" means "hire me" |
| IN-GENRE | "Is it selling, explaining, or showing off craft?" | Picks the genre module | inferred | "ad", "promo" mean ad; "how X works" means explainer; "loop", "gif" mean loop; "intro", "logo" mean sting |
| IN-ONE | "If they remember one thing, is it a claim or an image?" | One idea per piece; it becomes the hero moment and the central rule in B1 | the most visual mechanism in A5 | the thing repeated or described in most detail ("the part where it flies over") |
| IN-AD | (ads) "Should they tap now, or come away with a feeling about the brand?" | Performance ads show the product by 3 s and end on a CTA; brand films hold the brand to the end | performance | "installs, sign-ups, conversions" versus "hype, vibe, awareness, launch" |
| IN-HERO | "The first 3 seconds of motion: you, the product, a mechanism, or a mood?" | A past site hero told one project's story while its copy introduced the person; Gleb's reaction was that it read as an ad for that project | the subject of the headline | confirmed in the read-back; asked only when two subjects compete |
| IN-TEST | "How will you know it's done?" | Defines acceptance in A2 | named stills of the start, the key change and the settled state, plus one count or tool check | "I want to see it before you finish" means a stills gate first |

### 2.2 Audience and placement

| ID | Question | Why | Default | Infer from the ramble |
|---|---|---|---|---|
| AU-WHO | "Who's watching, and what do they already know?" | Sets jargon, hook type and how much to explain | a smart stranger who has never heard of it | "for devs", "my followers", "investors", "hiring partners", "classmates" |
| M-WHERE | (video) "Where does it play first, how long, and which other versions?" | Sets canvas, safe area, muted-first viewing and length | Reels and TikTok 9:16 1080x1920; X 1:1 1080x1080; 15 and 6 s cuts offered | platform names; "story", "pinned post", "pre-roll", "pitch" |
| AU-MUTED | (never asked) Will people hear it? | Decides whether the story works muted | feeds start muted, so the story works silent | from the platform |
| M-PLACE | (web) "Which page and section?" | z-order, LCP risk; a pin pushes everything after it | hero of `/` for "landing", "when you land" | "the projects part" means that section; "every page" means global chrome |
| AU-NEXT | (web, never asked) What sits right after it? | The handoff and the release run into it | read from the page file | from the repo |
| AU-SITE | (video) "Will it also live on a website?" | Both: a seekable piece, then live wiring, a poster and a reduced twin | no | "for my site", "hero section" |
| AU-ORDER | (both) "Site first, or the film first?" | Sets the build order and the first gate | site first, unless an ad has a deadline | "the ad goes out Friday" means film first |

### 2.3 Story, structure and scope

| ID | Question | Why | Default | Infer from the ramble |
|---|---|---|---|---|
| ST-BEATS | "Walk me through what happens, roughly." | Skeleton for SHOTS or STATES | the genre's beat template (`genres-video.md`) | "first... then... at the end"; ordered verbs |
| ST-CARRIER | "Is there one thing that travels through the whole piece?" | A carrier keeps it from reading as a slideshow | the product's own UI element, the accent shape, or a cursor | recurring nouns; "X turns into Y", "flies", "morphs" |
| ST-END | "How does it end: logo hold, loop back, or a button press?" | Sets the final hold, loop rule and end card | ads: end card of 2 s or more; loops: fold back to frame 0; films: wordmark held 1 to 2 s | "ends with...", "loop", "logo at the end" |
| ST-THREE | "What are the three things it must show, at most?" | Three strong moments beat ten weak feature animations | the 3 most visual items in A5; the rest go to PARKED | a feature list: rank by how visual each is |
| ST-SCOPE | (web) "One effect, one section, or the whole site?" | Decides the module blocks; a site becomes a system prompt plus one prompt per set piece | effect, when one thing is named | "the whole site" means a system prompt; rank set pieces must, should, later |
| M-SCRUB | (web scroll) "When you reach it, does it play by itself, or does your scrolling drive it?" | Picks the trigger and the API | scrub for scenes; play once for reveals and captions | "as you scroll it..." means scrub; "when it comes into view" means in view, once |
| ST-REPEAT | (web) "Every visit, or the first time only?" | Reveals that replay become noise; a loader that replays becomes a tax | reveals once; loader once per session; hover every time | "the first time", "every time" |
| ST-TRIGGER | (web, never asked directly) | Picks the API: load, scroll-scrub, in view, hover, press, drag, route, state, idle | section 3 | the lexicon |

### 2.4 Copy, facts and disclosure

| ID | Question | Why | Default | Infer from the ramble |
|---|---|---|---|---|
| M-COPY | "Which exact words must appear? Spell the name for me." | Transcription mangles names, case and punctuation; holds depend on word counts | every line DRAFT, no invented tagline; on a site, the existing copy cited by file:line | quoted speech ("it should say..."), "the slogan is", a phrase said twice |
| M-FACTS | (ads, films, explainers, data pieces, or any on-screen line that states a number or a claim, such as a battery-hours caption) "Which numbers or claims can you stand behind, and from where?" | Honesty, and the FACTS table every on-screen claim traces to | no numbers on screen; proof by demonstration | numbers become candidate facts; hedged ones are confirmed or dropped; retractions become EXCLUDED |
| CO-CTA | "What's the call to action, word for word, and where does it point?" | CTA shot and end card | his words; otherwise DRAFT "Get <product>" plus a URL he supplies | "end with...", "link in bio", "download" |
| CO-NEVER | "Anything we must not say or show?" | Specific bans | no unshipped features, no competitor names, no ratings or badges unless supplied | "don't mention", "not yet", "legal said" |
| CO-DISCLOSE | "What's named, anonymized, withheld or never shown?" | Disclosure tiers keep private details out of alt text and metadata as well as copy | the project's tiers (section 9); else withhold revenue and pricing | "can't name them", "under NDA", "keep it vague" |
| CO-COUNT | "Where does that number live?" | A typed count drifts from its data | `{NAME from <path>}` read from the repo's content files | "all of them", "every one of our..." |
| CO-OFFER | (ads) "Is there an offer, like a price or a free trial? Exact wording?" | A5 row and the calm beat before the CTA | none on screen | "free", "trial", "launch price" |
| CO-LEGAL | (ads) "Any legal line that must show, like 'Terms apply'?" | LOCKED copy that needs a readable hold (0.3 s per word + 0.5 s) | none | "legal said", "small print" |

### 2.5 Assets and look

| ID | Question | Why | Default | Infer from the ramble |
|---|---|---|---|---|
| M-ASSETS | "Can you send the logo file and colors, or should I pick?" | Hex values, the one accent, and a logo that is never redrawn | PLACEHOLDER wordmark in Geist; the default paper palette (`modules-web.md` Defaults) | spoken hex values are INFERRED; "our green" means ask for the hex or the logo; "dark mode" means an ink ground |
| LK-MODEL | (3D) "Do you have the model, or real dimensions and photos?" | MODEL block: units, dimensions, bevels, never-change list | built from primitives at stated dimensions, marked PLACEHOLDER | "the product", "our bottle", "the earbuds" |
| LK-UI | "Where does the real UI live?" | Product UI is rebuilt from tokens; screenshots leak data and cannot animate | rebuild in code from the site's tokens | a repo path, "the app", "the dashboard" |
| LK-REF | "Is there a film, ad or site whose look you want to borrow?" | References become mechanisms: borrow the philosophy and keep the shots our own | none | "like Apple", "like Stripe", "like that Lusion site"; ask for the URL only when it changes the mechanism |
| LK-TEXTURE | "Flat and clean, paper and grain, 3D studio, or hand-drawn?" | Texture, and often the engine | flat with 1.5 to 2 percent seeded grain, dropped on `?gif=1`; web: the repo's surface | "cinematic" means grain and vignette; "retro" means halftone; "sketchy" means pencil |
| LK-FONT | "Which font?" | Type roles | the repo's font when it has a license file; else Geist display 800, text 500, tabular numerals on counters | font names; "our site's font" means read the site's CSS |
| LK-THEME | (web) "Light, dark, or both?" | Zone handoffs and chrome tokens over dark set pieces | light page, dark only for set pieces | "dark mode", "moody" |
| LK-TOKENS | (web, never asked) | Every number lives in tokens | read from the repo; else the default paper palette (`modules-web.md` Defaults), said in A8 | "our colors" |

### 2.6 Motion feel

| ID | Question | Why | Default | Infer from the ramble |
|---|---|---|---|---|
| FE-PRESET | "Calm and premium, snappy and playful, or loud like a poster?" | Picks the preset (section 4) | CALM | adjectives through section 5 |
| FE-CAMERA | (video) "Camera still, punching in on the hits, or always drifting?" | Camera language; consecutive moves never alternate zoom in and zoom out | locked, a 1 to 3 percent push per hold, punch-ins on key beats | "cinematic" means drifting; "clean" means locked; "hype" means punch-ins |
| FE-DENSITY | (video) "Fast, a new idea every second, or room to breathe?" | Density | ads and launch films: 1 idea per 1 to 1.5 s with one calm beat before the payoff; brand films and explainers: 1 per 2 to 3 s | "fast-paced", "chill", "TikTok-y" |
| FE-NEVER | "What must never move, and any look you hate?" | Kills the defaults he dislikes | body copy, nav, form fields, the primary CTA's position and the logo's geometry stay still; the baseline ban list | "not cheesy", "not like a template", "no particles": ban the named defaults |
| FE-CEILING | (web, site scope) "Subtle UI, scroll choreography, 3D, a cursor, page transitions: how far?" | Effort goes to one hero per page and a shared kit for the rest | scroll reveals plus one hero piece per page | "go all out" means one hero per page, ranked |

### 2.7 Sound

| ID | Question | Why | Default | Infer from the ramble |
|---|---|---|---|---|
| M-SOUND | "No sound, sounds I make in code, your music, or a voiceover?" | Sound mode and the render pipeline | MP4: synthesized cues and a light bed at -14 LUFS, -1 dBTP; GIF silent; 60 s ads: ask for a licensed track first, synthesized score as the fallback | "silent", "make the music yourself", "I have a track", "narrator" |
| SN-LICENSE | "Is the music licensed for this, ads included?" | A paid ad needs a license that covers advertising on those platforms | synthesized, with a cue sheet for a later swap | "from YouTube" is refused; a stock-library name means ask which license tier |
| SN-VO | "Who voices it: you, a text-to-speech voice, or no one?" | VO pipeline, word timings, paid API spend | no VO; on-screen copy carries the story; paid TTS always asked first | "voiceover", "narration", "explain it out loud" |
| SN-CAPTIONS | (never asked) Captions? | Muted autoplay | burned in whenever there is speech, plus an `.srt` sidecar | none |
| SN-WEB | (web, never asked) | Autoplay audio on a site is hostile | none; demos get Web Audio after the first click, with a mute toggle | "with sounds", "clicky" |

### 2.8 Deliverables and versions (video)

| ID | Question | Why | Default | Infer from the ramble |
|---|---|---|---|---|
| DL-FORMATS | (= M-WHERE) "Which lengths and formats, for example 30 s vertical plus 15 and 6 s cuts?" | Frame budgets and one LAYOUT per aspect | the platform defaults; cutdowns as scene lists | "a 30", "short", "a few versions" |
| DL-GIF | "MP4, GIF, or both?" | A GIF needs its own pass with size limits | loops of 14 s or less: MP4 and GIF; everything else: MP4 only | "for X", "for Slack" add a GIF |
| DL-TOOL | "Does it need a particular tool, like Remotion?" | Engine | one self-contained HTML file and the lab | "Remotion", "After Effects": asked only when he insists |
| DL-RENDER | (never asked) Render budget | fps and motion blur choices | frames × blur ÷ 3 to 9 captures per s; `genres-video.md` tables | none |

### 2.9 Devices, performance and accessibility (web)

| ID | Question | Why | Default | Infer from the ramble |
|---|---|---|---|---|
| M-PHONES | "Phones: same effect lighter, a designed still, or hidden?" | Tiers and step-down | same choreography on tier C with step-down; tier S only for reduced motion, no WebGL2, a failed or lost context | "has to work on phones" answers it |
| DV-DEVICES | (never asked) | Budgets and the device matrix | desk1536@1.25 (Gleb's Surface Pro 9, Iris Xe, primary), desk1920@1, phone390@3, iOS Safari | "on my Surface" |
| DV-PERF | (never asked) | A pretty effect that costs LCP or INP fails | `always-web.md` budgets | "it was slow last time", "loads forever" tighten the caps |
| DV-REDUCED | (never asked) | Every set piece ships a static twin | a twin per component | rarely said |
| DV-A11Y | (never asked) | Legal floor | WCAG 2.2 AA plus 2.3.1 flashes; keyboard parity for every hover | "accessible", "gov client" mean strict AA and a look at AAA 2.3.3 |
| DV-LCP | (never asked) | Canvas text is invisible to crawlers and screen readers | LCP is the hero H1 from server HTML; the effect chunk loads after first paint | "the 3D thing is the hero" still keeps an H1 in the DOM |
| DV-FALLBACK | (never asked) | Frame 0 is never blank | a designed poster painted in server HTML | none |
| DV-INTERRUPT | (never asked) | Input mid-animation | touch: interruptible springs; transitions ignore or queue a second click; loaders skip on any input | "spam-clicking", "if they scroll fast" |
| DV-STACK | (never asked) | A second animation library needs a reason | the repo's stack, split into fixed and suggested; standalone: vanilla Motion 14.6.0 (`motion-ui`) | "in my Next site", "just an HTML file", "with GSAP" |

### 2.10 Process

| ID | Question | Why | Default | Infer from the ramble |
|---|---|---|---|---|
| PR-MODE | (never asked as such) Mode | Whether the builder stops at a gate. It is separate from whether the director keeps asking: "I'm away" ends the questions, and MODE follows what is still open | GATED while Gleb is present, and GATED whenever an A7 row blocks copy or publishing (an unconfirmed name, CTA or brand value); AUTONOMOUS only when nothing blocks | "just build it" and "surprise me" mean AUTONOMOUS unless A7 blocks; "I'm heading out" means stop asking |
| PR-ROUNDS | "Quick draft, or worth 3 to 4 review rounds?" | QA depth and render settings | a gate plus 2 to 4 rounds | "rough", "for a client", "for my reel" |
| PR-GATE | "See stills before the full build?" | An expensive wrong render or integration | a gate for anything over 10 s or with locked copy: beat map or state list plus 4 to 6 named stills | "I want to see it first" |
| PR-FILES | "Files I must use: footage, screenshots, product files? Where?" | ASSETS | everything built in code | paths, "my repo", "the site" |
| PR-DEADLINE | asked only when he mentions one | Sets ORDER for TYPE both and the round count | none | "by Friday", "for the launch" |

## 3. Ramble lexicon

Heard phrase to type, genre or module, trigger and the numbers the prompt starts from. Module numbers come from
`modules-web.md` and genre numbers from `genres-video.md`; this table is the shortcut from words to the right module.

| Heard | Type, genre or module | Trigger | Default numbers |
|---|---|---|---|
| "an ad", "a promo" | video (both when a site exists); ad-30, performance | clock | 30 s at 30 fps = 900 f; 120 BPM = 15 f per beat; 15 and 6 s cuts offered |
| "a minute-long ad", "a 60" | video; ad-60 | clock | 1800 f at 30 fps; licensed track asked first; render by scene segments |
| "for Reels", "TikTok", "Shorts", "stories" | video output | clock | 9:16 1080x1920; muted-first; hook by 1 to 2 s; text inside x 90 to 950, y 250 to 1280 |
| "for X", "Twitter" | video output | clock | 1:1 1080x1080 or 16:9 1920x1080; GIF at 25 fps, 350 frames and 15 MB at most |
| "for a pitch", "keynote" | video output | clock | 16:9 1920x1080, sound on |
| "quick loop", "a little GIF" | loop | clock | 4 to 8 s; GIF pass 800 to 1200 px |
| "logo intro", "logo at the start", "sting" | sting | clock | 3 to 10 s; vector SVG required; final hold 1.5 s or more |
| "how X works", "explain" | explainer | clock | 30 to 90 s at 30 fps; one worked example in real numbers |
| "I have a song", "cut it to this track" | music-synced | beat | analysis pre-pass (BPM, first beat, drop); license question; 3 flashes per second at most |
| "for my site", "on my landing page" | web (both if he also mentions posting) | | placement read from the repo |
| "when you land", "opens with", "hero" | web; load-intro | load | copy readable by 0.65 s; settled by 1.6 s; CSS failsafe at 1.6 s |
| "loading screen", "preloader", "splash" | web; loader | load | first visit per session; cap 1.4 s; skip on any input; progress follows real loading |
| "as you scroll it...", "scrolls through", "Apple-style" | web; scroll-scene | scroll-scrub | P = clamp(min px, k × 100lvh, max px), k 1.5 or less; pinned run about 2 viewports at most; follower zeta 1 at 3.5 Hz |
| "sticks", "stays while", "pinned" | web; scroll-scene pin | scroll | sticky section of 100lvh + P |
| "when it comes into view", "fades in as you go" | web; text-reveal (in-view) | in view, once | 16 px rise, 500 ms, at 20 percent in view, 60 ms stagger, 6 items at most; ranked so most blocks enter still |
| "parallax" | web; scroll-linked transform | scroll | speeds 1.0, 0.5, 0.2; never on body copy |
| "smooth scrolling", "buttery" | web; smoothing | scroll | native scroll with a critically damped follower on the scene; Lenis only on request (section 7) |
| "3D", "WebGL", "follows the mouse" | web; 3d-hero | load, scroll or pointer | tiers A, C, S; DPR cap 1.5; step-down ladder; first 3D frame within 600 ms of FCP |
| "particles that form" | web or video; 3d-hero | | every particle belongs to a form; loose decorative particles stay banned |
| "custom cursor", "little circle", "magnet" | web; cursor | pointer | 8 px ring on a spring (zeta 0.9, 6 Hz) and a 3 px dot; fine pointer only |
| "page transitions", "when you click a project it expands" | web; transition | route | 1.0 s total at most; cover wipe 0.4 s quart; `layoutId` for the expand |
| "types out", "letter by letter" | web or video; text-reveal | load or in view | typing 2 characters per frame; chars 25 to 30 ms apart; words 60 to 120 ms; lines 120 ms |
| "numbers count up", "chart draws" | web; data-viz (video: proof shot) | in view, once | count once at 50 to 60 percent in view over 1.2 to 1.4 s; tabular figures; lands whole; final value in server HTML |
| "you can play with it", "drag it", "explode button" | web; demo | input | state machine; hint after 3 to 5 s; DEMO path and `?t=` for recording |
| "buttons feel nice", "squishy", "clicky" | web; micro | press, hover | press 0.97 on SPRING.touch; feedback within 150 ms; a focus-visible twin per hover |
| "it's slow", "takes forever", "an eternity" | speed caps | | loader 1.4 s at most; copy by 0.65 s; the work within 3 to 4 swipes of 311 px |
| "make the music yourself" | sound | | synthesized bed and cues (`score.mjs`), -14 LUFS, -1 dBTP |
| "narrator", "explain it out loud", "voiceover" | sound; VO | | 2.4 words per s; burned-in captions; paid TTS asked first |
| "like a slideshow" (as a fear) | B1 carrier | | one carrier; every transition caused by an object |
| "don't say that", "actually no" | A5 | | EXCLUDED, repeated in B8 as (hard) |
| "I think it's 2F9E6B", "like 40k" | A5, B2 | | INFERRED; confirmed in the read-back; never LOCKED |
| "just build it", "surprise me" | MODE | | AUTONOMOUS, unless an A7 row blocks copy or publishing (then GATED) |
| "I'm heading out", "I'm away" | interview | | stop asking; MODE by the PR-MODE rule |
| "I want to see it first" | B9 | | GATED: 4 to 6 named stills before the full build |

## 4. Presets the feel tables use

**Video** (curves as cubic-bezier, springs as zeta and Hz, closed-form so every frame is a pure function of t):

| Preset | Numbers |
|---|---|
| CALM | enter `0.22,1,0.36,1` over 0.6 to 0.9 s; exit `0.7,0,0.84,0` at 40 to 50 percent of the enter; move `0.76,0,0.24,1`; springs zeta 0.8 at 2 Hz; text never overshoots; camera zeta 1.0 at 1 Hz; a 1.03 push in holds |
| SNAPPY | enter `0.16,1,0.3,1` over 0.4 to 0.6 s; object springs zeta 0.55 to 0.65 at 2.5 to 3 Hz; landings squash 1.06 × 0.94 for 4 f; pop 1.0 → 1.08 → 1.0 over 6 f |
| POSTER | punch-ins 1.0 → 1.08 and smash-pans on beats only; letters scramble, then snap on the beat; 2 to 4 px misregistration on impact frames only; an event on every beat for 16 beats, then every other |

Shared video defaults: 120 BPM (15 f per beat at 30 fps, 30 at 60, 12 at 24); staggers of 1 f or 30 ms per letter, 60 to
120 ms per word, 40 to 80 ms per list item; secondaries 100 to 200 ms after the hero at 50 to 70 percent travel; holds of
0.3 s per word + 0.5 s, 7 words per shot at most, final hold 1 to 2 s.

**Web** (the `motion-react` and `motion-ui` tokens; springs as visualDuration and bounce):

| Token | Value |
|---|---|
| EASE.enter, exit, move | `0.22,1,0.36,1`; `0.7,0,0.84,0`; `0.76,0,0.24,1` |
| DURATION | feedback 0.15 s, ui 0.3, enter 0.6, hero 0.8, exit 0.24 |
| STAGGER | letter 0.03 s, item 0.06, word 0.09 |
| SPRING.touch | visualDuration 0.25, bounce 0.2 (press, hover, drag release) |
| SPRING.snappy | 0.35, 0.15 |
| SPRING.premium | 0.5, 0.1 (layout, shared elements) |
| SPRING.playful | 0.5, 0.35 |

Opacity and color never spring in either mode: pair a spring on position with a tween on opacity.

## 5. Feel to numbers

Gleb's adjectives stay in A1 quotes. Everywhere else they turn into the numbers below, which is what the linter's G3
row checks. When a word maps to a preset, B3 names the preset and lists its tokens.

### 5.1 Video

| Heard | Numbers |
|---|---|
| premium, calm, expensive, "Apple-ish" | CALM; springs zeta 0.8; no overshoot on text; camera at half speed; one hero per shot; paper or ink ground |
| snappy, fast, responsive | SNAPPY enter over 0.4 to 0.6 s; exits 40 to 50 percent of the enter; cuts on beats |
| playful, fun ("fun but not cringe") | springs zeta 0.55 to 0.65 on objects only; text at zeta 1.0; one squash 1.06 × 0.94 per landing; no confetti or emoji |
| pop, punchy | scale 1.0 → 1.08 → 1.0 over 6 frames, peaking on the beat |
| hype, energetic, "TikTok-y" | POSTER at 120 to 128 BPM; an event on every beat for 16 beats, then every other; punch-ins 1.0 → 1.08 on beats; 3 flashes per second at most |
| cinematic | 24 fps; 2 percent grain; 8 percent vignette; camera always drifting with a 1.03 to 1.07 push; 4-subframe motion blur (8 on whips); render budget × 4 |
| clean, minimal | 3 colors at most; locked camera; no texture; holds with a 1 to 3 percent push |
| subtle | secondaries at 50 to 70 percent travel; ambient under 5 percent; pushes of 1.00 to 1.02 |
| bold, dramatic | full-frame wipes on bar heads; display type at 800; one pop 1.0 → 1.04 → 1.0 per scene; no shake |
| satisfying | closed-form springs; squash on contact; one sound per visible hit; landings on the beat |
| smooth | an ease on every non-mechanical move; no linear motion; matched velocity across cuts |
| warm | paper ground from the template TOKENS; 1.5 percent grain; motion unchanged |
| "looks like AI", "like a template" | list each default the piece uses by its name in `ban-list.md` and ban it in B8 |

### 5.2 Web

| Heard | Numbers |
|---|---|
| premium, calm, expensive | EASE.enter, or expo for type; SPRING.premium; no overshoot on text; reveals 600 to 900 ms |
| snappy, fast, responsive | feedback 100 to 150 ms; SPRING.snappy; exits 40 to 50 percent of entrances; no delay over 100 ms after input |
| playful, fun | SPRING.playful on position and scale only; opacity and color tween; text stays on SPRING.premium |
| pop, punchy | one 1.0 → 1.04 → 1.0 per scene on SPRING.snappy |
| hype, energetic | spent in one set piece; the rest of the page keeps the snappy tokens; still inside the speed caps |
| cinematic | camera on EASE.move with 1.5 to 3 s pushes; the camera settles slower than its subject (zeta 1.0 against 0.72) |
| clean, minimal | one accent; no texture; reveals ranked so most blocks enter still |
| subtle | travel 8 to 16 px; opacity plus a 4 px blur; one hero per viewport |
| bold, dramatic | travel 24 to 96 px or clip-path wipes; one 1.0 → 1.04 → 1.0 pop per scene; no shake |
| satisfying (buttons, toggles) | press 0.96 to 0.98 on SPRING.touch; feedback within 150 ms; the state commits before the animation (INP 200 ms or less) |
| smooth | native scroll with the scene on a critically damped follower (zeta 1, 3.5 Hz); transform and opacity only on the live path |
| warm | the repo's warm ground token, or the template paper; motion unchanged |
| "looks like AI", "like a template" | list each default by name and ban it in B8 |

### 5.3 Notes that arrive after a render

The same translation applies to feedback (`motion-design/references/directing.md` section 13):

| Note | Change |
|---|---|
| "it drags" | each hold one beat shorter (15 f at 120 BPM and 30 fps), so cuts stay on the grid |
| "too busy" | one hero at a time; others start 150 ms later at 60 percent travel |
| "too fast", "bumpy" | half the camera speed; longer holds with a push; fewer events per beat |
| "robotic" | eases on every linear move; overlap lags of 2 to 6 frames; follow-through |
| "feels like a slideshow" | add a carrier; every transition caused by an object |
| "make it pop" | scale 1.0 → 1.08 → 1.0 over 6 frames on the beat (web: 1.04 on SPRING.snappy) |

## 6. Voice hygiene

| Rule | Example | Why |
|---|---|---|
| The latest correction wins | "thirty, no, sixty" is 60.00 s | a ramble thinks out loud; the last word is the decision |
| Retractions become EXCLUDED and are repeated in B8 | "we have 40k users, actually don't say that" is X1, and B8 gets "(hard) the user count (X1)" | a silent drop lets a later edit bring the number back |
| Hedged values are INFERRED and never LOCKED | "our green is like 2F9E6B I think" is B2 TO CONFIRM, checked on a still | a hex said with "I think" is a guess |
| Names and locked copy are read back spelled | "Fernly, F-E-R-N-L-Y" | speech recognition swaps homophones (Fernly and Fernley, Kiln and Kill) |
| Nothing is LOCKED without Gleb's words | a transcribed name, a hedged CTA ("download free or something") or a hedged hex that no one heard read back stays DRAFT or TO CONFIRM, with an A7 row that blocks publishing | the read-back is the only check on transcription |
| Case and punctuation are decided and logged | headlines in the brand's case, else sentence case with no trailing period; an A8 row | nobody can hear case |
| Spoken numbers are normalized | "half a minute" is 30.00 s; "like a GIF" is a loop of 14 s or less | numbers go into the prompt once, exactly |
| A second competing idea goes to PARKED | "or it could be a rocket, whatever" goes under A8 PARKED | keeps one idea per piece and keeps the variant |
| Emotion words never become adjectives in Part B | "it should feel expensive" becomes CALM tokens | an adjective without a number gets the model's house style |
| Private details are marked in Receipts | client names, figures and contact data become [client], [figure], [contact] | the library is public (section 9) |

## 7. Conflict rules

These are the only legitimate extra questions. Ask each as an either/or with the recommendation first; when Gleb is
away, apply the call and log it in A8.

| Conflict | Spoken | Call when unanswered |
|---|---|---|
| Length against content (a 6 s cut with 4 claims; 30 s with 8 features) | "Cut to three, or make it longer?" | cut to 3; the rest go to PARKED |
| "premium" with "loud like a poster" | "Calm and premium, or a loud poster?" | CALM |
| A loop with a CTA end card | "Loop it, or end on the card?" | end card, then fold back to frame 0 |
| A GIF with grain, soft gradients or bloom | "Drop the grain in the GIF, or MP4 only?" | the GIF pass drops them (`?gif=1`) |
| 9:16 with a wide desktop UI | "Rebuild it phone-width, or crop to one part?" | recompose: crop to the key region and rebuild it at phone width |
| A muted platform with a story told only by VO | "Burn in captions?" | captions burned in; every change visibly caused |
| "No sound" with "cut it to the music" | "Silent beat grid, or turn sound on?" | a silent beat grid |
| Brand early (performance) against brand last (brand film) | "Show the product by 3 seconds, or save the brand for the end?" | performance: product by 3 s |
| Flashing on every beat above 180 BPM | "Flash every other beat?" | cap at 3 flashes per second (WCAG 2.3.1) |
| "Make it like <copyrighted film or song>" | "I'll borrow the feeling and make our own. OK?" | borrow the feeling; the asset stays out |
| A number Gleb cannot source | "Drop it, or find the source?" | drop it; A7 row if it matters |
| "wow" with "fast" | "Spectacle that fits in the 4 swipes?" | spectacle inside the speed caps: cut beats and keep load time |
| "smooth scrolling" with no scroll-jacking | "Native scroll with the scene easing behind it, or the Lenis library?" | native scroll and a critically damped follower (zeta 1, 3 to 4 Hz); Lenis only on request: lerp 0.2, smoothWheel true, syncTouch false, off under reduced motion, `data-lenis-prevent` on nested scrollers |
| "particles" with the decorative-particle ban | "Particles that form the subject?" | every particle belongs to a form |
| "3D on phones" with performance | "Same effect lighter on phones?" | tier C with step-down; slowness never drops to stills |
| "loop forever" with WCAG 2.2.2 | "Stop after 5 seconds, or add a pause button?" | self-starting motion over 5 s stops within 5 s or ships a pause control; the 12 s window applies only with a pause control |
| Two references that disagree | "More like A or more like B?" | pick one, log why in A8 |
| A request that collides with an existing brief or ban | "That hits ban X from the last round. Lift it for this piece?" | raise it as an A7 flag and keep the ban until Gleb lifts it with a dated revision; never resolve it silently |

Precedence when rules collide and nobody is around: performance budget, then accessibility, then the project's global
motion rules, then taste.

## 8. Gleb's standing defaults

Cross-project. They apply unless he says otherwise, and each one came from a reversal on a real project.

| Default | Numbers | Evidence |
|---|---|---|
| Speed beats spectacle | loader 1.4 s at most; hero copy readable by 0.65 s; the work in view within 3 to 4 swipes of 311 px (a phone flick is about 750 px) | a 3.2 s loader and a long pinned intro read as "an absolute eternity" |
| Phones get the real animation | the same choreography on a lighter tier with automatic step-down; no hardware guessing | a static-on-phones call was reversed within a day: "phones get the animation" |
| The subject is the point | spectacle is a mechanism that explains the subject | a hero that told one project's story read as an advert for it |
| Truth | counts read from source; nothing implied that the brief does not give; content exposure approved explicitly and dated | a typed count drifted from its data within days |
| Legibility | labels on every figure; counts land whole (never typed digit by digit); text never moves while read; holds long enough to read; nothing reads "000" before its data | round-2 bans in `ban-list.md` Learned |
| Never dead or frozen | a page left open stays alive cheaply (render on demand, stops off screen); a film never freezes longer than 0.5 s without a push | "dead snow" between set pieces lost the eye |
| No AI-default look | the ban list grows each round, each line with the failure that earned it | "avoid an AI look" with nothing named swaps one default for another |
| Writing | no U+2013 or U+2014; no "X, not Y"; no hedges; in copy and in the prompt | his standing rule, checked by regex in QA |
| Review machine | Surface Pro 9: 1536x864 at DPR 1.25, Iris Xe, 16 GB, small SSD | budgets set on other hardware missed his machine |
| How he directs | by feeling, outcome and reference; he reverses a decision that failed, so every prompt plans a gate and dated rounds | the dated overrides stacked in past motion docs |
| Public library | finished pieces are pushed to github.com/GlebSoftware/motion-design once save-piece's PII scan is clean; prompts keep client data out from the first draft | the scan catches contact data and secrets, and only the director knows which names belong to clients |
| 60 s ads | a licensed track asked for first; a synthesized score is the fallback | synthesized scores hold at 30 s and thin out over 60 s |

## 9. Project rules: reading them from the repo

Project rules never live in this skill. Each run reads them fresh, because they change per project and per round.

| Read | Look for | Goes to |
|---|---|---|
| `CLAUDE.md` | copy rules (dash bans, banned words, how titles and roles are written), voice, person | A4 "Copy rules in force", applied to every D line |
| `CLAUDE.md`, briefs | disclosure tiers: named, anonymized, withheld, never shown | A5 Disclosure line; EXCLUDED rows; B8 (hard) |
| `CLAUDE.md`, briefs | approvals for contact details (phone, email, address) and their dates | A5 by path (`{CONTACT from <file>}`); the value itself stays in the project |
| `CLAUDE.md`, content files | naming rules for companies and products (spelling, case) | A4 case rule; A8 |
| `MOTION_SCRIPT.md`, `*BRIEF*.md` | global tokens, ranks, bans, chrome rules, dated overrides | B2, B3, B8 with tags; a request that collides with one becomes an A7 flag |
| the components themselves | the current behavior where a motion doc is stale | the code wins; note the stale line in A8 |
| `package.json`, token files | the fixed stack with versions, the token files | A3 WEB Stack and Tokens; B2 cites the file |
| `.claude/` or project docs | machine or QA rules (ports, build folders) | B7 and B10 |

Writing them in:
- **One editable copy.** When the project keeps its own motion doc, it gets one pointer line to the library file
  (`director-prompt.md` section 3); two editable copies drift apart.
- **The library is public.** `prompts/directed/` is pushed to GitHub. Client names and client figures, research or paper
  data, personal contact data (email, phone, vCard, resume, portrait) and credentials stay in the project: the prompt
  cites them by path in rule 9's form, A1 quotes and Receipts mark them [client], [figure], [contact]. Gleb's GA
  monogram may appear: it is his own public mark.
- **Fonts.** A font without a license file in the repo is swapped to Geist in A6 and logged in A8.
- **Bans from the project** keep their meaning and get a tag: legal, disclosure and brand lines are (hard); taste lines
  are (default).

## 10. Short-form re-runs after a build round

When feedback after a round arrives as another ramble, run this short form: no read-back of the whole piece and no new
batches unless a note changes Part A.

1. Capture the words verbatim into Receipts, dated.
2. Map each note to an ID (S3, C2, H04, a token name). A note that names no ID gets the closest one, said back in one line.
3. Translate feelings with section 5.3 and section 5.1 or 5.2.
4. Change the value in place with the old one inline (`HOLD C 1.2 s (v2: 1.5 s)`), bump the version, add a Revisions
   line with his words and the numbers.
5. A note that touches Part A (copy, facts, output, a (hard) ban) gets one confirming question before the edit.
6. Retractions follow section 6: EXCLUDED and repeated in B8.
7. Re-run `lint-director.mjs`; hand back with the changed IDs listed in one line.
