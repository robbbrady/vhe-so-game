# 08d kickoff prompt — The Atmosphere

Saved 2026-12-30 — the page-build prompt for chunk 08 Phase 1, category 3 of 7.
Convention: every chunk kickoff prompt gets a copy saved in the repo,
alongside its contract — `docs/chunks/<id>-kickoff.md`.

---

Build the **The Atmosphere** study page for the Weather or Not lane
(chunk 08, `docs/chunks/08.md`).

Context refresh first, in this order:
1. AGENTS.md — the project rules.
2. CURRENT_STATE.md — the chunk-08 notes (pages-first lane).
3. docs/chunks/08.md — the contract. Implement as written; escape-hatch rule
   applies (stop and record, never expand scope).
4. `baseline data/Weather or Not Directions 2027.pdf` — the PDF gate. This page
   covers the PDF bullet "the atmosphere."

The page: `study-pages/atmosphere.html` — bespoke, standalone at
:8000, same weather palette as pages 1–2, chips between visual and definition
(layout invariant), CellScope-style interactivity, **zero questions on the
page** (questions come in Phase 2, derived from the page).

Content structure (PDF-grounded; facts cross-checked against NASA Space Place
layer pages — troposphere, stratosphere, mesosphere, thermosphere, exosphere,
Earth's Atmosphere, aurora, ionosphere — all URLs verified 200 on 2026-12-30;
`spaceplace.nasa.gov/meteors/en/` is 404, do not cite it):
- **Jacket for the Planet** — what the atmosphere does: keeps us warm, gives
  oxygen to breathe, where weather happens; the orange-peel comparison (thin
  relative to Earth); composition 78% nitrogen / 21% oxygen / 1% argon +
  water vapor + carbon dioxide.
- **Layers explorer** — the five layers ground-up with clickable SVG stack
  diagram: Troposphere ("tropos" = change; 5–9 mi / 8–14 km thick; weather,
  clouds, breathing air; ¾ of the atmosphere's mass), Stratosphere ("strat" =
  layer; 22 mi / 35 km; calm layered air, no storms; ozone layer absorbs most
  UV), Mesosphere ("meso" = middle; 22 mi / 35 km; meteors burn up here —
  friction makes heat), Thermosphere ("thermo" = heat; up to 4,500°F but you
  would feel cold — too few molecules; no sound travels; ISS + satellites),
  Exosphere ("exo" = outside; ~6,200 mi / 10,000 km, almost as wide as Earth;
  sparse hydrogen/helium; edge of space).
- **Light shows & shields** — ozone layer (UV shield), meteor streaks
  (shooting stars burn in the mesosphere), aurora (solar particles ride
  magnetic field lines to the poles; oxygen → green/red, nitrogen → blue/
  purple; borealis north / australis south), ionosphere bonus (radio
  reflections + where auroras live).
- **Big Ideas** — recap cards (layer↔feature pairs, name-meanings, thickness
  order, why the atmosphere matters).

Images: `study-pages/images/atmosphere/` via
`generate_comfy_weather.py --cat atmosphere --steps 35` (35 steps per Robb's
2026-12-29 directive; prompt style per the re-roll lesson — pure visual
description, NO "Teaches:" sentence, explicit no-text instruction). 8 slugs:
layer-troposphere, layer-stratosphere, layer-mesosphere, layer-thermosphere,
layer-exosphere, ozone-layer, aurora, atmosphere-jacket. 3 candidates/slug,
`genlog-comfy.json` provenance, montage review, `picks.json` verdicts,
winners promoted to `<slug>.png`. No audio (no PDF hook for this subject).

Per-page gate (from the contract):
- extracted-JS `node --check` clean; div/section balance; all JS ids present.
- every chip/interaction browser-tested at :8000; zero console errors; zero
  broken images after winners are promoted.
- image refs all on disk before handing back.

When done: present the page to Robb for review — **approved per page before
integration**; record the verdict, then move to the next category.