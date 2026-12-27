# 03 kickoff prompt

Saved 2026-12-27 — the prompt Robb pastes into the implementation session, once the
contract is approved.

Convention: **every chunk kickoff prompt gets a copy saved in the repo,
alongside its contract** — `docs/chunks/<id>-kickoff.md`.

---

Implement chunk 03 in this repo (VHE-SO-Game).

Context refresh first, in this order:
1. AGENTS.md — the project rules.
2. CURRENT_STATE.md — the handoff between sessions.
3. docs/chunks/03.md — the contract. It is APPROVED; implement it as written,
   including the escape-hatch rule (if a chunk needs anything outside its
   contract, stop and record why in CURRENT_STATE.md — do not expand scope).
4. PLAN.md — the roadmap and the progress table.

The chunk: port the 24Game identity layer — nickname profiles with avatars,
memory-only Guest mode, 30-minute idle reset, header profile chip, and the
reusable identity sheet — into the app shell from chunk 02. Source:
`~/Workspace/Opencode/24Game/index.html` (read-only; region line numbers are in
the contract).

Acceptance gates (all of them, before handing back):
- `node --check app.js` clean; `python3 tools/check.py` still exits 0.
- Two nickname profiles coexist on one device: add two, switch between them, both
  persist across reload; chip reflects the active player on all screens.
- Guest ("Just play"): playable; nothing written to localStorage for Guest
  progress; wiped on reload; chip shows Guest.
- Bring-over ask when a Guest with progress creates/selects a profile (both
  outcomes).
- 30-min idle reset fires (backdate `vhso_identity.v1.seen`, reload → forced
  "Welcome back!" sheet; both buttons work).
- Remove/tidy-up confirm before deleting; removing the current player drops to Guest.
- Chunk-02 behavior unchanged for profiles; zero console errors; only the
  contract's in-scope files modified.

When done: mark the chunk done in PLAN.md, add the Progress Log row, refresh
CURRENT_STATE.md, and record the verdict.
