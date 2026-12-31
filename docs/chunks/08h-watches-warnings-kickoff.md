# 08h kickoff prompt — Watches, Warnings & Safety

Saved 2026-12-31 — the page-build prompt for chunk 08 Phase 1, category 7 of 7.
Convention: every chunk kickoff prompt gets a copy saved in the repo,
alongside its contract — `docs/chunks/<id>-kickoff.md`.

---

Build the **Watches, Warnings & Safety** study page for the Weather or Not
lane (chunk 08, `docs/chunks/08.md`). Last page of Phase 1.

Context refresh first, in this order:
1. AGENTS.md — the project rules.
2. CURRENT_STATE.md — the chunk-08 notes (pages-first lane).
3. docs/chunks/08.md — the contract. Implement as written; escape-hatch rule
   applies (stop and record, never expand scope).
4. `baseline data/Weather or Not Directions 2027.pdf` — the PDF gate. This
   page covers the PDF bullets **"weather safety"** and **"watches/warnings"**.
   Page 6 already covers hazard science (tornado/hail/lightning mechanics) —
   keep hazard explanations here to what the alert means and what to do.

The page: `study-pages/watches-warnings-safety.html` — bespoke, standalone at
:8000, same weather palette as pages 1–6, chips between visual and definition
(layout invariant), CellScope-style interactivity, **zero questions on the
page**.

Content structure (PDF-grounded; sources verified 2026-12-31):
- **The Alert Ladder** — the NWS alert levels as a clickable ladder/explorer:
  Advisory = *Be Aware* (nuisance-level), Watch = *Be Prepared!* (conditions
  favorable, large area — issued by SPC/NHC), Warning = *Take Action!*
  (occurring or imminent, city-sized area, issued by local forecast office),
  Tornado Emergency = NWS's highest alert level (violent tornado touched
  down, catastrophic damage confirmed).
- **Alerts by Hazard** — explorer cards: Tornado, Severe Thunderstorm,
  Flood (incl. Flash Flood Warning — move to high ground; can develop in
  minutes–hours even where it isn't raining), Winter (Blizzard Warning:
  gusts ≥35 mph, visibility <1/4 mile, ≥3 hours — do not travel; if stranded
  stay with the vehicle; Ice Storm ~1/4 inch; Wind Chill), Hurricane
  (Hurricane Watch: 74+ mph possible, issued ~48h before tropical-storm-force
  winds; Tropical Storm Watch: 39–73 mph; forecast cone = center stays inside
  ~60–70% of the time, hazards extend well outside it).
- **Safety Moves** — hazard-by-hazard what-to-do cards:
  - Lightning: *"When Thunder Roars, Go Indoors!"* — hearing thunder means
    you're within striking distance; substantial buildings + hard-topped
    vehicles safe; rain shelters/small sheds/open vehicles NOT safe; indoors:
    no plugged-in devices, plumbing or corded phones (cell/cordless safe),
    away from windows/doors, don't lie on garage/concrete floors; don't go
    out too soon after the rain stops.
  - Flood: *Turn Around Don't Drown* — 6 inches of fast-moving water knocks
    over an adult, 12 inches carries away most cars, 2 feet carries away SUVs
    and trucks; never drive or walk into flood water.
  - Tornado warning: interior room on the lowest floor of a sturdy building,
    avoid windows; mobile home/vehicle/outdoors → closest substantial
    shelter; never try to outrun a tornado in a vehicle.
  - Winter: don't travel; stranded → stay with the vehicle.
- **Getting the Alerts** — NOAA Weather Radio: broadcasts official NWS
  warnings/watches/forecasts 24/7/365; "All Hazards" network with the FCC
  Emergency Alert System; 1,000+ transmitters covering all 50 states; seven
  VHF frequencies 162.400–162.550 MHz; "Voice of NOAA's National Weather
  Service". Plus emergency-kit basics (photo card).
- **Big Ideas** — recap cards.

Images: `study-pages/images/watches-warnings/` via
`generate_comfy_weather.py --cat watches-warnings --steps 35` (35 steps per
Robb's 2026-12-29 directive; de-captioned prompt style — pure visual
description, NO "Teaches:" sentence, explicit no-text instruction; category +
8 slugs already added to the generator 2026-12-31, uncommitted until page
lands). 8 slugs: watch-sky, warning-supercell-town, lightning-night-house,
flooded-road-car, snow-stranded-car, hurricane-wind-town, emergency-kit,
storm-window-view. 3 candidates/slug, `genlog-comfy.json` provenance, montage
review, `picks.json` verdicts, winners promoted to `<slug>.png` with checksum
verification. No audio (no PDF hook for this subject).

Launch note: run the batch only AFTER the severe-weather batch (page 6)
finishes — the generator is sequential and the GPU handles one batch at a
time.

Sources (all fetched + verified 2026-12-31 via SearXNG):
- https://www.weather.gov/safety/tornado-ww — Understand Tornado Alerts
  (Watch/Warning/Emergency tiers, who issues, area sizes, actions).
- https://www.weather.gov/safety/thunderstorm-ww — Understand Severe Weather
  Alerts (severe thunderstorm Watch vs Warning).
- https://www.weather.gov/safety/flood-watch-warning — Flood Watch/Warning/
  Advisory + Flash Flood Warning definitions.
- https://www.weather.gov/safety/flood-turn-around-dont-drown — 6"/12"/2ft
  flood-depth numbers, "never safe to drive or walk into flood waters".
- https://www.weather.gov/safety/hurricane-ww — Hurricane Watch (74 mph, 48h
  lead), Tropical Storm Watch (39–73 mph), forecast cone 60–70%.
- https://www.weather.gov/safety/winter-ww — Blizzard Warning (35 mph gusts,
  1/4 mile, 3 hours), Winter Storm/Ice Storm/Wind Chill/Lake Effect Snow
  warnings, watches = be prepared.
- https://www.weather.gov/safety/lightning-safety-overview — "When Thunder
  Roars, Go Indoors!", safe/unsafe places, indoor dos/don'ts.
- https://www.weather.gov/nwr — NOAA Weather Radio: 24/7 broadcasts, All
  Hazards, 1000+ transmitters, 7 frequencies.

Per-page gate (from the contract):
- extracted-JS `node --check` clean (keep JS data strings single-line —
  page-5 lesson); div/section/svg balance; all JS ids present.
- every chip/interaction browser-tested at :8000; zero console errors; zero
  broken images after winners are promoted.
- image refs all on disk before handing back.

When done: present the page to Robb for review — **approved per page before
integration**; record the verdict, then move to Phase 2 (questions derived
from the seven approved pages).