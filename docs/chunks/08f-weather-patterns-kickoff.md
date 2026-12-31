# 08f kickoff prompt — Weather Patterns & Seasons

Saved 2026-12-30 — the page-build prompt for chunk 08 Phase 1, category 5 of 7.
Convention: every chunk kickoff prompt gets a copy saved in the repo,
alongside its contract — `docs/chunks/<id>-kickoff.md`.

---

Build the **Weather Patterns & Seasons** study page for the Weather or Not lane
(chunk 08, `docs/chunks/08.md`).

Context refresh first, in this order:
1. AGENTS.md — the project rules.
2. CURRENT_STATE.md — the chunk-08 notes (pages-first lane).
3. docs/chunks/08.md — the contract. Implement as written; escape-hatch rule
   applies (stop and record, never expand scope).
4. `baseline data/Weather or Not Directions 2027.pdf` — the PDF gate. This page
   covers the PDF bullets "weather patterns" and "seasonal changes in weather".

The page: `study-pages/weather-patterns.html` — bespoke, standalone at :8000,
same weather palette as pages 1–4, chips between visual and definition (layout
invariant), CellScope-style interactivity, **zero questions on the page**.

Content structure (PDF-grounded; sources verified 2026-12-30):
- **Air Masses & Fronts** — interactive SVG front diagram (cold/warm/stationary/
  occluded, clickable) + 4-front explorer. Facts: cold front = cold air undercuts
  warm, cumulus/thunderstorms, then cooler and clear; warm front = warm air rides
  over cold, stratus and light rain/drizzle, then warm and clear; stationary =
  neither air mass moves, cloudy and rainy for days; occluded = cold front overtakes
  warm front, complex weather (rain, snow, thunderstorms). Sources: CK-12 flexi
  "four types of fronts" (extracted via Tavily; ck12.org direct fetches 403 now —
  cite it anyway, content verified via Tavily extract 200-equivalent) and
  LibreTexts Earth Science 11.06 Air Masses / 11.07 Fronts (both direct-fetch 200).
- **Why Seasons Happen** — interactive Earth-orbit SVG with four positions
  (June solstice, December solstice, two equinoxes) + the tilt story and the
  distance myth: Earth is actually CLOSEST to the Sun (perihelion ~91.4M mi) in
  northern winter, FARTHEST (aphelion ~94.5M mi) in northern summer; tilt, not
  distance, drives seasons; axis pointed same direction all year; Theia/Moon
  origin of the tilt. Source: NASA Space Place "What Causes the Seasons?"
  (spaceplace.nasa.gov/seasons/ — verified 200).
- **Seasons in Sequence** — summer → autumn → winter → spring photo cards with
  what changes (sun angle, day length, weather).
- **Big Ideas** — recap cards (tilt beats distance, fronts bring sequence of
  weather change, hemisphere opposites, etc.).

Images: `study-pages/images/weather-patterns/` via
`generate_comfy_weather.py --cat weather-patterns --steps 35` (35 steps per
Robb's 2026-12-29 directive; de-captioned prompt style — pure visual description,
NO "Teaches:" sentence, explicit no-text instruction). 8 slugs: earth-tilt,
cold-front-storm, warm-front-drizzle, stationary-rain, summer-sun,
autumn-colors, winter-snow, spring-bloom. 3 candidates/slug,
`genlog-comfy.json` provenance, montage review, `picks.json` verdicts, winners
promoted to `<slug>.png` with checksum verification. No audio (no PDF hook for
this subject).

Per-page gate (from the contract):
- extracted-JS `node --check` clean; div/section/svg balance; all JS ids present.
- every chip/interaction browser-tested at :8000; zero console errors; zero
  broken images after winners are promoted.
- image refs all on disk before handing back.

When done: present the page to Robb for review — **approved per page before
integration**; record the verdict, then move to the next category.