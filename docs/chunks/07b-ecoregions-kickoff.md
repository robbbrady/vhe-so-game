# Kickoff — Georgia Ecoregions study page (chunk 07b)

**Date:** 2026-12-29 · Robb: "go" (after Insects & Arachnids approved,
integrated `7d96f0c`).

## Scope

`study-pages/ecoregions.html` — standalone single-file page in the SSN design
language, Backyard greens palette, **zero questions, no audio**. Robb review
gate before any manifest integration.

## Grounding

- **Bank category is named "Georgia Ecoregions"** (not "Ecoregions") —
  manifest entry must match: `"Georgia Ecoregions"`.
- **25 bank questions** across 2 topics (`data/backyard-biologist.json`):
  - Ecoregion names & features — 14 q (v085/v086/v087/v091/g030/r093–r101)
  - Soil & ecoregion species — 11 q (v088/v089/v090/v092/v093/g029/r097/r102/r103/r104)
- **6 sourced study facts** (`data/study/backyard-biologist.json`, Georgia
  Ecoregions key): U.S. EPA ×2, New Georgia Encyclopedia, U.S. Forest Service
  (Brasstown Bald 4,784 ft), USFWS (Okefenokee), NC State Extension (longleaf
  pine + fire).
- **The six ecoregions** (v085): Blue Ridge, Ridge and Valley, Piedmont,
  Southeastern Plains, Southwestern Appalachians, Southern Coastal Plains.
- **6 landscape images** promoted from `images/ecoregions/picks.json` winners
  (all 6 used; no behavior/sign slugs in this category).

## Key teaching points from the bank

- **Soil is the answer** to "why does a species live where it does" (g029):
  sandy fast-draining Coastal Plain (pines, tortoise burrows) vs heavy red
  clay Piedmont (mixed hardwoods) — v088/v089.
- **Piedmont** = Atlanta's ecoregion, "foot of the mountain," red clay +
  rolling hills between mountains and coastal plain; Fall Line = its southern
  edge, below it the flatter sandier Southeastern Plains (v086/v100/r095).
- **Ridge and Valley** = named for shape: long narrow parallel ridges + wide
  flat valleys, wave pattern NW Georgia; fertile limestone valleys farm,
  steep ridges stay forested; springs and caves; limestone valleys (v091/g030/r098).
- **Blue Ridge** = Georgia's oldest/highest mountains, Brasstown Bald
  4,784 ft, cool clear fast streams (v087/r093).
- **Southwestern Appalachians** = far NW corner only; Lookout & Sand
  Mountains flat-topped plateaus; moist ravines hold yellow poplar/beech/
  sugar maple, dry summits oaks + shortleaf pine (r096/r103).
- **Southeastern Plains** = peanuts/cotton/soybeans/pecans farmland; Sand
  Hills dominated by longleaf pine + turkey oak; Dougherty Plain sinkholes/
  springs/limesink ponds from dissolved limestone (r097/r102/r104).
- **Southern Coastal Plains** = lowest land, Sea Islands, barrier islands,
  tidal marshes (live oak + palmetto); Okefenokee Swamp tea-colored water +
  peat beds; salt marshes/beaches — Gopher Tortoise country (v094/r094/r101).
- **Generalist vs specialist**: Coyote/Raccoon/Bobcat (any 3 of the 12) live
  in all six ecoregions; Black Bear needs large unbroken forest + mast + dens
  + few people → only 3 GA areas (N Georgia mountains, Ocmulgee River
  corridor, Okefenokee) — Atlanta metro is NOT one (v090/v092/v093/g031).

## Lane rules

- Escape hatch first — stop and record, never improvise.
- Gates: `node --check` on the script block · image refs audit · browser pass
  at :8000 · check.py after manifest entry (only post-approval).
- Commit only intended files; never push (parked until the lane finishes).

## Review feedback (2026-12-29, in-session)

Robb reviewed the built page and requested one addition before approval: a
**generic schematic map of Georgia above the tour buttons** (Blue Ridge /
Ridge & Valley / …), with a few cities, that **shades the corresponding
ecoregion zone when each tour button is clicked**. Built as an inline SVG
(six clipped zone polygons in the same accent colors as the explorer, six
anchor cities — one per region, Dalton/Rome/Dahlonega/Atlanta/Valdosta/
Waycross, dashed Fall Line, Okefenokee marker). Zones and cities are also
directly clickable and drive the tour + explorer; chips keep the map in sync.

Geometry fixes made while inspecting the first render (recorded per the
document-don't-absorb pattern): Atlanta's dot landed inside the Ridge &
Valley zone (boundary dipped south around it) — R&V/Piedmont boundary
straightened so Atlanta sits in Piedmont; Okefenokee marker moved from
~31.7°N to its true southern position; straight northern border stretched
east so the silhouette reads as Georgia; zone outlines brightened +
Okefenokee label de-collided from Valdosta. Six cities (not Robb's 3–5) so
every region has a city anchor — offered to trim, Robb approved as-is.

**Robb approved 2026-12-29** ("loos good. approve") → integrated: manifest
`"Georgia Ecoregions"` (bank's category name), check.py "6 embedded study
page(s)", in-app Guest embed verified, zero console errors.