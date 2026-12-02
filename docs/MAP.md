# Map: library, render lab, gallery and the two skills

Generated 2026-12-02 from `README.md`, both `SKILL.md` files, `lab/` and `.gitignore`.

```mermaid
flowchart TD
  G["Gleb: a ramble or a request"]

  subgraph Skills["Installed skills (source of truth)<br/>C:\Users\alikh\.claude\skills\"]
    DIR["motion-director<br/>interviews, never builds"]
    DES["motion-design<br/>builds, renders, saves"]
  end

  subgraph Library["Library repo: C:\Users\alikh\Desktop\Vibecoding\motion-design"]
    PROMPTS["prompts/<br/>format, web floor, ban list,<br/>directed/ one prompt per piece"]
    CAT["CATALOG.md + index.html<br/>(generated)"]
    TPL["templates/ (9 start points)"]
    KIT["kit/ player, tokens, score"]
    LAB["lab/ Node + Playwright + ffmpeg<br/>status, render, stills, audit, lint..."]
    GAL["gallery/ finished pieces<br/>code, prompt.md, PROCESS.md, poster"]
    MIRROR["skills/ (mirror)"]
  end

  PROJ["A project repo<br/>(e.g. a website)"]
  OUT["./out/&lt;piece&gt;/ renders<br/>(gitignored, disposable)"]
  GH["GitHub (public)<br/>via feature branch + PR"]

  G --> DIR
  DIR -- "reads" --> CAT
  DIR -- "writes" --> PROMPTS
  DIR -- "hands the file to" --> DES
  G -- "small or 'just build it'" --> DES
  DES -- "reads first" --> CAT
  DES -- "copies a start point" --> TPL
  TPL --> KIT
  DES -- "builds in" --> PROJ
  DES -- "runs" --> LAB
  LAB --> OUT
  LAB -- "save-piece.mjs" --> GAL
  LAB -- "catalog.mjs" --> CAT
  Skills -- "sync-skills.mjs copies" --> MIRROR
  GAL --> GH
  PROMPTS --> GH
  MIRROR --> GH
```

In plain words: the director turns a ramble into one editable prompt file in `prompts/directed/`. The builder reads the catalog, copies a template, builds the piece (standalone or inside a project), checks every frame with the lab, and saves the finished piece with its prompt and build notes to `gallery/`. Everything in the library goes to GitHub through a pull request that Gleb merges. `save-piece.mjs --push` would skip the PR, so it is not used (see `docs/STATE.md`).

Local only (gitignored): `lab/node_modules/`, `vendor/motion-source/`, `out/`, `dist/`, `reference/opus-5-motion-lab.md`, `reference/research/2026-11-01-director/`.
