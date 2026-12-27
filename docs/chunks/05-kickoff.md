# 05 kickoff prompt

Saved 2026-12-27 — the prompt Robb pastes into the implementation session, once the
contract is approved.

Convention: **every chunk kickoff prompt gets a copy saved in the repo,
alongside its contract** — `docs/chunks/<id>-kickoff.md`.

---

Implement chunk 05 in this repo (VHE-SO-Game).

Context refresh first, in this order:
1. AGENTS.md — the project rules.
2. CURRENT_STATE.md — the handoff between sessions (read the chunk-04 notes:
   cat90 semantics are deliberate, the award pass lives in `awardSession()`,
   keep the `endedEarly` invariant).
3. docs/chunks/05.md — the contract. It is APPROVED; implement it as written,
   including the escape-hatch rule (if a chunk needs anything outside its
   contract, stop and record why in CURRENT_STATE.md — do not expand scope).
4. PLAN.md — the roadmap and the progress table.

The chunk: challenges — a date-seeded daily set (identical questions for every
kid, per subject, per day), a date-rotating weekly set with a curated-file
override lever (`data/weekly/`, empty index ships), and mastery challenges
(one category, 10 questions, ≥90% completes). Completions record in the
per-profile rewards entry (`ch` maps); first daily/weekly completion pays a
+25 bonus, replays pay nothing; the daily10/weekly4/mastery1 ladder slots
award here. Source: `~/Workspace/Opencode/24Game/index.html` (read-only; the
seeded PRNG, daily-run, and bonus regions are in the contract).

Acceptance gates (all of them, before handing back):
- `node --check app.js` clean; `python3 tools/check.py` exit 0 incl. weekly
  index validation (negative-test the checker once).
- Seeded determinism: same daily/weekly 10 ids across profiles and reloads;
  different across subjects; week/date math checked by hand.
- Daily: first completion pays +25 over session points (hand-checked),
  recorded under the date, replay pays no points/bonus and records nothing;
  a second profile gets its own +25 on the same set.
- Weekly: first completion this ISO week pays +25, recorded under the week;
  replay suppressed; a temporary curated override file swaps the set (then
  removed — tree ends clean apart from the empty index).
- Mastery: ≥90% run records the completion and awards `mastery1` exactly
  once; an 80% run records nothing; replays are normal sessions.
- Ladder slots: daily10 and weekly4 fire at the right counts (seed the `ch`
  maps via the rewards store); each awards exactly once.
- Guest: completions live in-session, zero `vhso_*` writes, wiped on reload;
  bring-over "Yes" unions `ch` keeping original timestamps, "No" discards.
- No double-award across re-render/tab switch/reload; chunk-03/04 behavior
  unchanged; zero console errors (including no 404s from the weekly
  mechanism); only the contract's in-scope files modified.

When done: mark the chunk done in PLAN.md, add the Progress Log row, refresh
CURRENT_STATE.md, and record the verdict.
