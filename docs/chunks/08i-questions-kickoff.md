# Chunk 08i kickoff — Weather or Not, Phase 2: question bank

**Prompt of record (2026-12-31):** Robb approved the page-5 patch + page-2
psychrometer line ("Looks good. keep going" → commit `d98354d`); proceed to
Phase 2 — author the ~200-question bank from the seven approved pages.

## Rules (from `docs/chunks/08.md`, decision 1)

- `data/weather-or-not.json` — **~200 questions**, ≈25–30 per category,
  uneven is fine; page richness sets the count.
- **Page-derived**: every question's answer is taught on its study page
  (the §0 model). No fact outside a page becomes a question.
- **Answer first**: `answerIndex: 0` on every question; four plausible
  choices, distractors grounded in the same page's content where possible.
- `source: "research"`; non-empty `explanation`; `url` = real https URL,
  verified reachable — a question may cite its page-fact's source.
- IDs `w001…`, unique per subject. `topic` labels group questions within a
  category.
- Category names **exactly**: Water Cycle & States of Water · Weather
  Instruments · The Atmosphere · Clouds & Weather Terms · Weather Patterns &
  Seasons · Severe Weather · Watches, Warnings & Safety.
- Schema mirrors `data/starry-starry-night.json`:
  `{ id, category, topic, question, choices, answerIndex, explanation,
  source, url }`.
- PDF gate holds: categories map to the 2027 Directions PDF bullets
  (content map in `docs/chunks/08.md`).

## Gate

- JSON parses; ~200 total; per-category counts sane; every question
  `answerIndex: 0`, 4 choices, non-empty explanation + https URL; IDs
  sequential w001…wNNN, unique; categories match the contract table exactly.
- Bank file is orphan in `data/` until Phase 3 (check.py is
  manifest-driven — no gate impact before integration).

## Next after Phase 2

Phase 3 integration per contract: manifest entry, `data/study/
weather-or-not.json`, check.py BASELINES row, background SVG, full browser
gate — one approved step with all seven pages embedded.
