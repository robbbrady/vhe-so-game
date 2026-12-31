# 08g kickoff prompt — Severe Weather

Saved 2026-12-31 — the page-build prompt for chunk 08 Phase 1, category 6 of 7.
Convention: every chunk kickoff prompt gets a copy saved in the repo,
alongside its contract — `docs/chunks/<id>-kickoff.md`.

---

Build the **Severe Weather** study page for the Weather or Not lane
(chunk 08, `docs/chunks/08.md`).

Context refresh first, in this order:
1. AGENTS.md — the project rules.
2. CURRENT_STATE.md — the chunk-08 notes (pages-first lane).
3. docs/chunks/08.md — the contract. Implement as written; escape-hatch rule
   applies (stop and record, never expand scope).
4. `baseline data/Weather or Not Directions 2027.pdf` — the PDF gate. This page
   covers the PDF bullets "types of severe weather", "severe weather
   photographs", and "major weather events or disasters from past years".
   Safety drills and watch/warning vocabulary live on page 7 — keep safety here
   to a short teaser only.

The page: `study-pages/severe-weather.html` — bespoke, standalone at :8000,
same weather palette as pages 1–5, chips between visual and definition (layout
invariant), CellScope-style interactivity, **zero questions on the page**.

Content structure (PDF-grounded; sources verified at build time):
- **What Counts as Severe** — NWS criteria: tornado, hail ≥ 1 inch, winds ≥
  58 mph.
- **Thunderstorms & Lightning** — clickable storm life-cycle diagram (towering
  cumulus → mature → dissipating) + explorer; lightning facts (lightning channel
  several times hotter than the Sun's surface; thunder = air exploding outward
  along the channel; lightning heats air faster than it can spread).
- **Tornadoes** — how a supercell spawns a funnel; clickable tornado anatomy or
  formation diagram; EF-scale ratings explained kid-simply (damage-based
  rating, not a video-game ladder); funnel photo.
- **Hail** — grows layer by layer in updrafts like an onion; sizes; photo.
- **Straight-Line Winds** — downburst/microburst; damage pattern in one
  direction vs tornado swirl.
- **Major Events & Other Wild Weather** — flood, blizzard, hurricane cards
  ("major weather events or disasters" bullet), each with one memorable fact.
- **Big Ideas** — recap cards.

Images: `study-pages/images/severe-weather/` via
`generate_comfy_weather.py --cat severe-weather --steps 35` (35 steps per
Robb's 2026-12-29 directive; de-captioned prompt style — pure visual
description, NO "Teaches:" sentence, explicit no-text instruction). 8 slugs:
lightning-strike, tornado-funnel, hailstones, shelf-cloud, downburst-trees,
flood-street, blizzard-road, hurricane-space. 3 candidates/slug,
`genlog-comfy.json` provenance, montage review, `picks.json` verdicts, winners
promoted to `<slug>.png` with checksum verification. No audio (no PDF hook for
this subject).

Per-page gate (from the contract):
- extracted-JS `node --check` clean (keep JS data strings single-line —
  page-5 lesson); div/section/svg balance; all JS ids present.
- every chip/interaction browser-tested at :8000; zero console errors; zero
  broken images after winners are promoted.
- image refs all on disk before handing back.

When done: present the page to Robb for review — **approved per page before
integration**; record the verdict, then move to the next category.
