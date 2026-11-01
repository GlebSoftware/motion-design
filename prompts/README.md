# Prompt kit

Paste-ready text for directing motion, in Claude Code or the Claude app.

| File | Use it |
|---|---|
| [director-prompt.md](director-prompt.md) | The director prompt format both skills read: the blank template first, then the rules, sections by TYPE, timeline grammars, what binds the builder, the Part C build log and the BUDGET block |
| [always-web.md](always-web.md) | The floor for every web effect: the ALWAYS block, budgets per device and the acceptance tests, each with the lab command that runs it. Web prompts point here and list only their overrides |
| [directed/](directed/) | Director prompts, one per piece (`<yyyy-mm-dd>-<slug>.director.md`); each becomes its gallery entry's `prompt.md` at save |
| [brief-template.md](brief-template.md) | The one-screen brief for tiny jobs (a short loop, one micro-interaction, a tweak) |
| [director-xml-template.md](director-xml-template.md) | The community's most copied structure (`<inputs> <direction> <structure> <build> <gotchas> <start>`), blank |
| [render-contract.md](render-contract.md) | Paste under any motion prompt so every frame can be rendered, checked and fixed |
| [follow-ups.md](follow-ups.md) | Review notes that point at frames, and vague notes translated into numbers |
| [ban-list.md](ban-list.md) | The living list of defaults to ban, each tagged (hard) or (default); add to it after every first render |
| [exemplars/](exemplars/README.md) | 32 of the strongest published Opus 5.5 motion prompts, with what to steal from each |

Rule of thumb: every adjective you replace with a number is a decision you take back from the model. Keep the numbers on the first run and change only the words; on the second run change one number at a time, so you see what each one does.
