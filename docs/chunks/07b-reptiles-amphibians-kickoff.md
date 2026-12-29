# Kickoff — Reptiles & Amphibians study page (chunk 07b)

**Date:** 2026-12-29 · Robb: "lets move on to the next category" (after the
Mammals page was approved, integrated, committed `cd15e93`, and the v063
grey-fox data fix landed in `60356a1`).

## Scope

`study-pages/reptiles-amphibians.html` — standalone single-file page in the
SSN design language, Backyard greens palette, **zero questions, no audio**
(no herp-sound hook in the PDF or bank). Robb review gate before any
manifest integration, same as Plants/Birds/Mammals.

## Grounding

- **36 bank questions** across 4 topics (`data/backyard-biologist.json`):
  - Reptile vs amphibian — 11 q (v041/v042/v052/v053/v054/v055/v047/r047/r048/r049/r050, g015)
  - Venomous snakes — 15 q (v043–v047, g016, r035–r043)
  - Gopher Tortoise & keystones — 4 q (v048/v049/g018/r044)
  - Lizards, skinks & turtles — 6 q (v050/v051/v056, g017/r045/r046)
- **5 sourced study facts** (`data/study/backyard-biologist.json`, UGA
  Savannah River Ecology Lab ×2, Gopher Tortoise, Northern Copperhead).
- **12 species on the 2026 list**: 8 reptiles (Eastern Kingsnake, Copperhead,
  Cottonmouth, Timber Rattlesnake, Gopher Tortoise, Green Anole,
  Southeastern Five-Lined Skink, Common Snapping Turtle) + 4 amphibians
  (American Toad, Eastern Narrow Mouth Toad, Southern Leopard Frog, Marbled
  Salamander) — v042/g015.
- **13 images** promoted from `images/reptiles-amphibians/picks.json`
  winners. NOTE: `copperhead-jack` is **not a 13th species** — it's the
  baby-copperhead caudal-luring shot (r036), used in the Snake Lab section.

## Grounding decisions (PDF gate)

- The bank says the list has **three venomous snakes, all pit vipers**
  (v043). The sourced fact mentions **four** Georgia venomous snakes
  including the eastern coral snake — the coral snake is NOT on the 2026
  list, so the page teaches the three on the list only. (Recorded here so
  the discrepancy is documented, not absorbed.)
- Page follows bank explanations for all ID features (copperhead hourglass
  bands narrow-on-top/wide-on-sides; kingsnake chain pattern + rounded head +
  constriction; cottonmouth gaping + rarely climbs; rattlesnake black tail +
  keratin rings + ambush-then-scent-track; toad parotoid glands; narrow-mouth
  toad pointed snout/ants-termites; leopard frog round spots + jaw stripe;
  marbled salamander fall land-breeding, rain-flood hatching).

## Lane rules

- Escape hatch first — stop and record, never improvise.
- Gates: `node --check` on the script block · image refs audit · browser pass
  at :8000 · check.py after manifest entry (only post-approval).
- Commit only intended files; never push (public Pages repo — Robb's call).
