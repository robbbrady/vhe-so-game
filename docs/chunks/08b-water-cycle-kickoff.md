# 08b kickoff prompt — Water Cycle & States of Water

Saved 2026-12-29 — the page-build prompt for chunk 08 Phase 1, category 1 of 7.
Convention: every chunk kickoff prompt gets a copy saved in the repo,
alongside its contract — `docs/chunks/<id>-kickoff.md`.

---

Build the **Water Cycle & States of Water** study page for the Weather or Not
lane (chunk 08, `docs/chunks/08.md`).

Context refresh first, in this order:
1. AGENTS.md — the project rules.
2. CURRENT_STATE.md — the chunk-08 notes (pages-first lane).
3. docs/chunks/08.md — the contract. Implement as written; escape-hatch rule
   applies (stop and record, never expand scope).
4. `baseline data/Weather or Not Directions 2027.pdf` — the PDF gate. This page
   covers the PDF bullets "states of water" and "the water cycle" only.

The page: `study-pages/water-cycle.html` — bespoke, standalone at :8000,
weather palette (deep-storm navy, sun/rain/ice accents), chips between visual
and definition everywhere (the Birds-era layout invariant), CellScope-style
interactivity, **zero questions on the page** (questions come in Phase 2,
derived from the page).

Content structure (all PDF-grounded; facts cross-checked against NOAA's water
cycle resource collection and USGS water science school):
- **States explorer** — Ice & Snow (solid), Liquid Water, Water Vapor (gas);
  0 °C / 100 °C thresholds; vapor is invisible; ice floats.
- **Phase changes explorer** — Melting, Freezing, Evaporation, Condensation,
  Sublimation, Deposition; heat in/heat out; the two that skip the liquid.
- **The Cycle** — labeled inline-SVG diagram (sun, clouds, rain, mountain,
  ocean, arrows) + 8-step explorer: Evaporation, Transpiration, Condensation,
  Precipitation, Collection, Runoff, Infiltration, Groundwater; 97.5% saltwater
  (NOAA); sun as the engine.
- **Falling Water explorer** — Rain, Snow, Sleet, Hail, Dew, Fog; hail as a
  thunderstorm updraft onion; fog = cloud at ground level.
- **Big Ideas** — six recap cards (closed loop, clouds aren't vapor, one
  molecule three outfits, ice floats/expands, follow one drop, freshwater is
  locked away).

Images: `study-pages/images/water-cycle/` via `generate_comfy_weather.py`
(same ComfyUI recipe as the BB lane — prompts name the taught feature, 3
candidates/slug, `genlog-comfy.json` provenance, montage-strip review,
`picks.json` verdicts). 20 slugs; winners promoted to `<slug>.png`.
No audio (no PDF hook for this subject).

Per-page gate (from the contract):
- extracted-JS `node --check` clean; div/section balance; all JS ids present.
- every chip/interaction browser-tested at :8000; zero console errors other
  than image 404s until winners are promoted; zero failed requests after.
- image refs all on disk before handing back.

When done: present the page to Robb for review — **approved per page before
integration**; record the verdict, then move to the next category.