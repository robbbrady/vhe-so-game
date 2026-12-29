# Chunk 07b kickoff — "Putting It Together" study page

**Date:** 2026-12-29 · **Lane:** Backyard Biologist (chunk 07b, final page) ·
**Page:** `study-pages/putting-it-together.html`

## Grounding (extracted 2026-12-29)

Bank: `data/backyard-biologist.json`, category **"Putting It Together"** —
14 questions, 3 topics:

- **Food chains & roles (5):** v095 (correct four-step chain), v096
  (producer/consumer/decomposer matching), v066 (rattlesnake predator pair:
  Coyote + Eastern Kingsnake), v067 (Gopher Tortoise = primary consumer in
  Grass→Tortoise→Bobcat), v068 (Eastern Narrow Mouth Toad feeds mostly on
  ants).
- **Habitat, keystones & adaptations (5):** v097 (clearing dead trees/brush
  evicts Barred Owl cavities, Hercules-beetle larval wood, Carpenter Ant
  nests, denning cover), v098 (keystone = effect far beyond numbers;
  Gopher Tortoise burrows 350+ species, Beaver dams build wetlands), v099
  (adaptation = trait aiding survival/reproduction; structural: Mole feet,
  Barn Owl face; behavioral: Opossum playing dead, Monarch migration), v069
  (Marbled Salamanders + American Toads breed in fishless temporary pools —
  fish eat eggs/young that can't flee), v070 (Copperhead hourglass bands
  blend into leaves — camouflage).
- **Seed dispersal & spreading (4):** v100 (ways list organisms move each
  other: jays/chipmunks plant oaks, birds spread berry seeds, bees/Monarchs
  carry pollen, ticks ride deer), g032 (Blue Jays + chipmunks bury acorns and
  forget some → new oaks), g033 (Lone Star Tick rides a host such as
  White-tailed Deer), r065 (bumblebees gone → fewer Blackberry berries;
  pines/oaks are wind-pollinated).

Study facts: `data/study/backyard-biologist.json` → 4 sourced facts
(NatGeo Food Web, NatGeo Keystone Species, UGA SREL Copperhead, USDA
Bumble Bee).

## Teaching-point map

| Section | Teaches |
|---|---|
| 1. Who Eats Whom (`#chains`) — two chain diagrams (direction rule) + role explorer (producer / consumer / decomposer / primary consumer / predator / ant specialist) | v095, v096, v066, v067, v068 |
| 2. Home Sweet Home (`#homes`) — dead-wood eviction explorer, keystone photo cards (tortoise + beaver), structural-vs-behavioral compare, copperhead camouflage card, fishless-pool card | v097, v098, v099, v069, v070 |
| 3. Delivering the Goods (`#delivery`) — delivery explorer (Blue Jay, Chipmunk, Bumblebee, Monarch, Lone Star Tick) + berry-brigade card | v100, g032, g033, r065 |
| 4. Big Ideas (`#ideas`) — the four sourced facts + chain-direction rule | integration of all |

## Images

No new slugs — the category reuses other categories' final winners
(lane note: "reuses other categories' images — no slugs of its own"):

- Section 1 explorer: `plants/red-oak-leaf` (producer/oak), `mammals/bobcat`
  (consumer), `insects/hercules-beetle` (decomposer),
  `reptiles-amphibians/gopher-tortoise` (primary consumer),
  `mammals/coyote` (predator),
  `reptiles-amphibians/eastern-narrow-mouth-toad` (ant specialist)
- Section 2: eviction explorer `birds/barred-owl`,
  `insects/hercules-beetle`, `insects/carpenter-ant`, `mammals/opossum`,
  `mammals/grey-fox`, `mammals/eastern-chipmunk`; keystone cards
  `reptiles-amphibians/gopher-tortoise`, `mammals/beaver`;
  `reptiles-amphibians/copperhead`; `reptiles-amphibians/marbled-salamander`
- Section 3: delivery explorer `birds/blue-jay`,
  `mammals/eastern-chipmunk`, `insects/bumblebee`, `insects/monarch`,
  `insects/lone-star-tick`; berry card `plants/blackberry-fruit`

Chain diagrams use emoji nodes (no photos) — the direction rule is the point,
not species ID.

## Lane rules

- Escape hatch first — stop and record, never improvise.
- Zero questions on the page; no audio (bird-calls-only rule ended with Birds).
- Gates: `node --check` on the script block · image refs audit (all on disk) ·
  browser pass at :8000 · check.py only after manifest entry (post-approval).
- Robb reviews the page before `data/manifest.json` gains
  `"Putting It Together": "study-pages/putting-it-together.html"`.
- Commit only intended files; never push — after this page the lane is done,
  but pushing stays Robb's call.

## Review feedback (2026-12-29, in-session)

None requested — Robb approved the built page as-is ("approve"). One
self-caught fix during my own screenshot review: the four-step chain
diagram wrapped to two rows at narrow window widths, muddying the
direction lesson. Fixed with a media query — chains stay one row on
desktop and stack vertically with down-arrows under 900px, so no step
ever hides off-screen (verified: single-row on wide, all nodes visible
and unscrolled at 635px).

**Robb approved 2026-12-29** → integrated: manifest `studyPages` gains
`"Putting It Together"`, check.py "7 embedded study page(s)" exit 0,
in-app Guest embed verified (row embeds the page; 4 sections, 17 chips,
2 chains, no broken images), zero console errors. **Backyard Biologist
lane complete — all 7 pages.** Push remains Robb's call.
