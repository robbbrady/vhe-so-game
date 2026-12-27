# Current State

**Chunk:** 01 done + committed (2026-12-27) — data migration + manifest. Chunk 02
contract + kickoff drafted at `docs/chunks/02.md` / `02-kickoff.md`, **pending
Robb's approval**. No app code exists yet; nothing beyond the draft contract is
started.
**Next:** approve (or amend) the chunk-02 contract, then paste the 02 kickoff
prompt into a fresh build session — that is the go-ahead for implementation.
**One flagged decision in the 02 contract:** it adds a `questions` count field to
each subject in `data/manifest.json` (237 / 214). Reason: specs §5.2 puts question
counts on picker cards, but §5.7 forbids loading data files before subject
selection — counts must live in the manifest. Approve or reject with the contract.
**Date:** 2026-12-27

## What exists

- `specs.md` — approved spec v0.1.
- `PLAN.md` — build plan; chunk 01 done, progress log current.
- `AGENTS.md` — session rules, project invariants, check commands.
- `docs/chunks/01.md` + `01-kickoff.md` — chunk-01 contract (done) and kickoff.
- `docs/chunks/02.md` + `02-kickoff.md` — chunk-02 contract (draft, pending
  approval) and paste-ready kickoff prompt.
- `data/backyard-biologist.json` — verbatim copy of
  `~/Workspace/Opencode/SOQuestionApp/questions.json` (237 questions, 7
  categories; sha256 `b78c4274…` matches source).
- `data/starry-starry-night.json` — verbatim copy of
  `~/Workspace/Opencode/SOQuestionApp/StarryStarryNight/questions.json`
  (214 questions, 8 categories; sha256 `b16f6e6c…` matches source).
- `data/manifest.json` — app title "SO Prep" + 2 subject entries: id, title,
  subtitle, data path, reviewStatus (BB `partial`, SSN `unreviewed`), studyGuide
  (`template`), theme (exact CSS custom props, light + dark), background
  (`meadow` / `night-sky`). No `stickers` field yet (chunk 04); no `questions`
  count yet (proposed in chunk 02).
- `tools/check.py` — validates counts (237/214), categories (7/8), required
  schema fields, 4-choice lists, answerIndex range, id uniqueness, manifest ↔
  data consistency. Baselines live in `BASELINES` — extend it when new subjects
  land (chunks 08–13). Exit 0 = clean. Negative-tested in chunk 01.
- Source apps (outside this repo, read-only): `~/Workspace/Opencode/SOQuestionApp/`
  and its `StarryStarryNight/` subfolder. The two `app.js` files are identical
  except storage keys (`bbquiz.*` / `ssnquiz.*`) and palettes — chunk 02 ports one
  engine parameterized per subject.

## Chunk 01 verdict (recorded)

Gate passed 2026-12-27: `python3 tools/check.py` exit 0 (237 + 214, 7/8
categories, schema/id checks clean, negative-tested); copies sha256-identical to
sources; scope clean (only the contract's files). Committed as `71505b2` (data +
checker) and `21f6fb3` (bookkeeping). Full row in PLAN.md progress log.

## Conventions in force

- Vanilla HTML/CSS/JS, no framework, no build step; questions are flat JSON
  (`id, category, topic, question, choices[4], answerIndex, explanation, source, url?`).
- All localStorage keys are `vhso_*`-prefixed and schema-versioned (`.v1`),
  namespaced per subject.
- Privacy invariants (AGENTS.md) are hard rules: no accounts, no network calls,
  no analytics.
- Reference material (`VHE-SO/` docs, cue-card photos, `Context/` files) stays out
  of the repo; the content pipeline reads it only at build time.
- Commit style: short imperative subject lines.
- GitHub remote deferred: no `gh repo create`/push/Pages until the end of chunk
  02 (Robb, 2026-12-27). When due: private repo + public Pages site per
  specs.md §4.
