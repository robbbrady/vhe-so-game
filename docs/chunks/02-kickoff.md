# 02 kickoff prompt

Saved 2026-12-27 — the prompt Robb pastes into the implementation session, once the
contract is approved.

Convention: **every chunk kickoff prompt gets a copy saved in the repo,
alongside its contract** — `docs/chunks/<id>-kickoff.md`.

---

Implement chunk 02 in this repo (VHE-SO-Game).

Context refresh first, in this order:
1. AGENTS.md — the project rules.
2. CURRENT_STATE.md — the handoff between sessions.
3. docs/chunks/02.md — the contract. It is APPROVED; implement it as
   written, including the escape-hatch rule (if a chunk needs anything outside
   its contract, stop and record why in CURRENT_STATE.md — do not expand
   scope).
4. PLAN.md — the roadmap and the progress table.

The chunk: build the app shell — subject picker with deep links, runtime themes
+ themed backgrounds from the manifest, and the migrated quiz engine + progress/
stats view, so both subjects are playable end-to-end.

Acceptance gates (all of them, before handing back):
- `node --check app.js` clean; `python3 tools/check.py` still exits 0.
- Served at :8000: picker lists both subjects (title, count, accent);
  `?subject=<id>` deep links work; unknown id → picker; back returns to picker.
- Both subjects playable end-to-end at phone + tablet sizes: sessions, answers,
  feedback, results, filters, persistence across reload, export/import.
- Themes + backgrounds per subject from the manifest (light + dark); backgrounds
  off under prefers-reduced-motion; no data-file fetches before subject selection.
- Zero console errors.
- Only the contract's in-scope files created or modified.

When done: mark the chunk done in PLAN.md, add the Progress Log row, refresh
CURRENT_STATE.md, and record the verdict.
