# State and plan

Updated 2026-12-02.

## State

- One commit on `main` (2026-11-01): skills mirror, lab, 9 templates, 8 gallery pieces from alikhver.com, 2 dry-run director prompts, 32 exemplar prompts.
- Installed skills and the `skills/` mirror are identical (checked 2026-12-02 with `diff -r`).
- Working tree on 2026-12-02 holds uncommitted documentation edits from the rebase (this file, `CLAUDE.md`, `docs/`, `README.md`, two `prompts/` files, both `SKILL.md` mirrors). Not committed; Gleb decides.

## Open items (need Gleb)

1. **PARTLY RESOLVED (2026-12-02): direct push in the lab.** The AI co-author line is gone: `lab/lib/git.mjs` `syncLibrary()` now commits with the message alone. It still runs `git push` on the current branch when `save-piece.mjs --push` calls it; the docs say never pass `--push`. The first commit on `main` still carries the old line (history is not rewritten). Open: commit on a feature branch, or remove `--push` from save-piece.
2. **RESOLVED (2026-12-02): dash check removed.** Gleb has no dash rule. `lab/lint-director.mjs` row G4 keeps only the hedge and "X, not Y" WARNs (renamed "Hedges and "X, not Y""; row ids unchanged); `lab/audit.mjs --copy` is gone (it only scanned for U+2013/U+2014). Docs updated in the installed skills and the `skills/` mirror: `prompts/director-prompt.md` rule 6 and the template's "Copy rules in force" line, `rubric.md` G4 and the by-hand G4 snippet, `interview.md` section 8, `examples.md`, the motion-director `SKILL.md` writing default and self-check table, and the `--copy` flag in `lab.md`, `ads.md`, `web-effects.md`, the motion-design `SKILL.md` and `prompts/always-web.md`. Gallery `prompt.md` files and the dated `prompts/directed/` dry runs are historical records and still mention the old check. A client project's own CLAUDE.md may still ban dashes in its copy; that is separate (`interview.md` section 9 still reads project dash bans into A4).
3. Two skill reference files still say pieces are "pushed once the PII scan reports no hits" (`skills/motion-director/references/examples.md` lines near 298 and 505), and `skills/motion-design/references/lab.md` documents `--push` neutrally. Only the two `SKILL.md` files were changed in the rebase.
