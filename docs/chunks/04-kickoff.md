# 04 kickoff prompt

Saved 2026-12-27 — the prompt Robb pastes into the implementation session, once the
contract is approved.

Convention: **every chunk kickoff prompt gets a copy saved in the repo,
alongside its contract** — `docs/chunks/<id>-kickoff.md`.

---

Implement chunk 04 in this repo (VHE-SO-Game).

Context refresh first, in this order:
1. AGENTS.md — the project rules.
2. CURRENT_STATE.md — the handoff between sessions.
3. docs/chunks/04.md — the contract. It is APPROVED; implement it as written,
   including the escape-hatch rule (if a chunk needs anything outside its
   contract, stop and record why in CURRENT_STATE.md — do not expand scope).
4. PLAN.md — the roadmap and the progress table.

The chunk: rewards core — per-session points scaled by accuracy, per-subject
sticker ladders (12 slots each, wording locked in the contract), the rewards
store `vhso_rewards.v1` routed through the chunk-03 identity layer (profile →
localStorage, Guest → memory), pts on the chip, and the sticker shelf off the
identity sheet. Source: `~/Workspace/Opencode/24Game/index.html` (read-only;
regions are in the contract).

Acceptance gates (all of them, before handing back):
- `node --check app.js` clean; `python3 tools/check.py` exit 0 incl. ladder
  validation (negative-test the checker once).
- Profile: finish a session → correct "+N pts" per the formula, persisted under
  the profile's id in `vhso_rewards.v1`, survives reload, chip shows pts on all
  screens; no double-award on re-render.
- Two profiles accrue separately; milestones award exactly once (first session,
  3-day streak, perfect session, 5-in-a-row, first 90%+ category — seed dates
  via the rewards store where needed); challenge-axis slots never award yet.
- Guest: rewards live in-session, zero `vhso_*` writes, wiped on reload;
  bring-over ask includes points + stickers (both outcomes).
- Removing/tidying a profile deletes its rewards entry; confirm text updated.
- Chunk-03 behavior unchanged; zero console errors; only the contract's
  in-scope files modified.

When done: mark the chunk done in PLAN.md, add the Progress Log row, refresh
CURRENT_STATE.md, and record the verdict.
