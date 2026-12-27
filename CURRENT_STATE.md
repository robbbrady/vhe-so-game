# Current State

**Chunk:** 01 done (2026-12-27) — data migration + manifest. Both question sets
copied verbatim into `data/` (sha256-verified byte-identical to sources);
`data/manifest.json` authored per specs.md §5.1 (app.title "SO Prep", two
subjects, light+dark themes extracted from the source `style.css` files,
`stickers` omitted per contract — chunk 04); `tools/check.py` authored and
passing. Working tree is **uncommitted** (data/, tools/, PLAN.md,
CURRENT_STATE.md) pending Robb's go-ahead.
**Next:** 02 — App shell: picker, deep links, themes + backgrounds. Its contract
does not exist yet; write `docs/chunks/02.md` + kickoff before coding.
**Date:** 2026-12-27

## What exists

- `specs.md` — approved spec v0.1.
- `PLAN.md` — build plan; chunk 01 marked done, progress log updated.
- `AGENTS.md` — session rules, project invariants, check commands.
- `docs/chunks/01.md` + `01-kickoff.md` — chunk-01 contract and kickoff prompt.
- `data/backyard-biologist.json` — verbatim copy of
  `~/Workspace/Opencode/SOQuestionApp/questions.json` (237 questions, 7
  categories; sha256 `b78c4274…` matches source).
- `data/starry-starry-night.json` — verbatim copy of
  `~/Workspace/Opencode/SOQuestionApp/StarryStarryNight/questions.json`
  (214 questions, 8 categories; sha256 `b16f6e6c…` matches source).
- `data/manifest.json` — app title + 2 subject entries: id, title, subtitle,
  data path, reviewStatus (BB `partial`, SSN `unreviewed`), studyGuide
  (`template`), theme (exact CSS custom props, light + dark), background
  (`meadow` / `night-sky`). No `stickers` field yet.
- `tools/check.py` — validates counts (237/214), categories (7/8), required
  schema fields, 4-choice lists, answerIndex range, id uniqueness, manifest ↔
  data consistency. Baselines live in `BASELINES` — extend it when new
  subjects land (chunks 08–13). Exit 0 = clean.
- Source data (outside this repo, read-only, no longer needed at runtime):
  the two SOQuestionApp `questions.json` files; theme palettes were extracted
  from their `style.css` files into the manifest.

## Chunk 01 verdict (recorded)

- `python3 tools/check.py` → exit 0: 237 + 214 questions, 7/8 categories, all
  schema/id checks clean, manifest consistent. Negative-tested in a temp copy:
  injected faults (missing field, duplicate id, wrong count, broken data path)
  → exit 1 with all four reported.
- Checksums: both copies byte-identical to sources (paired sha256 verified).
- Scope: only the contract's four files created; nothing else touched
  (`git status` shows only `data/` + `tools/` untracked at verification time).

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
