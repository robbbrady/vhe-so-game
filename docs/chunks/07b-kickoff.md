# 07b kickoff prompt

Saved 2026-12-28 — the prompt for the Backyard Biologist study-page lane
(Robb-led; Plants first). Same convention as every chunk: the kickoff prompt
gets a copy in the repo, alongside its contract.

---

Continue the Backyard Biologist study-page work in this repo (VHE-SO-Game).

Context refresh first, in this order:
1. AGENTS.md — the project rules (incl. the amended image invariant: locally
   generated images with provenance allowed).
2. CURRENT_STATE.md — the handoff (Backyard lane section: palette, image
   policy, work order).
3. docs/chunks/07b.md — the lane contract (zero questions, quality gate per
   image, Draw Things recipes, provenance, escape hatch).
4. PLAN.md — the roadmap; note the Backyard pages precede chunks 08–13.

The unit: `study-pages/plants.html` — the Plants study page (51 questions'
worth of facts across 7 topics), SSN/CellScope design language, backyard
palette (`#2f6b3a` / `#5fb36f`), zero questions, lifelike images from
`study-pages/images/plants/`.

Order of work: generate the image batch (`generate.py`, fast recipe; escalate
failures with `--escalate <slugs>` to the slow 35/5.0 recipe) → visually
verify every image against the exact ID feature it teaches → build the page →
run the contract's verification gate → hand back for Robb's review.

Acceptance gates (all of them, before handing back):
- Extracted script block: `node --check` clean.
- Every referenced image on disk + quality-gated; `genlog.json` complete.
- Covers all 7 topics; nothing contradicts the 2026 GAESO PDF.
- Browser pass at :8000 with zero console errors and zero failed requests.
- No integration until Robb approves; then one manifest `studyPages` entry,
  a PLAN.md Progress Log row, and a CURRENT_STATE.md refresh.

Escape hatch: an image that misleads even at the slow recipe gets no photo —
SVG/text for that fact, and record why in CURRENT_STATE.md.
