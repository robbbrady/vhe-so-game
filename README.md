# SO Prep — Georgia Science Olympiad Study App

A static, client-side study and quiz app for two Georgia Science Olympiad
(GAESO) events — **Backyard Biologist** and **Starry, Starry Night**. No
backend, no accounts, no runtime network calls, no analytics: everything is
plain static files, served by GitHub Pages.

**Live:** <https://robbbrady.github.io/vhe-so-game/>

## What's inside

- **Quiz sessions** per subject — pick a session length, drill weak spots,
  filter by category, plus daily and weekly challenge sets.
- **Progress tracking** per player profile (device-local only), or **Guest**
  play that lives in memory and is wiped on reload.
- **14 interactive study pages** — one per category in each subject (7
  Backyard Biologist, 7 Starry, Starry Night) — in a shared interactive
  design language: photo explorers, labs, steppers and comparison panels.
  Study pages carry **zero quiz content**; they teach, the quiz drills.
- **A data-validation gate** (`tools/check.py`) that checks counts, schema
  and manifest consistency on every change.

## Repository layout

```
index.html · app.js · style.css    app shell (single page; study pages
                                   embed via iframe)
data/manifest.json                 subjects, categories, study-page map,
                                   themes
data/backyard-biologist.json       question bank — 237 questions, 7 categories
data/starry-starry-night.json      question bank — 174 questions, 7 categories
data/study/*.json                  sourced study facts per category
study-pages/*.html                 the 14 interactive study pages
study-pages/images/                locally AI-generated artwork (ComfyUI),
                                   winners + provenance in picks/genlog files
study-pages/audio/birds/           15 bird-call recordings (CC BY-NC-SA);
                                   per-clip attribution in genlog.json
tools/check.py                     data validation gate
docs/chunks/                       chunk contracts + kickoff copies
PLAN.md · CURRENT_STATE.md         session handoff docs
AGENTS.md · specs.md               project conventions + spec
```

## Running locally

```
python3 -m http.server 8000   # dev → http://localhost:8000
                              # (file:// won't work — the app fetches JSON)
node --check app.js           # JS syntax gate
python3 tools/check.py        # data validation: counts, schema, manifest
```

No build step — GitHub Pages serves the folder as-is.

## Content & provenance rules

- Questions are researched from public sources; each researched question
  keeps its **source URL**, and the **correct answer is listed first** in the
  source data.
- **Kid privacy:** nicknames only (≤12 chars, never real names); Guest state
  is memory-only; all persistence is device-local localStorage.
- **No licensed images and no runtime network calls.** Art is emoji/CSS/SVG
  or **locally generated images** (AI-generated via ComfyUI, or public-domain
  with recorded source + license), stored in the repo with provenance.
- **Audio:** bird-call recordings only, from CC BY-NC-SA sources
  (xeno-canto / Cornell Lab), stored in the repo with per-clip source URL,
  recording ID and attribution in
  `study-pages/audio/birds/genlog.json`.

## License

© 2026 Robb Brady. Licensed under **Creative Commons Attribution-NonCommercial-
ShareAlike 4.0 International (CC BY-NC-SA 4.0)** — see [LICENSE](LICENSE).

You may share and adapt this work for non-commercial purposes, with
attribution, under the same license. The bird recordings remain under their
original CC BY-NC-SA terms; per-clip attribution lives in
`study-pages/audio/birds/genlog.json`.
