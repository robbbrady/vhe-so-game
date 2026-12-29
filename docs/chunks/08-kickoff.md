# 08 kickoff prompt

Saved 2026-12-29 — the prompt Robb pastes into the implementation session, once the
contract is approved. Re-scoped per Robb's feedback the same day (pages first,
~200 questions derived from them, ComfyUI images, background option c).

Convention: **every chunk kickoff prompt gets a copy saved in the repo,
alongside its contract** — `docs/chunks/<id>-kickoff.md`.

---

Implement chunk 08 in this repo (VHE-SO-Game) — the Weather or Not lane.

Context refresh first, in this order:
1. AGENTS.md — the project rules.
2. CURRENT_STATE.md — the handoff between sessions (read the chunk-08 notes:
   manifest + counts + study file + BASELINES; categories must match question
   categories both directions; weekly index stays empty).
3. docs/chunks/08.md — the contract. It is APPROVED; implement it as written,
   including the escape-hatch rule (if a chunk needs anything outside its
   contract, stop and record why in CURRENT_STATE.md — do not expand scope).
4. PLAN.md — §0 (the PDF gate is a guiding objective) and the chunk table.

The lane (Robb's work order, 2026-12-29): **study pages first, questions
derived from them.**

- **Phase 1 — pages.** Seven bespoke CellScope-style pages in `study-pages/`
  (weather palette; chips between visual and definition everywhere), one per
  category, derived from `baseline data/Weather or Not Directions 2027.pdf`
  (the PDF gate decides what exists). Image assets via the committed ComfyUI
  pipeline (`study-pages/images/generate_comfy_all.py` pattern: prompts name
  the ID feature, 3 candidates/slug, montage-strip review, `picks.json` +
  `genlog-comfy.json` provenance). Each page gets a kickoff doc
  (`docs/chunks/08b-<category>-kickoff.md`), runs its per-page gate standalone
  at :8000, and is presented to Robb — **approved per page before integration**.
  No audio (no PDF hook).
- **Phase 2 — questions.** ~200 researched questions total (~25–30 per
  category), authored **from the approved page content** so every page carries
  all the answers: `source: "research"`, correct answer first
  (`answerIndex: 0`), four choices, explanation, verified https URL, IDs
  `w001…`. `data/weather-or-not.json` grows with the lane.
- **Phase 3 — integration.** `data/study/weather-or-not.json` (3–6 sourced
  facts per category), the manifest subject entry (sky/storm theme, 🌦️ +
  category icons, weather sticker ladder, subtitle 2027, `reviewStatus:
  "unreviewed"`, `studyPages` map with all 7 pages), the check.py BASELINES
  row + negative tests, and the weather background SVG in `app.js` (decision
  4 — the only engine touch).

Acceptance gates (all of them, before handing back — full list in the
contract):
- Per page: extracted-JS `node --check` clean, interactions browser-tested,
  image refs on disk, zero console errors.
- Bank: answer-first audit + source audit (every URL reachable, logged);
  derivation audit (every answer taught on its page).
- Exit: `node --check app.js` clean; `python3 tools/check.py` exit 0 with the
  new baseline; negative tests two ways; PDF coverage recorded; browser pass
  at :8000 phone width (picker, deep link, full session with awards, 7 mastery
  rows, bespoke pages embedded from Study + Progress, weather sticker shelf,
  other subjects unaffected); Guest zero writes; only in-scope files modified.

When done: mark the chunk done in PLAN.md, add the Progress Log row, refresh
CURRENT_STATE.md, and record the verdict.
