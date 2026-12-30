# 08c kickoff prompt — Weather Instruments

Saved 2026-12-29 — the page-build prompt for chunk 08 Phase 1, category 2 of 7.
Convention: every chunk kickoff prompt gets a copy saved in the repo,
alongside its contract — `docs/chunks/<id>-kickoff.md`.

---

Build the **Weather Instruments** study page for the Weather or Not lane
(chunk 08, `docs/chunks/08.md`).

Context refresh first, in this order:
1. AGENTS.md — the project rules.
2. CURRENT_STATE.md — the chunk-08 notes (pages-first lane).
3. docs/chunks/08.md — the contract. Implement as written; escape-hatch rule
   applies (stop and record, never expand scope).
4. `baseline data/Weather or Not Directions 2027.pdf` — the PDF gate. This page
   covers the PDF bullets "weather instruments and their functions" and
   "make readings using actual simple scientific weather instruments such as
   thermometers, barometers, and anemometers."

The page: `study-pages/weather-instruments.html` — bespoke, standalone at
:8000, same weather palette as page 1 (water-cycle), chips between visual and
definition (layout invariant), CellScope-style interactivity, **zero questions
on the page** (questions come in Phase 2, derived from the page).

Content structure (PDF-grounded; facts cross-checked against the NWS
weather-instruments handout PDF, NOAA JetStream air-pressure, CK-12 middle
school earth science, and NCSU ECONet — all URLs verified 200):
- **Instruments explorer** — the six standard surface instruments:
  Thermometer (temperature, °F/°C), Barometer (atmospheric pressure),
  Anemometer (wind speed, cups proportional), Wind Vane (direction — always
  "coming FROM"), Rain Gauge (precipitation depth; bucket+ruler → tipping
  bucket), Hygrometer (humidity = water vapor in the air).
- **Taking Readings** — six cards on how to read the big three the PDF names
  (thermometer, barometer, anemometer) plus vane/gauge/hygrometer reading
  rules; NOAA falling-barometer fact (high wind; thunder in hot weather).
- **Sky Watchers** — weather balloons (rise until they burst), satellites
  (constant data from above), radar (waves bounce off precipitation), and
  weather models as the payoff.
- **Big Ideas** — six recap cards (tool↔measurement pairs, wind named by
  source, falling pressure, H/L on maps, speed vs direction, ground-to-orbit
  data team).

Images: `study-pages/images/instruments/` via
`generate_comfy_weather.py --cat instruments` (same ComfyUI recipe; prompts
name the taught feature, 3 candidates/slug, `genlog-comfy.json` provenance,
montage review, `picks.json` verdicts). 8 slugs; winners promoted to
`<slug>.png`. No audio (no PDF hook for this subject).

Per-page gate (from the contract):
- extracted-JS `node --check` clean; div/section balance; all JS ids present.
- every chip/interaction browser-tested at :8000; zero console errors other
  than image 404s until winners are promoted; zero failed requests after.
- image refs all on disk before handing back.

When done: present the page to Robb for review — **approved per page before
integration**; record the verdict, then move to the next category.
