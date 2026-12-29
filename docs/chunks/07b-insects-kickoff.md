# Kickoff — Insects & Arachnids study page (chunk 07b)

**Date:** 2026-12-29 · Robb: "go" (after Reptiles & Amphibians approved,
integrated `46c2119`).

## Scope

`study-pages/insects.html` — standalone single-file page in the SSN design
language, Backyard greens palette, **zero questions, no audio**. Robb review
gate before any manifest integration.

## Grounding

- **32 bank questions** across 4 topics (`data/backyard-biologist.json`):
  - Insect vs arachnid — 7 q (v073/v074/g023/g024/g025/r063/r064)
  - Metamorphosis & life cycles — 8 q (v075/v076/r051/r052/g026/g027/g028)
  - Pollinators & bees — 5 q (v077/v079/v080/r053/r054)
  - Insect ID, safety & status — 12 q (v078/v081/v082/v084/r055–r062)
- **5 sourced study facts** (Missouri MDC, USFWS Monarch, NC State Extension,
  US Forest Service, UMD Extension).
- **7 animals on the 2026 list — 5 true insects** (Monarch, American
  Bumblebee, Eastern Hercules Beetle, Puss Caterpillar/Southern Flannel Moth,
  Carpenter Ant) **+ 2 arachnids** (Black Widow, Lone Star Tick) — v073.
- **7 images** promoted from `images/insects/picks.json` winners (all 7 used;
  no 8th slug).

## Grounding decisions (bank's own cautions)

- **Hercules beetle life cycle:** the bank explicitly flags that "many sources,
  including Victoria's own binder page, say three years" — the bank's answer
  (LSU AgCenter / university sources) is **larval stage ≈ 1 year, whole cycle
  ≈ 1–1.5 years** (v083/g028). Page teaches the bank's figure.
- **Monarch status:** NOT federally protected — USFWS *proposed* threatened
  listing December 2024, **no final rule** (v078). Page states exactly that.
- Buzz-pollination and waggle-dance study facts: buzz pollination explains
  the American Bumblebee (on the list); the honeybee waggle dance is
  explanation-only context (honeybee not on list) — used as a side note.
- **Black Widow re-roll (2026-12-29):** first candidate set drew the red
  hourglass on the *top* of the abdomen — contradicts the underside field
  mark the bank teaches. Prompt amended to demand a from-below view; re-rolled
  3 candidates, all ventral; new winner **c2** (cleanest textbook hourglass),
  verdict in `picks.json`. Recorded here per the document-don't-absorb rule.

## Lane rules

- Escape hatch first — stop and record, never improvise.
- Gates: `node --check` on the script block · image refs audit · browser pass
  at :8000 · check.py after manifest entry (only post-approval).
- Commit only intended files; never push (parked until the lane finishes).
