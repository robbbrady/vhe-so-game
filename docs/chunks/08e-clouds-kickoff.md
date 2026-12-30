# 08e kickoff prompt — Clouds & Weather Terms

Saved 2026-12-30 — the page-build prompt for chunk 08 Phase 1, category 4 of 7.
Convention: every chunk kickoff prompt gets a copy saved in the repo,
alongside its contract — `docs/chunks/<id>-kickoff.md`.

---

Build the **Clouds & Weather Terms** study page for the Weather or Not lane
(chunk 08, `docs/chunks/08.md`).

Context refresh first, in this order:
1. AGENTS.md — the project rules.
2. CURRENT_STATE.md — the chunk-08 notes (pages-first lane).
3. docs/chunks/08.md — the contract. Implement as written; escape-hatch rule
   applies (stop and record, never expand scope).
4. `baseline data/Weather or Not Directions 2027.pdf` — the PDF gate. This page
   covers the PDF bullets "basic weather terms", "cloud charts", and
   "weather terminology".

The page: `study-pages/clouds-weather-terms.html` — bespoke, standalone at
:8000, same weather palette as pages 1–3, chips between visual and definition
(layout invariant), CellScope-style interactivity, **zero questions on the
page** (questions come in Phase 2, derived from the page).

Content structure (PDF-grounded; cloud facts from the NOAA NESDIS K-12
"Types of Clouds" page — URL verified 200 on 2026-12-30; weather-term
definitions cross-checked against CK-12 Middle School Earth Science humidity +
air-masses lessons and the NWS glossary at weather.gov/glossary — verified
200; noaa.gov/jetstream glossary pages block server-side fetches with 403, do
not cite them):
- **Cloud Chart** — the altitude chart: high clouds (16,500–45,000 ft: cirrus,
  cirrostratus, cirrocumulus), mid clouds (6,500–23,000 ft: altocumulus,
  altostratus), low clouds (<6,500 ft: cumulus, stratus, stratocumulus,
  cumulonimbus) — with NESDIS's weather predictions per type ("a change is on
  its way", "rain or snow within 24 hours", etc.). Interactive altitude
  diagram (inline SVG) + explorer chips.
- **The Big Four** — cirrus (feathery ice crystals), cumulus (cotton balls,
  fair weather), stratus (flat sheets, fog-on-hills), cumulonimbus (the
  thunderstorm tower — rain, hail, tornadoes).
- **Special Clouds** — lenticular (flying-saucer), orographic (mountain-forced,
  thunderstorm precursor), contrails (jet exhaust ice).
- **Weather Terms** — basic vocabulary cards: humidity, dew point, air mass,
  front, precipitation, forecast.
- **Big Ideas** — recap cards.

Images: `study-pages/images/clouds/` via
`generate_comfy_weather.py --cat clouds --steps 35` (35 steps per Robb's
2026-12-29 directive; de-captioned prompt style per the re-roll lesson —
pure visual description, NO "Teaches:" sentence, explicit no-text
instruction). 8 slugs: cirrus, cumulus, stratus, stratocumulus,
altocumulus, cumulonimbus, lenticular, halo. 3 candidates/slug,
`genlog-comfy.json` provenance, montage review, `picks.json` verdicts,
winners promoted to `<slug>.png`. No audio (no PDF hook for this subject).

Per-page gate (from the contract):
- extracted-JS `node --check` clean; div/section balance; all JS ids present.
- every chip/interaction browser-tested at :8000; zero console errors; zero
  broken images after winners are promoted.
- image refs all on disk before handing back.

When done: present the page to Robb for review — **approved per page before
integration**; record the verdict, then move to the next category.