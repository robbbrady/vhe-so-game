# 07b kickoff copy — Mammals page build

Date: 2026-12-29 · Lane: 07b (Backyard Biologist study pages) · Preceded by:
Plants (integrated), Birds (integrated, commit `8915408`).

## Kickoff (Robb, verbatim intent)

> "dont do audio now, mainly because the pdf talks only about bird calls. you
> can start on mammals"

## Scope

- Build `study-pages/mammals.html` — standalone single-file page, SSN design
  language on the Backyard greens palette, **zero questions**, no audio.
- Content grounded in the 34 Mammals questions in `data/backyard-biologist.json`
  (correct answer first in source data) + the 5 sourced study facts in
  `data/study/backyard-biologist.json`.
- Images: the 13 pre-picked winners in `study-pages/images/mammals/`
  (`picks.json`), promoted to final filenames at build time.
- No manifest integration until Robb approves the page (per-page review gate).

## Known data issue (documented, not absorbed)

Question v063 "Which member of the dog family on the list can climb trees?"
lists **Red Fox** as choice[0] but its explanation says **Grey Fox** ("the only
North American canine that regularly climbs trees"), and the Red-vs-Grey ID
question also credits Grey Fox with climbing. The page follows the explanation
(grey fox climbs); the bank data bug is left for a separate fix.
