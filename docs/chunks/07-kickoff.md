# 07 kickoff prompt

Saved 2026-12-27 — the prompt Robb pastes into the implementation session, once the
contract is approved.

Convention: **every chunk kickoff prompt gets a copy saved in the repo,
alongside its contract** — `docs/chunks/<id>-kickoff.md`.

---

Implement chunk 07 in this repo (VHE-SO-Game).

Context refresh first, in this order:
1. AGENTS.md — the project rules.
2. CURRENT_STATE.md — the handoff between sessions (read the chunk-06 notes:
   `practiceCategory(name)` is the single rewiring point; `masteryLevel()` /
   `barEl()` and the level CSS variables are reusable on the study pages).
3. docs/chunks/07.md — the contract. It is APPROVED; implement it as written,
   including the escape-hatch rule (if a chunk needs anything outside its
   contract, stop and record why in CURRENT_STATE.md — do not expand scope).
4. PLAN.md — the roadmap and the progress table.

The chunk: template study pages, one per category in both subjects (15 pages) —
sourced key facts (new `data/study/<sid>.json` files, validated by check.py),
flip cards built from the question bank, a 5-question inline mini quiz that
records nothing, a mastery badge reusing `masteryLevel()`, and "Practice this
category" calling `practiceCategory()` unchanged. Progress-tab rows re-point
from practice launch to `openStudyPage(name)`. This chunk completes Phase C:
v1 is done when it passes.

Order of work per the contract's Steps: author + URL-verify the study content
first (it is the long pole), then check.py validation + negative tests, then
the study view + styles, then the browser gate.

Acceptance gates (all of them, before handing back):
- `node --check app.js` clean; `python3 tools/check.py` exit 0; negative
  tests four ways (missing file, category mismatch, empty source, http url).
- Fact audit: every fact sourced + https, URLs confirmed reachable (logged).
- All 15 pages open from their rows and render facts, flip cards (count ==
  category question count; backs = first-listed choice + explanation), matching
  mastery badge, and Back.
- Mini quiz: full run + resample; progress/rewards/session stores
  byte-identical through the visit.
- Practice launch from the study page: preselected setup + filtered session;
  in-flight confirm still fires; row click alone opens the page silently.
- Keyboard operability; reduced-motion instant flips (structural).
- Guest: full flow, zero new `vhso_*` writes.
- Dark mode + phone width structural; zero console errors; zero failed
  requests; only in-scope files modified.

When done: mark the chunk done in PLAN.md, add the Progress Log row, refresh
CURRENT_STATE.md, and record the verdict. This is the v1-complete chunk — the
verdict should say so explicitly.
