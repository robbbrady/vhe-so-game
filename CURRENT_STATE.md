# Current State

**Chunk:** none — scaffold complete (2026-12-27). `specs.md` v0.1 was approved
as-is at the review gate; `PLAN.md` carries the proposed chunk breakdown
(01–13 for v1 + expansion, 14+ bespoke). No app code exists yet. The chunk-01
contract and kickoff prompt are ready at `docs/chunks/`. Chunking approval is
pending — pasting the 01 kickoff prompt into a build session is the go-ahead.
**Next:** 01 — Data migration + manifest.
**Date:** 2026-12-27

## What exists

- `specs.md` — approved spec v0.1: summary, design pillars, v1 goals, non-goals,
  17 locked decisions, systems detail (data model, screens, identity, rewards,
  themes, pipeline), performance budgets, milestones A–E.
- `PLAN.md` — build plan: locked decisions carried, chunk table with verification
  gates (proposal, pending approval), progress log.
- `AGENTS.md` — session rules, project invariants, check commands.
- `docs/chunks/01.md` + `docs/chunks/01-kickoff.md` — chunk-01 contract and
  paste-ready kickoff prompt.
- Source data (outside this repo, read-only): `~/Workspace/Opencode/SOQuestionApp/questions.json`
  (237 questions) and `~/Workspace/Opencode/SOQuestionApp/StarryStarryNight/questions.json`
  (214 questions); theme palettes live in each app's `style.css`.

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
