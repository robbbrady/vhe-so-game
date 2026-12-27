# 01 kickoff prompt

Saved 2026-12-27 — the prompt Robb pastes into the implementation session.

Convention: **every chunk kickoff prompt gets a copy saved in the repo,
alongside its contract** — `docs/chunks/<id>-kickoff.md`.

---

Implement chunk 01 in this repo (VHE-SO-Game).

Context refresh first, in this order:
1. AGENTS.md — the project rules.
2. CURRENT_STATE.md — the handoff between sessions.
3. docs/chunks/01.md — the contract. It is APPROVED; implement it as
   written, including the escape-hatch rule (if a chunk needs anything outside
   its contract, stop and record why in CURRENT_STATE.md — do not expand
   scope).
4. PLAN.md — the roadmap and the progress table.

The chunk: migrate the two existing Science Olympiad question sets into
`data/` verbatim, author `data/manifest.json`, and add `tools/check.py` to
validate them.

Acceptance gates (all of them, before handing back):
- `python3 tools/check.py` exits clean: 237 + 214 questions, required schema
  fields on every question, categories 7/8, ids unique within each subject,
  manifest consistent with the data files.
- Both copied JSON files are byte-identical to their sources (checksum
  comparison against the SOQuestionApp paths named in the contract).
- No file outside the contract's in-scope list was created or modified.

When done: mark the chunk done in PLAN.md, add the Progress Log row, refresh
CURRENT_STATE.md, and record the verdict.
