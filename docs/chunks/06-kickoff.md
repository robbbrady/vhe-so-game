# 06 kickoff prompt

Saved 2026-12-27 — the prompt Robb pastes into the implementation session, once the
contract is approved.

Convention: **every chunk kickoff prompt gets a copy saved in the repo,
alongside its contract** — `docs/chunks/<id>-kickoff.md`.

---

Implement chunk 06 in this repo (VHE-SO-Game).

Context refresh first, in this order:
1. AGENTS.md — the project rules.
2. CURRENT_STATE.md — the handoff between sessions (read the chunk-05 notes:
   coloring hooks land on the "By category" rows; `awardSession()` stays
   untouched this chunk).
3. docs/chunks/06.md — the contract. It is APPROVED; implement it as written,
   including the escape-hatch rule (if a chunk needs anything outside its
   contract, stop and record why in CURRENT_STATE.md — do not expand scope).
4. PLAN.md — the roadmap and the progress table.

The chunk: the Progress and Study tab rework — existing stats stay at the top
unchanged, the category list becomes mastery-colored (four levels: not started /
learning / getting there / strong, status words always shown) and clickable
(→ category pref + quiz setup, one `practiceCategory()` function chunk 07 will
rewire at the study pages), Export/Import tools stay at the bottom. Colors come
from real device-global progress only — same ≥90% + MIN_ATTEMPTS rule as the
cat90 sticker. No data files, no check.py changes, no new storage keys.

Acceptance gates (all of them, before handing back):
- `node --check app.js` clean; `python3 tools/check.py` exit 0.
- Colors reflect real history: seeded progress stores render all four levels
  correctly (hand-checked table); a live play updates the row without reload.
- Boundaries by hand: 70% → getting there; 90% with 1 answer → getting there;
  90% with 2 answers → strong; 0 answers → not started, empty bar.
- Practice launch: row click persists the category pref, setup shows it
  preselected, the session draws only that category; keyboard works; aria-label
  present; in-flight session with answers confirms before replacement.
- Existing stats unchanged: summary card, advice card, review list,
  Export/Import merge, Reset confirm — regression spot-check.
- Guest: colors from in-memory progress, no new `vhso_*` writes.
- Dark mode + phone width render; zero console errors; only the contract's
  in-scope files modified.

When done: mark the chunk done in PLAN.md, add the Progress Log row, refresh
CURRENT_STATE.md, and record the verdict.
