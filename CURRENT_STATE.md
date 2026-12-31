# Current State

> **Big picture:** `PLAN.md` §0 "Project objectives" (restated by Robb
> 2026-12-28) is the never-lose-the-forest section — the 3 objectives, the
> GAESO PDF coverage rule, and the PDF→categories→questions+study-pages model.
> Read it before any work in this project.

**Chunk:** 07 done + committed (2026-12-27). Template study pages shipped — one
per category in both subjects (15 pages): key facts with named https sources,
topic-grouped flip cards from the question bank, a 5-question no-write mini
quiz, mastery badge, and "Practice this category". Progress rows now open the
study page instead of launching practice directly. **Phase C exit gate passed —
v1 is complete.**
**Now:** Study-page rebuild (Robb-led session, 2026-12-28) — standalone
CellScope-style interactive learning pages, one per category, built in
`study-pages/`, each reviewed by Robb before integration into the app.
**Baselines pulled (2026-12-28):** all official event materials are now in
`baseline data/` from https://www.georgiascienceteacher.org/GAESO/ —
Backyard Biologist (2026, the only version on the site), Weather or Not,
Disease Detectives, Data Crunchers, Deep Blue Sea, No Bones About It (2027
PDFs), and Rock Hound (**published as a .docx, not a PDF** — "REVISED 2027").
SSN re-downloaded and sha256-verified byte-identical to the existing copy.
Directory stays untracked like the SSN PDF (reference convention: out of the
repo); commit decision is Robb's.
**Work order (Robb, 2026-12-28):** finish the interactive study pages for the
two live subjects (Starry Starry Night first in Robb's category order, then
Backyard Biologist) **before** starting chunks 08–13 for the six new events.
**Approved:** `study-pages/constellations.html` (Sky Explorer: 18 PDF
constellations with redrawn star maps, click-a-star info panels, season
filter; Seasonal Sky; Star-Hopping Lab; Big Ideas — zero questions) and
`study-pages/stars-deep-sky.html` (Observatory explorer: 6 PDF named stars +
nebula M42 / spiral galaxy M31 / open cluster M45 / globular cluster M13 /
comet as drawn SVG scenes with clickable parts + group filter; Starlight
spectrum; Stellar Lives stepper; Deep-Sky Field Guide — zero questions). Both
approved by Robb 2026-12-28; PLAN.md Progress Log carries the rows. Neither
page is integrated into the app yet (integration comes after the SSN set).
**Approved:** `study-pages/earth-moon-sun.html` (Orbit Theater with spin/orbit
SMIL toggles + terminator hotspots, Moon Phase Machine with 8-position orbit
view + ▶ Play-the-cycle, Eclipse Lab with solar/lunar/5°-tilt modes, Seasons
Machine with 4 positions + January-closest trap, 6 Big Ideas cards — zero
questions). Approved by Robb 2026-12-28.
**Approved:** `study-pages/planets.html` (Lineup Lab: by-distance log-scaled
orbit line + by-size largest→smallest flip, clickable planet discs/chips with
drawn portraits + year/day/moons stat grids; Extremes Board: 9 record cards
with champion portraits and why-it-won panels; 6 Big Ideas cards incl.
giveaway-features planet-ID row — zero questions). Covers all 30 bank
questions (order & size 9, extremes 11, planet ID 10). Verified: `node --check`
clean, data validation (8 planets ordered, AU monotonic, 9 valid records),
browser pass with zero console errors; three SVG attr-quoting bugs and a
size-mode label overlap found and fixed during verification. **Robb approved
2026-12-28**; PLAN.md Progress Log carries the row.
**Moons approved 2026-12-28** — PLAN.md row logged. Then Robb raised the
PDF-coverage check: **Space Missions is not in the GAESO SSN Directions 2027
PDF**, so per his guiding objective (now written into PLAN.md §0 as "The PDF
gate"): no category, no questions, no study page for anything not in the PDFs;
outside-PDF content is allowed only to explain PDF content. Applied:
Space Missions removed — 40 bank questions + 4 study facts archived to
`data/archive/space-missions-removed-2026-12-28.json`, manifest 214→174,
`tools/check.py` baseline updated to 174/7 with a comment citing the gate.
Remaining 7 categories audited topic-by-topic against the PDF: all grounded
(explicit bullets or "members of the solar system"); out-of-PDF details
(myths, mission names, extremes) stay only as explanation on study pages.
Gates: `python3 tools/check.py` + `node --check app.js` pass (411 questions
total). No Space Missions study page.
**SSN page set COMPLETE — all 7 pages built and approved 2026-12-28:**
`study-pages/constellations.html`, `stars-deep-sky.html`, `earth-moon-sun.html`,
`planets.html`, `small-bodies.html`, `moons.html`, `celestial-sphere.html`.
The last one, **Celestial Sphere** (approved 2026-12-28): Sky Dome explorer
(7 hotspots + chips — zenith, nadir, horizon, meridian, NCP/Polaris, celestial
equator, ecliptic), Sky Clock (▶ star-trail animation around Polaris + Earth
inset), Polaris & Latitude (3 modes — 90°/≈33°/0°, height = latitude with
sight line + angle arc), Ecliptic Road (23.5° tilt, equinoxes, 12 zodiac
dots), 6 Big Ideas. Zero questions; covers all 14 bank questions + the
explicit PDF bullet. Verified like the others (zero console errors; trail-dot
`insertBefore` crash + two label collisions fixed during verification).
PLAN.md Progress Log carries all seven rows.

**SSN integration APPROVED 2026-12-28 (Option A):** the 7 approved pages are
embedded in-app as the category study pages — `studyPages` map in the SSN
manifest entry, `embedPage()` iframe branch in `renderStudy()` (replace
semantics: mapped categories skip facts/flip cards/mini quiz; unmapped keep
the chunk-07 template — Backyard unchanged), `.embed` styles, and
`check_study_pages()` validation in check.py (negative-tested). Verified
in-app as Guest: all 7 load, interactions work inside the frame, Practice
preselects, Backyard still template, localStorage byte-identical, zero console
errors. PLAN.md Progress Log carries the row.

**Backyard Biologist lane = chunk 07b** (`docs/chunks/07b.md`): 7 categories,
Plants first. Robb's direction (2026-12-28): keep the rich SSN interactive
theme, swap the palette to Backyard greens (manifest accents `#2f6b3a` light /
`#5fb36f` dark), use **real lifelike images** (image policy in conventions
above). Per the locked work order, Backyard pages come before chunks 08–13.
The uncommitted explorer work below stays in the tree as reference.

**Plants page + image set COMPLETE — approved & integrated 2026-12-28.**
`study-pages/plants.html` (Leaf Lab, Seed Scatter Lab, Wild Neighbors,
poison-ivy Danger interactive, Evergreen vs Deciduous, Invasive vs Native,
Bark ID, Big Ideas — zero questions, 29 images). Image pipeline history:
Draw Things set (29/29 quality-gated, `genlog.json`) → **full ComfyUI
re-roll** (`generate_comfy.py`, chatrlabs Qwen-Image-2.1-Omni FP8 + turbo
LoRA, 8-step recipe from `~/ComfyUI`; 29 slugs × 3 candidates, resumable,
provenance `genlog-comfy.json`) → montage-strip review, verdicts in
`picks.json`. **Result: 27 ComfyUI winners swapped in, 2 kept Draw Things**
(loblolly-pine — current shows exactly 3 needles/sheath, candidates failed
the count; red-oak-acorn — current nut correctly seated in cap). Corrections
found by the gate: red-oak-leaf current misdrew bristle tips as giant
chestnut-like spines (fixed); muscadine drew dense European-style bunches
(old + v1 candidates) → re-rolled with a loose-cluster prompt override
(OVERRIDES in `generate_comfy.py`; old candidates in
`candidates/old-muscadine/`) → v2 c3 wins. Reversibility: Draw Things
originals in `old-drawthings/`. Working artifacts (`candidates/`, `montages/`,
`old-drawthings/`, `old-muscadine/` — ~270M) are in `.gitignore` — local only;
the repo carries the 29 final images + `genlog.json` / `genlog-comfy.json` /
`picks.json`. Gates: `node --check` + `check.py` exit 0, 29/29 valid PNGs,
image-reference audit clean, browser pass zero console errors (the "broken
images" flags were lazy-load artifacts — forced reloads all 200 OK).
Integration (Robb approved 2026-12-28): manifest `studyPages` map gains
`"Plants": "study-pages/plants.html"` (check.py: "1 embedded study page(s)");
verified in-app as Guest — Plants row embeds (chip clicks work inside the
frame, no template leak, Back works), Birds still template, zero console
errors. Committed as two logical commits: `c1d5940` (SSN rebuild + embed
integration) and `fbca9d8` (Plants page + re-roll + integration). NOT pushed
(public Pages repo — push is Robb's call). `study-pages/images/samples/` is
orphaned (no page references it) — deletion awaiting Robb.

**Pre-gen batch COMPLETE (Robb away ~6–7 h, 2026-12-28→29): all remaining
Backyard image categories generated + pre-picked via ComfyUI.** His plan:
generate + pick the whole catalog now, then build pages + insert images when
he's back. Catalog derived from the official 2026 list in
`baseline data/Backyard Biologist Event Description NEW 2026.pdf` (extracted:
15 birds, 13 mammals, 7 insects, 12 reptiles/amphibians + copperhead-jack =
13, 6 ecoregions; Putting It Together reuses other categories' images):
**54 slugs × 3 candidates = 162 renders — all rendered, all strips reviewed,
all verdicts committed.** Script:
`study-pages/images/generate_comfy_all.py` (`--cat <name>` per category,
`--slugs a,b` filter; same 8-step recipe; per-category
`images/<cat>/genlog-comfy.json` provenance; resumable; candidates in
`images/<cat>/candidates/`; gitignored via `images/*/candidates|montages/`).
`montage.py` takes `--dir <catdir>`.

**Verdicts — per-category `images/<cat>/picks.json` (all committed, docs-only):**
- Ecoregions (`dcd19bf`): 6/6, no re-rolls. blue-ridge c3, ridge-and-valley c1,
  piedmont c2, southeastern-plains c2, southwestern-appalachians c1,
  southern-coastal-plains c1.
- Insects (`8877119`): 7/7. monarch c1, bumblebee c2, hercules-beetle c3,
  puss-caterpillar c2, carpenter-ant c1, black-widow c2 (only true hourglass —
  c1/c3 blob markings failed the gate), lone-star-tick c1 (c3 drew TWO white
  spots — disqualified; the count gate caught it).
- Reptiles-amphibians (`3408eac`): 13/13. american-toad c2, common-snapping-turtle
  c1, copperhead c3, copperhead-jack c2 (only correct short yellow tail tip),
  cottonmouth c1, eastern-kingsnake c3, eastern-narrow-mouth-toad c1,
  five-lined-skink c2, gopher-tortoise c2, green-anole c1, marbled-salamander c3,
  southern-leopard-frog c1, timber-rattlesnake c3.
- Mammals (`b294bcc`): 13/13. armadillo c1, beaver c3, black-bear c1, bobcat c1,
  coyote c1, eastern-chipmunk c3 (both pouches visibly stuffed), grey-fox c2,
  mole c1, opossum c1, raccoon c2, red-fox c2, vole c2, white-tailed-deer c2
  (alarm tail raised).
- Birds (`a863607`): 15/15. american-robin c2, bald-eagle c2, barn-owl c2
  (c3 had a text watermark artifact bottom-right — disqualified), barn-swallow c1,
  barred-owl c1, blue-jay c1, brown-thrasher c1, carolina-chickadee c1,
  eastern-bluebird c2, great-horned-owl c1, house-wren c1, mourning-dove c3
  (c1 yellow underwash, c2 pink bill — both wrong), northern-mockingbird c1,
  red-shouldered-hawk c3, tufted-titmouse c2.

**No prompt-override re-rolls needed** — every slug has a winner that passes
its prompt's named ID feature (the gate caught marking/count errors on
black-widow + lone-star-tick, but a same-set sibling won in both cases).
Winners are NOT promoted to final filenames — insertion happens per page
build with Robb reviewing.

**Next when Robb is back: build pages per category (Birds page first, 45 q),
then the remaining 5** — SSN design language, greens palette, zero questions,
insert winner images, per-page Robb review + manifest `studyPages` entry.

**Birds page COMPLETE — approved & integrated 2026-12-29.**
`study-pages/birds.html`: Field Guide (15-species explorer from the official
2026 list), Owl Alley, Beak Lab, Nest & Egg Lab (11 builders, filters
cavity/cup/stick/mud/platform), Regulars & Visitors, Big Ideas — zero
questions, covers all 45 bank questions' topics. Robb's three review change
requests, all done: (1) selection chips moved under the photo in every
explorer (photo → chips → panel stack; iPad annoyance fixed); (2) Nest & Egg
images regenerated as a new `bird-nests` ComfyUI category — 11 slugs (`nest-
<bird>`), prompts show the bird WITH its nest/eggs and the nest type is the
ID feature (robin's gray mud band, dove's flimsy platform + exactly two eggs,
owl on bare ledge, swallow carrying mud, wren's protruding stick nest,
chickadee/titmouse/bluebird fluffy cavity linings, GHO/eagle massive stick
platforms, thrasher's leafy cup, bluebird's blue eggs). 33 renders, all 11
strips passed the montage gate — no re-rolls; verdicts in
`images/bird-nests/picks.json`, winners promoted to
`images/bird-nests/<slug>.png` (Field Guide keeps the bird-only photos in
`images/birds/`). (3) **Call Lab section** — the exam PDF allows "audio such
as bird calls", so 15 real recordings were sourced from xeno-canto.org (site
is bot-filtered against curl; searches + per-recording license checks driven
through the in-app browser; New World barn owl is listed as *Tyto furcata*).
All 15 licenses individually verified as CC BY-NC-SA 4.0; ffmpeg-compressed
to 3.4 MB of mono m4a; provenance per clip (recordist, date, location, XC id,
license) in `study-pages/audio/birds/genlog.json`. Two clips are Georgia
birds: Eastern Bluebird (Hiawassee, Towns County) + Carolina Chickadee
(Henry County). **AGENTS.md audio invariant amended 2026-12-29 (Robb):**
bird-call recordings only, CC BY-NC-SA sources, stored in repo with per-clip
source URL + recording ID + attribution. Call Lab: 15 cards with identity
clues (Barred Owl "who cooks for you" — the one call written out in the bank;
mockingbird 3-repeat vs thrasher 2-repeat counting rule) + ▶ play buttons,
one shared `Audio` object so only one clip plays.
Integration (Robb approved 2026-12-29): manifest `studyPages` gains
`"Birds": "study-pages/birds.html"` (check.py: "2 embedded study page(s)").
Gates: `node --check` clean, 26 image refs all on disk, browser pass — 11
builders → 11 distinct nest images, all filters + Call Lab play/switch/pause
tested, verified embedded in-app as Guest (all 7 sections render inside the
frame, zero console errors). Committed with the AGENTS.md amendment +
`generate_comfy_all.py` bird-nests category. NOT pushed.
**Mammals page COMPLETE — approved & integrated 2026-12-29.**
`study-pages/mammals.html`: Field Guide (13-species explorer — the pre-picked
`images/mammals/` winners), Teeth Lab (chisels/grinder/canines/omnivore mix),
Body Tools (6 carriers, structural vs behavioral), Tracks & Signs Lab (6
tap-to-reveal mystery signs), Habitat & Range (tap-all-four needs + beaver
engineer + armadillo range shift + three bear populations), Big Ideas — zero
questions, **no audio** (no mammal-sound hook in the PDF or bank, per Robb).
Robb's review change request, done: a new `mammal-signs` ComfyUI category —
6 slugs, prompts naming each ID feature (18 renders, all 6 montage strips
passed the gate, no re-rolls; verdicts in `images/mammal-signs/picks.json`).
Then (his second request) each winner was **center-cropped around the named
feature and downscaled to 640px square** (the full-width banner was cropping
the prints so claw marks didn't read) and the cards restyled with small
top-left thumbnails. Content note: the page follows the bank's own
explanation that the **Grey Fox** climbs trees — the bank's "which dog-family
member climbs" question (v063) listed Red Fox first; **fixed 2026-12-29
(Robb approved the fix):** Grey Fox moved to `choices[0]`, `answerIndex: 0`,
check.py clean.
Integration (Robb approved 2026-12-29): manifest `studyPages` gains
`"Mammals": "study-pages/mammals.html"` (check.py: "3 embedded study page(s)").
Gates: `node --check` clean, 19 image refs all on disk, all interactions
browser-tested, verified embedded in-app as Guest (Mammals row → embed
iframe), zero console errors. NOT pushed.
**Reptiles & Amphibians page COMPLETE — approved & integrated 2026-12-29.**
`study-pages/reptiles-amphibians.html`: Field Guide (12-species explorer),
Two Families (comparison panels + metamorphosis stepper), Snake Lab (3 pit
vipers + kingsnake ally), Amphibian Corner (4 species), Tortoise Town
(keystone + anole/skink/snapper), Big Ideas — zero questions, no audio.
All 13 pre-picked winners used; `copperhead-jack` is the baby-copperhead
caudal-lure shot, not a 13th species. Grounding note: bank says 3 venomous
snakes (all pit vipers); the sourced UGA fact's 4th (eastern coral snake) is
not on the 2026 list — taught the three only (kickoff doc records it).
Integration (Robb approved 2026-12-29): manifest `studyPages` gains
`"Reptiles & Amphibians"` (check.py: "4 embedded study page(s)"). Verified
in-app as Guest, zero console errors. NOT pushed.
**Push parked by Robb (2026-12-29):** commits go live as one push after the
Backyard Biologist lane finishes (Insects, Ecoregions, Putting It Together).
**Insects & Arachnids page COMPLETE — approved & integrated 2026-12-29.**
`study-pages/insects.html`: Field Guide (7 animals), Two Families (comparison
+ leg-count toggle), Life Cycles (Monarch metamorphosis stepper), Pollinators
(buzz pollination + waggle-dance bonus), Watch Out (widow/tick/Monarch
status), Big Ideas — zero questions, no audio. All 7 winners used;
**black-widow re-rolled** (first set drew the hourglass dorsally — page
teaches underside; from-below prompt, winner c2; recorded in kickoff doc +
`picks.json`). Hercules Beetle cycle at the bank's figure with the
three-years caution attached. Integration (Robb approved 2026-12-29):
manifest `studyPages` gains `"Insects & Arachnids"` (check.py: "5 embedded
study page(s)"). Verified in-app as Guest, zero console errors. NOT pushed.
Next: Ecoregions (25 q, 6 landscape images in `images/ecoregions/`).

**Georgia Ecoregions page COMPLETE — approved & integrated 2026-12-29.**
`study-pages/ecoregions.html`: One State, Six Landscapes (north-to-south
tour strip + 6-region photo explorer + **schematic Georgia SVG map** above
the tour buttons — Robb's one review request: clicking a tour button shades
the matching zone and lights its anchor city; zones/cities directly
clickable, dashed Fall Line, Okefenokee marker; in-session geometry fixes:
Atlanta re-zoned into Piedmont, Okefenokee moved to its true southern
position, label de-collision), Two Soils (sand-vs-clay: longleaf+fire,
farms, tortoise burrows vs red-clay hardwoods), Who Lives in All Six? (12
generalist chips + coyote-generalist-vs-bear-specialist), Big Ideas — zero
questions, no audio. All 6 pre-picked winners promoted to final filenames.
Bank category name is **"Georgia Ecoregions"** (not "Ecoregions") —
manifest entry matches. Integration (Robb approved 2026-12-29): manifest
`studyPages` gains `"Georgia Ecoregions"` (check.py: "6 embedded study
page(s)", exit 0). Verified in-app as Guest — "0/25 seen" row embeds the
page, map + all four sections render inside the frame, zero console errors.
NOT pushed. Next: **Putting It Together** (14 q, reuses other categories'
images — no slugs of its own). After it the Backyard lane is done → push
for Robb to make live (his call).

**Putting It Together page COMPLETE — approved & integrated 2026-12-29.
BACKYARD BIOLOGIST LANE COMPLETE — all 7 pages.**
`study-pages/putting-it-together.html`: Who Eats Whom (two chain diagrams +
direction rule + 6-role explorer), Home Sweet Home (dead-wood eviction
explorer, keystone cards, structural-vs-behavioral compare, copperhead +
fishless-pool cards), Delivering the Goods (courier explorer + berry
brigade + wind-vs-animals), Big Ideas — zero questions, no audio. All 14
bank questions covered; 19 images all reused winners (no new slugs).
Self-caught fix: chains stack vertically under 900px so no step hides.
Integration (Robb approved 2026-12-29): manifest `studyPages` gains
`"Putting It Together"` (check.py: "7 embedded study page(s)", exit 0).
Verified in-app as Guest, zero console errors.
**Now: lane done. Housekeeping (Robb approved 2026-12-29): README.md +
LICENSE (CC BY-NC-SA 4.0, whole repo — the 15 committed bird recordings are
CC BY-NC-SA and can't be relicensed MIT; attribution stays in
`study-pages/audio/birds/genlog.json`). All queued commits pushed to
`robbbrady/vhe-so-game` — site live at https://robbbrady.github.io/vhe-so-game/.**
**Now: app-shell UI pass (Robb's phone review, 2026-12-29) — done, approved,
pushed.** In-subject tabs are now **Study · Quiz · Progress**. Study tab =
plain category tile grid (emoji icon + name, no progress data — Robb's call);
each tile opens the same study page the Progress "By category" rows link to
(verified: Plants → `study-pages/plants.html` from both tabs). Progress keeps
stats/advice/mastery rows/review/data tools. Inside a subject the header shows
the icon + name big in the accent color ("🦉 Backyard Biologist"); picker cards
got subject icons + larger titles. New manifest fields: `icon` (per subject),
`categoryIcons` (per category) — data-driven like `studyPages`. Gates:
`node --check` clean, `check.py` exit 0, phone-width browser pass in both
subjects, zero console errors. **Next open work: chunks 08–13 (six new
events).**
**Now: Progress-tab origin tracking (Robb's phone review, 2026-12-29) —
done, approved.** A study page opened from the Progress tab keeps the
Progress tab highlighted (`ctx.studyFrom` records the origin in
`openStudyPage(name, from)`), and its back button reads "← Back to
progress" and returns there; Study-tile opens behave as before. Verified at
phone width both directions; `node --check` clean, `check.py` exit 0.
**Now: study-page chip relocation (Robb's phone review, 2026-12-29) —
done, approved.** The Birds-era layout (selection chips between the visual
stage and the definition panel) was missing on Plants and all 7 Starry
Night pages — 13 chip groups moved into a new `.explorer-left` wrapper
(identical CSS to the Birds pages; chip IDs/ARIA untouched, so no JS
changed). Browser-verified every group: geometry, panel updates, selection
moves; div-balance asserted on all 8 files. `node --check` clean,
`check.py` exit 0. **Next open work: chunks 08–13 (six new events).**
**Now: chunk 08 — Weather or Not lane kicked off (Robb, 2026-12-29) —
contract drafted + re-scoped per his feedback.** Pages-first order: the 7
bespoke study pages (PDF-derived, weather palette, ComfyUI image assets per
the BB pipeline) are built and approved per page **before** the bank — then
**~200 researched questions derived from the page content** (no existing
material; Robb confirmed), then subject integration. Background option (c)
approved — a weather SVG in `app.js` is the only engine touch; sky/storm
theme + icons approved as authored. Contract: `docs/chunks/08.md`; kickoff:
`docs/chunks/08-kickoff.md`. The baseline PDF is extracted (1 page, revised
9/1/2026 — content map + 7-category table in the contract). Docs committed
 as 02f9fdf. **Phase 1 in progress (2026-12-29): pages 1–2 of 7 are built
 and smoke-tested.** Page 1 `study-pages/water-cycle.html` — 4 explorers
 (3 states / 6 phase changes / 8 cycle steps + SVG diagram / 6 falling-water
 types). Page 2 `study-pages/weather-instruments.html` — 6-instrument
 explorer (thermometer / barometer / anemometer / wind vane / rain gauge /
 hygrometer), Taking Readings cards, Sky Watchers (balloon / satellite /
 radar / models), Big Ideas. Both `node --check` clean, div-balanced,
 interactions verified in-browser, zero non-image console errors. Image
 batches via `study-pages/images/generate_comfy_weather.py` are **both
 COMPLETE (2026-12-29)**: 60/60 water-cycle + 24/24 instruments renders, all
 montages reviewed, `picks.json` verdicts written for both categories, all 28
 winners promoted to `<slug>.png`. Both pages re-gated clean: instruments
 (all 8 refs load, explorer cycled, zero console) and water-cycle (all 20
 refs on disk, 23 chip clicks across the 4 explorers with zero image load
 failures, full-page scroll -> zero broken images, zero console messages). **Robb image review round 1 (2026-12-29): 9 slugs
 flagged for re-roll** — instruments: thermometer, barometer, rain-gauge,
 hygrometer (strange numbers on scales/dials → prompts now ask for clean tick
 marks, no readable numbers/letters); water-cycle: state-ice (must read as
 SNOW, not ice + one big crystal), groundwater (spring looked fake — keep c1
 composition, add believable forested mountainside behind), snow (no big
 snowflake in the middle), hail (stones too round — mix irregular lumpy
 chunks), fog (weird writing on it — pure landscape, no text). Old candidates
 parked in `candidates/old-<slug>/`, genlog entries dropped, prompts updated
 in `generate_comfy_weather.py`, global NEG extended with numbers/letters/
 words/captions/labels/writing. **35-step test verdict (2026-12-29):** hail
 c1 @ 35 steps produced exactly the irregular lumpy stones Robb wanted —
 35 steps clearly better on content quality, but it burned the "Teaches:"
 line into the frame as a typo'd caption. Fix: all 9 re-roll prompts are
 de-captioned (Teaches sentences stripped, replaced with "Pure photograph
 with no text, captions or writing anywhere."), verified to load clean via
 importlib; full re-roll **DONE (27/27 renders, zero errors, ~250–330s each
 at 35 steps)**. Montages reviewed, `picks.json` verdicts updated (RE-ROLL
 entries): water-cycle state-ice c3 / groundwater c1 / snow c3 / hail c2 /
 fog c1; instruments thermometer c2 / barometer c1 (c2 rejected — legible
 numbers) / rain-gauge c2 / hygrometer c3. All 9 winners promoted to
 `<slug>.png` (checksum-verified) and both pages re-gated: water-cycle (4 img
 slots, 23 chip clicks, zero broken, zero console) and instruments (3 slots,
 6 clicks, zero broken, zero console). Then: re-present pages 1–2 to Robb.
 Kickoff docs saved:
 `docs/chunks/08b-water-cycle-kickoff.md`,
 `docs/chunks/08c-weather-instruments-kickoff.md`. Page 2 content grounded
 in NWS instruments handout, NOAA JetStream, CK-12, NCSU ECONet (URLs
 verified 200). **Robb approved both pages 2026-12-30** ("looks good. start
 on the next part") — pages 1–2 committed (`49950cd`, not pushed) with the
 lane's other files; PLAN.md carries the progress row (incl. the two recorded
 deviations: page-2 filename `weather-instruments.html`, and the Robb-directed
 35-step re-roll).
 **Page 3 (The Atmosphere) built + gated 2026-12-30 — Robb approved
 2026-12-30** ("looks good. you can continue"); committed with the lane's
 other files, not pushed.
 `study-pages/atmosphere.html`: Jacket section (3 jobs + orange-peel card +
 78/21/1 composition bar), clickable SVG stack diagram wired to a 5-layer
 explorer (chips between visual and definition), Light Shows & Shields cards
 (ozone, aurora, meteors, ISS/thermosphere, ionosphere bonus, no-sound-up-
 high), Big Ideas. Zero questions, no audio. Grounded in NASA Space Place
 layer pages (troposphere/stratosphere/mesosphere/thermosphere/exosphere,
 ionosphere, aurora — all URLs verified 200; `meteors/en/` is 404, not
 cited; SearXNG timed out, Tavily primary). Images: 8 slugs × 3 candidates at
 35 steps, de-captioned prompts; winners promoted + checksum-verified
 (troposphere c2, stratosphere c1, mesosphere c2, thermosphere c1,
 exosphere c2, ozone-layer c2, aurora c1, atmosphere-jacket c1); two
 stratosphere candidates rejected for burned-in logos/numbers. Gate bug found
 and fixed in-session: `atmoExplorer` was assigned the return of `.render()`
 (undefined) — stack-band clicks threw; split into assign + render, re-gated
 clean (5 chips + 5 bands, zero broken images, no new console errors).
 Kickoff doc: `docs/chunks/08d-atmosphere-kickoff.md`.
 **Page 4 (Clouds & Weather Terms) — Robb approved 2026-12-30** ("looks good.
 lets keep going"); committed `28dbfe0` (14 files), not pushed.
 `study-pages/clouds-weather-terms.html`: Cloud Chart (clickable SVG
 altitude diagram, high/mid/low bands + 7-cloud explorer with NOAA NESDIS
 predictions), Also On the Chart (cirrocumulus, altostratus, nimbostratus),
 Big Four photo cards, Special Clouds (lenticular, orographic, contrails,
 halo-day), Weather Terms (humidity, dew point, air mass, front, precipitation,
 forecast), Big Ideas. Grounded in NOAA NESDIS "Types of Clouds" (verified
 200); CK-12 humidity + air-masses lessons and NWS glossary (verified 200) for
 terminology; noaa.gov/jetstream glossary pages 403 server-side — not cited.
 Images: 8 slugs × 3 candidates at 35 steps; stratocumulus + altocumulus
 timed out on the first pass and re-rendered cleanly via the resumable script
 (recorded in picks.json note). Winners promoted + checksum-verified (cirrus
 c1, cumulus c3, stratus c1, stratocumulus c1, altocumulus c2, cumulonimbus
 c2 — c1 rejected as mushroom-cloud-looking, lenticular c2 — c1 rejected as a
 donut, halo c2). Gate: `node --check` clean, balance OK, 7 chips + 3 bands,
 zero broken images, zero console messages. Kickoff doc:
 `docs/chunks/08e-clouds-kickoff.md`.
 **Page 5 (Weather Patterns & Seasons) — Robb approved 2026-12-31** ("looks
 good. keep going", after one review round). Review round: Robb compared the
 front symbols against an NWS chart — fixed in-session: warm front was full
 circles → NWS semicircles; stationary was rectangles → alternating
 semicircles (warm side) + triangles (cold side); occluded was gray mixed →
 purple line with same-side alternating semicircles + triangles; cold-front
 triangles re-aimed along the corrected wedge. Also shortened the occluded
 subtext that clipped at the band edge. Gate re-run clean after the fix.
 `study-pages/weather-patterns.html`: clickable SVG front diagram
 (cold/warm/stationary/occluded, air-mass motion drawn) + 4-front explorer;
 clickable Earth-orbit SVG (June/December solstices, both equinoxes) + seasons
 explorer; distance-myth cards with NASA perihelion/aphelion numbers; Seasons
 in Sequence photo cards; Big Ideas. Grounded in NASA Space Place "What Causes
 the Seasons?" (verified 200), CK-12 flexi "four types of fronts" (via Tavily
 extract — ck12.org direct fetches 403 now), LibreTexts Earth Science Air
 Masses 11.06 / Fronts 11.07 (both 200). Images: 8 slugs × 3 candidates at 35
 steps, clean first-pass batch; winners promoted + checksum-verified
 (earth-tilt c1, cold-front-storm c3, warm-front-drizzle c1, stationary-rain
 c1, summer-sun c1, autumn-colors c1, winter-snow c3, spring-bloom c1). Gate:
 `node --check` clean (caught + fixed 8 multi-line JS data strings — keep JS
 data strings single-line), balance OK, 4+4 chips + 4+4 diagram targets, zero
 broken images, zero console messages. Kickoff doc:
 `docs/chunks/08f-weather-patterns-kickoff.md`. Committed `6f37bf6`.
 **Page 6 Severe Weather — done, approved (Robb 2026-12-31).**
 `study-pages/severe-weather.html`: What Counts as Severe (NWS definition:
 hail ≥ 1 in, gusts ≥ 58 mph, tornadoes; storm recipe moisture/unstable
 air/lift), Storm Machine (clickable 5-band SVG diagram + chips: lightning,
 hail, tornado, downburst, derecho; EF-scale/supercell/Tornado Alley cards),
 Lightning & Thunder (charge build-up, 5 s/mile counting, green-sky hail
 hint), Wild Weather (flood/blizzard/hurricane cards), Storms to Remember
 (Wilma 2005, El Reno 2013, Great Derecho 2020, Storm of the Century 1993),
 Big Ideas. Grounded in the NESDIS K-12 severe-weather series, NSSL Severe
 Weather 101 (hail formation, EF scale, green sky), the NWS Severe
 Thunderstorm Safety definition, and NESDIS "Most Extreme Weather" (record
 storms) — 12 sources verified 2026-12-31. Images: 8 slugs × 3 at 35 steps,
 clean first-pass batch (harness killed the first background run at its
 600s cap — relaunched detached via nohup, resumable script skipped the
 done candidate); winners promoted + checksum-verified (lightning-strike c2,
 tornado-funnel c1, hailstones c2, shelf-cloud c3, downburst-trees c1,
 flood-street c2, blizzard-road c1, hurricane-space c2). Gate: `node --check`
 clean, balance OK, 5 chips + 5 diagram bands + keyboard wire the panel,
 zero broken images, zero console errors. Kickoff doc:
 `docs/chunks/08g-severe-weather-kickoff.md`. Page 7 prep done while the
 batch ran: `docs/chunks/08h-watches-warnings-kickoff.md` + generator
 `watches-warnings` category (8 slugs) — left uncommitted until page 7
 lands. Committed with page 7.
 **Page 7 Watches, Warnings & Safety — done, approved (Robb 2026-12-31).**
 `study-pages/watches-warnings-safety.html`: Alert Ladder (clickable 4-tier
 SVG: Advisory=Be Aware / Watch=Be Prepared / Warning=Take Action + Tornado
 Emergency crown; 3-chip explorer, crown rung pulses the emergency banner),
 Alerts by Hazard (tornado 3-tier SPC-vs-local, severe thunderstorm, flood +
 TADD 6"/12"/2ft, winter blizzard 35mph/¼mi/3hr, hurricane 74mph/48h +
 cone 60–70%), Safety Moves (When Thunder Roars Go Indoors, safe/unsafe
 places, indoor rules, tornado/winter/flood moves), Getting Alerts (NOAA
 Weather Radio 24/7 All Hazards 1000+ transmitters 7 frequencies + kit),
 Big Ideas. 8 NWS/NOAA sources verified 2026-12-31. Images: 8 slugs × 3 at
 35 steps; **one flag** — emergency-kit c1 had an "ngo" patch and c3 a
 garbled red label burned in, c2 the only clean candidate (the pick);
 winners promoted + checksum-verified (watch-sky c2, warning-supercell-town
 c1, lightning-night-house c3, flooded-road-car c1, snow-stranded-car c2,
 hurricane-wind-town c1, emergency-kit c2, storm-window-view c1). Gate:
 `node --check` clean, balance OK, chips/rungs/crown/banner browser-verified,
 all 8 images load, zero console errors. Kickoff doc:
 `docs/chunks/08h-watches-warnings-kickoff.md`. **Phase 1 complete — all 7
 pages built and approved. Next: Phase 2, ~200 questions derived from the
 seven approved pages (correct answer FIRST, source: research, verified
 URLs), then Phase 3 integration. Nothing chunk-08 pushed yet.**
 **Phase 2 prep — sample-question crosscheck (Robb idea, 2026-12-31).**
 Before authoring, crosschecked the seven pages against Georgia-specific
 sample material: Fernbank Science Center "Practice Tips: Weather or Not"
 (2025, DeKalb ESO coach) and the "Weather Or Not!" GA Science Olympiad 2020
 packet (Beckie Hawkins). Coverage strong overall; four real gaps, all in
 Category 5 (Weather Patterns): named air-mass types (cP/mT), wind flow
 around H/L (clockwise-out / counterclockwise-in, NH; anticyclone = high),
 cold-front passage sequence (before/during/after), jet stream (what +
 altitude). Minors: trends forecasting, storm-motion word problems, sling
 psychrometer (added to page 2's hygrometer fact); station-model decoding
 skipped (2027 PDF names only thermometer/barometer/anemometer readings).
 Robb chose **patch page 5 first**: new `#pressure` section on
 `weather-patterns.html` (air-mass naming rule + cP/mT cards, animated H/L
 wind dial with 2-chip explorer, cold-front passage timeline, and a
 jet-stream subsection as the section's capstone (Robb: "find a better
 place for jet stream and how it fits in" — rebuilt 2026-12-31: NESDIS
 fact "jet streams form when warm air masses meet cold air masses" makes
 the jet the tie-it-together element — SVG diagram of the jet band west→
 east above the cold/warm meeting point; climate.gov "steers mid-latitude
 weather systems" + 6–8 miles up; four-jets card). Sources verified 2026-12-31 — weather.gov/lmk/basic-fronts, NWS
 glossary ANTICYCLONE, NESDIS "What Is the Jet Stream?", climate.gov ~6–8
 miles up). Gate clean on both patched pages (node --check, balance, ids,
 zero external refs, browser-verified dial swap + psychrometer text, zero
 console errors). **Patched page 5 (+ page 2 psychrometer line) approved
 by Robb 2026-12-31 ("Looks good. keep going"). Next: author ~200
 questions w001… from the seven pages.**
  **Phase 2 — question bank authored (2026-12-31), awaiting Robb review.**
  `data/weather-or-not.json`: 200 questions, w001–w200, sequential unique
  IDs, `answerIndex: 0` everywhere (correct answer FIRST), 4 unique non-empty
  choices, non-empty topic/explanation, `source: "research"` on every
  question, category names exact-match check.py's set. Per-category counts:
  Water Cycle 28 · Instruments 24 · Atmosphere 22 · Clouds 28 · Patterns 30
  · Severe 36 · Watches/Warnings 32. Questions derive from the seven
  approved pages' content (incl. the page-5 pressure patch: air-mass naming,
  H/L flow, cold-front passage, jet stream; station-model decoding included
  per the 2027 PDF's thermometer/barometer/anemometer readings; trends +
  storm-motion word problems folded in as Robb suggested). **Every cited URL
  is from the verified pool** — 65 unique https URLs, each probe-verified
  with content markers before citation; known dead ends (usgs.gov
  water-science-school, noaa.gov/jetstream, education.noaa.gov, ck12,
  jpl.nasa.gov, spaceplace /weather//satellites paths, ready.gov/be-prepared,
  weather.gov/lmk/basic-pressure, 11.06/11.07 libretexts paths) not cited.
  Validation: JSON parses; standalone schema check against check.py rules —
  0 errors. Orphan file: manifest-driven check.py unaffected (still exit 0,
  411 questions across the two committed subjects); `node --check app.js`
  clean. **Bank approved by Robb 2026-12-31 ("ok. keep going") — committed
  as `e076e85` (bank + 08i kickoff doc + PLAN/CURRENT_STATE rows). Not
  pushed.**
  **Phase 3 — subject integration done (2026-12-31), awaiting Robb review,
  uncommitted.** `data/manifest.json`: third subject entry
  (`id: weather-or-not`, 🌦️, "Georgia Science Olympiad 2027", 200 q,
  `reviewStatus: "unreviewed"`, `studyGuide: "template"`, 7-page studyPages
  map, 7 categoryIcons, light+dark theme from the study-page weather
  palette — light accent `#2f5f9e` / dark accent `#6fb7d9`, `background:
  "weather"`, 12 weather-themed stickers). `data/study/weather-or-not.json`:
  30 sourced facts across the 7 categories (each with source name + verified
  URL from the pool). `tools/check.py`: BASELINES row
  `{"questions": 200, "categories": 7}`. `app.js`: new `weatherSVG()`
  background (sun + rays, three clouds, rain streaks, zigzag lightning bolt
  on theme vars) wired into `setBackground`. Gates: `node --check` clean;
  `check.py` exit 0 — **3 subjects, 611 questions**; two negative tests
  passed (wrong count → FAIL exit 1; study-key mismatch → FAIL exit 1, both
  reverted clean). Browser gate at :8000: picker lists all 3 subjects;
  deep link `?subject=weather-or-not` loads; guest → 5-q session renders,
  answer feedback + explanation + Source link work, session resumable;
  Study hub shows 7 category buttons; Severe Weather study page opens in
  iframe clean; weather background SVG renders; **zero console errors and
  zero failed requests** through the whole flow. Guest progress verified
  memory-only (localStorage holds no subject progress — privacy invariant
  holds). **Not committed — pending Robb's review; nothing from chunk 08
  pushed.** Next after approval: commit Phase 3, then the all-subject
  crosscheck (Starry Starry Night, Backyard Biologist).
  **UX change (Robb, 2026-12-31): study pages go full-page — done, awaiting
  review, uncommitted.** Robb flagged the iframe "box" as hard to navigate;
  chose "full-page, keep tools". `app.js`: Study tiles for mapped categories
  now `location.href` straight to the page (iframe/`embedPage()` deleted);
  the per-category view becomes the tools view (mastery header + Practice +
  facts + mini quiz, no flip cards — page carries the answers), reached via
  a new `?study=<category>` deep-link param (applied once questions load, so
  the mini quiz can sample); `factsCard()` extracted and shared with the
  chunk-07 template fallback. New `study-pages/backlink.js`: fixed
  bottom-right "← SO Prep" pill (no collision with pages' sticky top navs),
  injected as one `<script>` tag into **all 21 pages** (manifest-driven,
  idempotent insert before `</body>`); pages stay static/network-free/
  storage-free. `style.css`: dead `.embed` rules removed. Known trade-off:
  leaving the SPA drops in-memory guest sessions (named-player progress is
  untouched). Gates: node --check + check.py exit 0 (3 subjects, 611 q);
  browser-verified on Weather (Severe Weather) and Backyard (Plants):
  tile → full-page render, back-link → tools view, ← All categories → home,
  Progress row → tools view with Progress tab active + "← Back to progress",
  zero console errors. Affects all three subjects (shared path).
  **Consistency pass (Robb, 2026-12-31): flows aligned — done, awaiting
  review, uncommitted.** Robb's spec: study tile goes straight to the page;
  the page's back-link returns to the **Progress** tab; from Progress you can
  still reach the page via a link. Changes: `?study=` landing now
  `openStudyPage(ps, "progress")` (Progress tab highlighted, "← Back to
  progress"); tools-view header gained a "📖 Open the <category> study page"
  link (anchor `.btn block`, `text-decoration:none` added to `.btn` in
  style.css) above Practice; Progress legend/aria reworded ("study page
  link, practice, and facts" / "Open study tools"). Also fixed a pre-existing
  console 404: the 7 Starry pages lacked `<link rel="icon" href="data:,">`
  (browser requested /favicon.ico on direct open) — added to all 7. Verified
  end-to-end: Weather loop (tile → page → back-link → Progress tools w/ page
  link → page; browser-back restores tools via bfcache), Progress row → tools
  → page, Starry Planets deep-link → Progress tools; fresh-tab console clean
  (zero errors, zero favicon requests) on planets.html.
  **Back-link origin + stale-cache fix (Robb, 2026-12-31): done, awaiting
  review, uncommitted.** Robb: the page's back-link must return to *where
  you came from* (Study tab if entered from a tile, Progress if from a row),
  and his tools-view screenshot showed merged/broken buttons. Root cause of
  the broken render: browser heuristic cache — `index.html` itself was served
  stale, so old `app.js`/`style.css` ran. Fixes: (1) tile clicks navigate to
  `pageFile?from=study`, tools-view page link carries `?from=` + current
  origin; `backlink.js` reads `?from=` (default progress) and appends it to
  the return URL; init maps `&from=` to `openStudyPage(ps, from)`; (2)
  tools-view buttons wrapped in a flex column (gap 10px) — guaranteed stack
  regardless of inline-block seams; (3) cache-bust `?v=20261231` on
  style.css/app.js/study-explorer.js/explorer-data.js in index.html and on
  `backlink.js` in all 21 pages. Known gap: index.html itself can still be
  served stale until a one-time hard refresh (or a no-cache dev server —
  pending Robb's decision). Verified with cache-busted URL: tile → page
  `?from=study` → back-link → Study tab + "← All categories"; Progress row →
  tools (`?from=progress`) → page → back-link → Progress tab + "← Back to
  progress"; buttons 47px+47px with 10px gap; zero console errors. bfcache
  restored guest identity on return (guest dialog not re-shown when the
  browser keeps the SPA alive).
  **Guest memory + invisible-button fixes (Robb incognito report,
  2026-12-31): done, awaiting review, uncommitted.** Two real bugs from a
  fresh incognito session: (1) Guest got re-asked "Who's playing?" on every
  return from a study page — now Guest state (identity flag + guestMem:
  progress/rewards/session) lives in **sessionStorage** (tab-scoped volatile
  memory; gone when the tab closes, never on disk — privacy invariant holds,
  arguably strengthened: guest progress now survives the round trip).
  `guestPersist/guestRestore/guestForget` in app.js; marker written on Guest
  choice + every guest store write + `pagehide`; `initIdentity` restores
  silently; marker dropped when the active profile is removed. (2) The
  tools-view study link rendered emoji-only: `.card a { color: var(--accent) }`
  (0,1,1) beat `.btn`'s white — blue-on-blue invisible text. Fixed with
  `.card a:not(.btn)`. Also: link label now "📖 Study this category"
  (Robb, matching "Practice this category"), `.btn` got `text-align:center`
  (anchor was left-aligned vs native-centered button). Cache versions bumped
  to `?v=20261231d` on all assets + backlink refs (22 files). Verified in a
  clean-storage browser: first-run dialog → Guest → answered a question →
  tile → page → back-link: no dialog, 👤 Guest chip, progress survived
  (1/30 seen, learning), buttons centered/white, zero console errors.
  Named-player path unaffected (localStorage). INVARIANT NOTE for specs.md:
  "Guest state is memory-only" now means *tab-session-scoped* — flag for
  Robb to bless or revert.
  **Update (same day): both flagged items resolved on Robb's delegation.**
  (1) specs.md §5.1 storage-keys amended: Guest "in-memory only" documented
  as tab-session-scoped sessionStorage (`so-prep.guest-session`), nothing on
  disk, named-player localStorage unchanged. (2) `tools/serve.py` added —
  dev server with `Cache-Control: no-store` headers (verified via curl);
  AGENTS.md Commands block now recommends it over plain `http.server`,
  which lets browsers heuristically cache index.html (stale-asset trap).
 All-subject crosscheck (Starry Starry Night, Backyard Biologist) queued
 after Weather or Not.
 **Update: crosscheck DONE (2026-12-31).** Both banks audited against the
 official GA event PDFs in `baseline data/`. Backyard Biologist: full
 coverage — all 72 named organisms (15 birds, 13 mammals, 7 insects,
 12 reptiles/amphibians, 19 plants, 6 ecoregions) present in the bank.
 Starry Starry Night: 18/18 constellations, all concept areas covered;
 gaps found and **fixed (Robb-approved)**: added r131 (Altair/Aquila,
 NASA summer-triangle source), r132 (total solar eclipse), r133 (month ←
 Moon, phases basis) to `data/starry-starry-night.json` (174→177);
 manifest + check.py baseline bumped to 177; gates green (614 total);
 all 3 verified live in browser, zero console errors. Cosmetic note
 (not acted on): c019 says "2026 list" — the 2027 directions keep the
 same list. Follow-up (Robb-approved): the month←Moon etymology nugget
 added to the 29.5-day-cycle card in earth-moon-sun.html (the only r133
 fact not previously on a page); browser-verified, zero errors.
**Date:** 2026-12-31

## Study-page rebuild conventions (Robb-approved 2026-12-28)

- Source of truth for content: `baseline data/Starry Starry Night Directions
  2027.pdf` (extracted test list: 18 constellations + named stars, planets,
  Moon phases, Sun/eclipses, spiral galaxy / nebula / star cluster / comet,
  Part II concepts) cross-checked against the question-bank topics per
  category (`data/starry-starry-night.json`).
- Style benchmark: `~/Workspace/Opencode/html1test/index3.html` (CellScope).
  Robb approved the constellations page as "much more like index3" — reuse
  its design language: dark `#0b1120` theme, animated orbs, sticky nav, hero
  with gradient headline, interactive stage + live info panel with color
  identity flowing from the picked object, chips as accessible alternatives,
  reveal-on-scroll, `prefers-reduced-motion` support.
- **No questions on study pages** — pure learning ("textbook but interactive");
  questions live only in the quiz.
- **Images (Robb, 2026-12-28):** real lifelike imagery is allowed — the
  AGENTS.md invariant was amended the same day (no licensed images, no
  runtime network calls still stand). Art = emoji/CSS/SVG **or locally
  generated images**, stored in the repo under `study-pages/images/` with
  provenance. Mechanism: the session's built-in `tools.generate_image`
  (Robb's bar: lifelike quality comparable to his local Draw Things; a Draw
  Things MCP wrapper was considered and declined as more moving parts).
  **Quality gate:** every generated image is visually verified against the
  fact it teaches — exact ID features (leaflet counts, needle bundles, lobe
  tips, bark patterns) must be right — and regenerated if misleading.
- Standalone single-file HTML per category in `study-pages/`; integration into
  the app happens only after Robb approves each page.
- Verify each page before handing off: `node --check` on extracted JS, data
  index validation, in-app browser pass with zero console errors.

> **Review verdict detail (reason captured 2026-12-28):** acceptable = Planets lineup,
> Stars & Deep-Sky, Moons, Sky Lab (Earth, Moon & Sun). Rejected = Celestial Sphere,
> Constellations, Small Bodies & Dwarf Planets, Space Missions, and all 7
> backyard explorers. **Robb's reason:** "all of the above but mainly did not
> have the visual interactive content I wanted — it should be like the index3
> for the cells." The rebuilt standalone pages (`study-pages/constellations.html`,
> `stars-deep-sky.html`) were reviewed as looking good — that is the bar.
> Benchmark reference: `~/Workspace/Opencode/html1test/index3.html`.

## Sky Lab iteration (pre-chunk 08 — awaiting Robb review, uncommitted)

Modeled on `~/Workspace/Opencode/html1test/index3.html` (CellScope): clickable
SVG scenes with hotspot glow + live info panel, chips as accessible alternative.

- `study-explorer.js` (new, ~550 lines) — registers explorers per
  `"<subjectId>:<category>"` on `window.VHSOExplorers`. Only
  `starry-starry-night:Earth, Moon & Sun` is registered ("Sky Lab"). Pure view:
  reads study facts + category questions, zero storage access (Guest invariant
  safe by construction), emoji/CSS/SVG art only. Five stations:
  1. **Orbit Explorer** — sun/earth/moon/orbit hotspots; panels quote study
     facts (8.3-min light, tidal locking, 365¼-day orbit) + question
     explanations.
  2. **Moon Phase Machine** — 8 clickable orbit positions (sunlit halves face
     the Sun, top-down view), big "seen from Earth" moon drawn via elliptical
     terminator paths, emoji chip row, ▶ Play-the-cycle (1.1s/phase, pauseable;
     timer cleared on re-entry via `mount._xplTimer`).
  3. **Eclipse Lab** — solar / lunar / 5°-tilt-miss scenes with shadow cones;
     coppery Full-Moon rendering.
  4. **Seasons Machine** — 4 clickable Earth positions, axis always parallel
     (23.5° fixed direction), per-hemisphere emoji, the January-closest trap
     called out.
  5. **Spin & Orbit** — CSS spin (1 day) + SMIL `animateMotion` orbit (1 year),
     leap-day note; both degrade to text under `prefers-reduced-motion`.
  Every station surfaces its question-bank chips ("🎯 …") that smooth-scroll to
  the matching flip card and flash it (`.fc.flash`, 1.8s).
- `app.js` — `renderStudy()` mounts the explorer above key facts when one is
  registered AND study facts have loaded (explorer needs facts; facts fetch is
  lazy, so first render is facts-only then re-renders — same cached-payload
  pattern as the chunk-07 fix). Flip cards now carry `id="fc-<qid>"`; the
  facts+cards card carries `id="study-cards"` (jump target).
- `index.html` — `<script src="study-explorer.js">` before `app.js`.
- `style.css` — `.xpl` block: stage/panel/hotspot/glow/flash styles using theme
  variables only (`--card`, `--line`, `--accent`, `--muted`), stage art on a
  fixed dark `#0b1120` (space scenes are always "night"), reduced-motion kills
  glow/spin/hover transitions, `max-width: 640px` bumps SVG label sizes
  (viewBox units) for phone legibility.

Verified (in-app browser, :8000, Guest): all five stations render with correct
hotspots/chips; Moon/tidally-locking, Full-Moon/29.5-day, lunar-eclipse and Dec-
solstice panels all populated from the right facts/questions; zero console
errors; flip-card jump landed on `fc-r055` with flash + smooth scroll; Spin and
Orbit buttons update the note text. `node --check` clean on both JS files;
`python3 tools/check.py` exit 0.

Color pass (Robb review round 1 — "make the colors flow better and standout
more, like the CellScope examples"), done same day:
- **Per-part color identity**: every station sets `--xpc` on its card to the
  selected part's color (sun gold `#ffc83c`, earth blue `#5b9dff`, moon silver
  `#cfd6e4`, orbit violet `#b892ff`; phases warm-gold waxing / cool-blue waning;
  eclipse amber/copper/violet; seasons orange/green/ice-blue/teal). CSS carries
  it into the panel border + glow, station-card border tint, selection ring,
  active chip (tinted bg + border + glow via `color-mix`), and the selected-
  hotspot drop-shadow — the CellScope "color flows from the picked part" effect.
  All uses have `var(--xpc, fallback)` so light mode never breaks contrast
  (text colors stay variable-driven; only borders/glows/rings are colored).
- **Stage atmosphere**: flat `#0b1120` replaced with layered radial gradients
  (violet top-right, blue bottom-left, deep vignette).
- **Art richness**: Sun gets a corona ring + white core highlight + warmer
  gradient; Earth gets an atmosphere ring + brighter land + sheen; Moon craters
  get highlight rims; starfields now sprinkle gold/blue/violet stars, ~18%
  twinkle (`xpl-tw`, staggered delays, killed under reduced-motion).
- Re-verified in-browser after the pass: Earth-blue and Full-Moon-gold and
  lunar-copper and Dec-ice-blue all flow through chip/card/panel; zero console
  errors; `node --check` clean on both JS files.

Known polish items (deliberately not done, for Robb's review round):
- Phone/tablet widths + dark mode + reduced motion: structural only — no
  emulation tooling in-app (same limitation as chunks 02/06/07); Robb's
  real-device spot-check pending. SVG labels get a ≤640px size bump but that is
  untested on a real phone.
- Seasons Machine: the Sep-equinox label (y=377) sits close under the caption
  (y=392) — slightly tight, readable, could nudge.
- Georgia Ecoregions map is stylized, not survey-accurate: six diagonal bands
  clipped to a simplified state outline (stage label says "Stylized map").
- Insects & Arachnids: the "Insect vs Arachnid" and "Metamorphosis" spot labels
  nearly touch at phone widths — readable, could shorten a label.
- Not committed. Chunk 08 still undrafted.

## Category-explorer rollout (pre-chunk 08 — reviewed 2026-12-28: mostly
## rejected, verdict at top of file; uncommitted)

After Sky Lab approval, the spot-explorer pattern was rolled out to the other
14 categories (7 per subject). Content/rendering split per one-responsibility:

- `study-explorer.js` (engine, ~700 lines) — Sky Lab stations unchanged, plus a
  generic spot-explorer template: `spotSvg` supports three spot kinds (emoji
  hotspot, `orb` solid planet disc with optional gradient glow + ring, `poly`
  filled region with optional clipPath), `spotPanel` (body + factRe fact block +
  topic/qid question chips), `spotStation` (day or starfield stage, `before`/
  `after` SVG hooks for defs and outlines, dashed `links` between spots),
  `regSpots(sid, cat, cfg)` exposed as `window.VHSOExplorerKit`. The card's
  `title`/`blurb` carry the heading; per-spot `--xpc` color identity works
  exactly as in Sky Lab (panel border/glow, card border, `.sel-ring`/
  `.sel-poly`, `.chip.on`, hotspot drop-shadow).
- `explorer-data.js` (new, content) — 14 `regSpots` configs, nothing else.
  Every `factRe` was validated against the study JSONs and every `topics` entry
  against the question banks by a one-off vm-stub script: all facts match, all
  topics exist, and every bank topic is covered by at least one spot (no
  question chip unreachable). Two special scenes: **Planets** = orb lineup with
  scaled radii, sun-gradient glow via `before` defs, Saturn ring, staggered
  labels; **Georgia Ecoregions** = six clipped polygon bands NW→SE over a
  stylized state outline (`before` clipPath, `after` outline stroke), Piedmont
  pre-selected.
- `style.css` — added `.spotemoji`, `.bitemoji`, `.sel-poly` (xpc-colored,
  opacity 0→1 when selected), `.stage.day` daylight gradient + dark labels for
  the backyard scenes, and a ≤640px `.spotemoji` bump.
- `index.html` — `<script src="explorer-data.js">` between
  `study-explorer.js` and `app.js`.

Verified (in-app browser, :8000, Guest): programmatic sweep clicked into all 15
study pages (8 starry + 7 backyard) — every explorer mounts with selected
part, populated panel and chips; spot-checks: Stars & Deep-Sky galaxy-violet
flow (`--xpc #c084fc` through panel/chip/card), Planets sun-gold first pick,
Georgia map Piedmont red-clay outline. Zero console errors throughout.
`node --check` clean on all three JS files; `python3 tools/check.py` exit 0
(451 questions); grep confirms zero storage/network references in both
explorer files (Guest zero-writes safe by construction). Two visual nits found
and fixed during verification: Neptune label clipped at viewBox edge (moved
x 606→596), App. Plateau / Ridge & Valley labels collided (staggered y).

## What exists

- `specs.md` — approved spec v0.1.
- `PLAN.md` — build plan; chunks 01–07 done (v1 complete), progress log current.
- `AGENTS.md` — session rules, project invariants, check commands.
- `docs/chunks/01.md` + `01-kickoff.md` — chunk-01 contract (done) and kickoff.
- `docs/chunks/02.md` + `02-kickoff.md` — chunk-02 contract (done) and kickoff.
- `docs/chunks/03.md` + `03-kickoff.md` — chunk-03 contract (done) and kickoff.
- `docs/chunks/04.md` + `04-kickoff.md` — chunk-04 contract (done) and kickoff.
- `docs/chunks/05.md` + `05-kickoff.md` — chunk-05 contract (done) and kickoff.
- `docs/chunks/06.md` + `06-kickoff.md` — chunk-06 contract (done) and kickoff.
- `docs/chunks/07.md` + `07-kickoff.md` — chunk-07 contract (done) and kickoff.
- `study-explorer.js` (uncommitted) — explorer engine: Sky Lab stations + spot
  template + `VHSOExplorerKit` (see rollout section).
- `explorer-data.js` (uncommitted) — the 14 category explorer configs.
- `index.html` — shell: header (`#back`, `#app-title`, `#app-sub`, `#tabs` with
  Quiz / Progress and Study), `<main id="app">`, `<div id="bg">`, neutral
  `theme-color` meta, inline `data:,` favicon (suppresses a 404 console error).
- `style.css` — structural rules ported from SOQuestionApp; neutral slate `:root`
  defaults (light + dark) since subject palettes are injected at runtime; shell
  additions (`.back`, `.subj-card`, `#bg` fixed layer, opacity .12/.16,
  `prefers-reduced-motion` hides `#bg`); chunk-07 study styles (`.fact`,
  `.fcgrid`/`.fc` flip cards with `prefers-reduced-motion` instant flip —
  variables only).
- `app.js` — single IIFE: manifest fetch → picker; `?subject=` deep link (unknown
  → picker, URL kept in sync via `history.replaceState`); per-subject `ctx` built
  in `enterSubject` with lazy data fetch; theme injected as `<style
  id="subject-theme">` from manifest (light + dark), `theme-color` meta synced;
  `meadow` / `night-sky` SVG backgrounds (night sky uses a seeded LCG, crescent
  moon via `fill-rule="evenodd"`); quiz engine ported from the source (sessions
  5/10/20/30 + custom, unseen-first weighting, drill mode, streaks, feedback
  lines, results + "Work on these", category/topics progress, export/import,
  reset) re-keyed to `vhso_<sid>.{progress,prefs,session}.v1`; progress tab
  carries chunk 06's mastery-colored category rows and chunk 07's study view —
  rows open `openStudyPage(name)`; `renderStudy()` renders the mastery badge,
  key facts (lazy-fetched, cached in `ctx.study`), topic-grouped flip cards,
  and the ctx-only mini quiz (`ctx.mini`); "Practice this category" calls
  `practiceCategory()` unchanged. ~1,430 lines; module split deferred,
  recommended before phase E.
- `data/manifest.json` — unchanged except `questions` counts added (237 / 214).
- `data/backyard-biologist.json`, `data/starry-starry-night.json`,
  `tools/check.py` — question files untouched since chunk 01; check.py extended in
  chunks 04 (ladders), 05 (weekly index), and 07 (study validation).
- `data/study/backyard-biologist.json` (7 categories, 35 facts) and
  `data/study/starry-starry-night.json` (8 categories, 33 facts) — chunk 07 key
  facts; every fact has `{ text, source, url }` with a named source + https URL.
  Category keys must match the question bank's categories both directions
  (check.py enforces). Fetched lazily on first study-page open per subject.
- `data/weekly/index.json` — `{ "available": [] }`; the curated weekly-file lever
  (chunk 05). Robb curates `<sid>-<isoWeek>.json` files here later; v1 ships none.
- Source apps (outside this repo, read-only): `~/Workspace/Opencode/SOQuestionApp/`
  and its `StarryStarryNight/` subfolder.

## Chunk 02 verdict (recorded)

Gate passed 2026-12-27. `node --check app.js` clean; `python3 tools/check.py`
exit 0. In-browser at :8000: picker lists both subjects (title, count, accent
border, "not started" → mastery labels); deep link valid → subject, unknown →
picker, back → picker (URL in sync each way); picker-card click navigates.
Both subjects played end-to-end: 5-question sessions with correct/wrong
marking, explanations, source links, segment bar, streak feedback; results
screen + "Work on these"; mid-session reload resumes ("Question 3 of 10");
finished-session reload resumes to results; category filter + drill mode +
empty-drill messaging; persistence per subject; Export downloaded
`so-prep-starry-starry-night-progress.json`; Import merged a synthetic record
(picker showed "90% mastered"); Reset cleared. Only `manifest.json` is fetched
before subject selection — question files load lazily after entry. Zero console
errors on every screen visited. Test localStorage keys were cleared afterward.

Port adaptations (within contract, recorded here):
- Export re-keyed: `{ app: "so-prep", subject: <sid>, version: 1, progress }`,
  filename `so-prep-<sid>-progress.json` (source used its own app id/name).
- Inline `data:,` favicon link in `index.html` — the browser's automatic
  `favicon.ico` 404 counted as a console error against the zero-errors gate;
  this is the no-asset-files fix (invariant: no binary assets).
- Gate reading: "no data fetches before selection" = subject question files
  lazy; `manifest.json` at startup is contract-mandated (chunk 02 adds the
  picker counts field for exactly this).

Verification limitation (flagged, not a scope issue): the in-app browser has no
device emulation, so phone (~390px) / tablet (~820px) widths, toggled dark
mode, and reduced-motion were verified structurally — zero horizontal overflow
at 600px; CSSOM checks confirmed dark `:root`/`.subj-card`/`#bg` rules, the
`prefers-reduced-motion` hide, and manifest dark theme blocks (incl. SSN dark
accent `#f2b632`). Robb should spot-check those three on a real phone/tablet.

## Chunk 03 verdict (recorded)

Gate passed 2026-12-27 (contract approved by Robb before implementation).
`node --check app.js` clean; `python3 tools/check.py` exit 0. In-browser at :8000:
first run (empty storage) forces the "Who's playing?" sheet over the picker with no
Cancel; added two players (Robin 🐼, Case 🦖) — both coexist, chip switches, both
persist across reload; reload within 30 min goes straight in with the session
resumed (chunk-02 behavior intact). Guest ("Just play"): answered questions with
zero `vhso_*` progress writes (localStorage byte-identical before/after), session
state memory-only, wiped on reload (forced sheet + fresh setup). Bring-over ask:
Guest with 2 answers → selecting a profile asks "Keep what you just earned?";
"Yes" merged into the profile's progress, switch to Robin resumed his session.
Idle reset: backdated `vhso_identity.v1.seen` 31 min → forced "Welcome back!"
sheet; "Continue as …" resumed, "I'm someone else" opened the forced who-sheet.
Remove-player and tidy-up both `confirm()` before deleting (30-days-ago player
offered as "Tidy up: remove 1"); removing the *current* player dropped to Guest
with a forced sheet. Chip rendered on picker, quiz, and progress screens.
Export/Import/Reset operate through the identity routing (Reset cleared the
profile's progress). Zero console errors throughout; test localStorage cleared
afterward.

Two bugs found and fixed during the gate run (in-scope, recorded):
- the chip had no click handler (contract: tap opens the identity sheet);
- the bring-over sheet stayed open after choosing — both handlers now `sheetClose()`.

Notes for chunk 04:
- The chip currently shows `avatar · name` with no pts slot — §5.2's pts appears
  with rewards (chunk 04).
- Guest awards must stay session-only: rewards need the same `storeGet`/`storeSet`
  routing identity established here (`vhso_rewards.v1` is per spec §5.1).
- Testing idle reset requires stubbing `localStorage.setItem` for the identity key
  before reload — the old page's `pagehide` handler rewrites `seen` (correct app
  behavior, but it defeats naive backdating).

## Chunk 04 verdict (recorded)

Gate passed 2026-12-27 (contract approved by Robb before implementation).
`node --check app.js` clean; `python3 tools/check.py` exit 0 incl. ladder
validation, negative-tested (duplicate id + bogus axis → exit 1). In-browser at
:8000: finished 5-question sessions paid exactly per the formula (4/5 → +40;
5/5 → +75 = 10×5×1.0 + 25 bonus), persisted under the profile's id in
`vhso_rewards.v1`, survived reload, chip showed `N pts` on quiz, progress, and
picker screens. No double-award: tab-switch re-render, reload, and a third
session with everything already owned all left points and the fresh-sticker list
untouched. Milestones each fired exactly once: first, perfect, sweep (5 in a
row), best, streak3 (seeded 2-day streak → 3), cat90; the three challenge-axis
slots never awarded. Two profiles accrued separately (Tester 265 pts / 6
stickers vs a seeded Buddy 30 pts / 1 Starry sticker) with correct chip + shelf
per profile; shelf showed earned dates, dimmed locked slots with hints, and
"N of 12 collected" per subject. Guest: rewards live in-session (results + chip),
localStorage byte-identical before/after, wiped on reload; shelf carried
"(guest: not saved)". Bring-over ask listed "N answers, N points, N stickers";
"Yes" added points (190+75→265), unioned stickers keeping original earn dates,
and merged progress; "No, start fresh" discarded and left the profile untouched.
Removing a profile confirmed with wording covering points and stickers and
deleted its rewards entry; removing the current player dropped to Guest forced
(empty who-sheet). Idle reset regression-checked via a `Date.now` stub +
dispatched `visibilitychange` (no storage games needed): forced "Welcome back!"
with both buttons. Zero console errors throughout; test localStorage cleared,
tab closed.

Notes for chunk 05:
- **cat90 semantics (recorded, deliberate):** the cat90 slot aggregates
  attempts per *category* across all progress (≥2 category attempts at ≥90%),
  not per question — a session with 3/3 in one category legitimately awards it.
  This surprised me mid-gate; it matches the contract's "cat90 from progress
  data at ≥2 attempts" and the ladder hint wording. Don't "fix" it without a
  decision.
- The award pass lives in `awardSession()` in `app.js` — chunk 05's challenge
  counters (daily10/weekly4/mastery1) plug in there; the session already carries
  `awarded`/`awardGain`/`awardFresh` so re-renders never re-pay.
- `endSession()` sets `endedEarly` so early-ended sessions earn nothing; keep
  that invariant when touching sessions.
- Chip pts shows only when > 0; `updateChip()` reads `rewardsPeek()` (display
  path never creates store entries).
- Testing milestone dates: seed `vhso_rewards.v1` directly (streak
  `lastDay`/`count`/`best`), or stub `Date.now` + dispatch `visibilitychange`
  for idle checks (cleaner than the `setItem` stub noted above).
- Subject data files stay byte-identical to their sources — ladders live in the
  manifest, not the question files. Keep it that way.

## Chunk 05 verdict (recorded)

Gate passed 2026-12-27 (contract approved by Robb before implementation).
`node --check app.js` clean; `python3 tools/check.py` exit 0 incl. weekly-index
validation, negative-tested four ways (listed-but-missing file, bad question
schema, non-list `available`, path-traversal name → each exit 1). PRNG + week math
verified offline: `isoWeek()` matches Python's `date.isocalendar()` on 9 cases
(incl. year boundaries 2026-W53 / 2022-W52 / 2020-W53 / 2020-W01); `seededIds()`
same-seed-stable, subject- and date-divergent, 10 unique ids, n-capped.
In-browser at :8000 (profiles Tessa/Milo): today's daily set was the same 10
questions across both profiles and across a reload, and differed for the other
subject. First daily completion paid +150 (10×10×1.0 + 25 perfect + 25 challenge)
with the "+25 challenge bonus" stat, recorded `ch.daily["2026-12-27"]`, card flipped
to "Done ✓ · play again"; the replay showed no points/bonus stats and changed
nothing; a second profile completing the same day got its own +25 (per-profile).
Weekly: first completion +25 recorded under `2026-W52`, replay silent. Override:
a temporary 3-question curated file listed in the index replaced the weekly set
(total 3, curated ids); after cleanup (empty index, file removed) the auto set
returned unchanged and the tree ended clean apart from the empty index. Mastery:
all 10 questions from the chosen category; an 80% run recorded nothing (+80 pts);
a 90% run recorded `ch.mastery` and awarded `mastery1` exactly once ("New
sticker!"); a same-category replay paid normal points with no re-record (same
timestamp) and no re-award. Ladder slots: seeding 10 daily + 4 weekly `ch` entries
fired Daily Ten + Weekly Four on the next finished session, timestamps identical
on a following session (once each). Guest: daily + weekly completions lived
in-session (+150/+25 each, chip "300 pts"), rewards/progress/session keys
byte-identical throughout, wiped on reload (profiles untouched); bring-over "Yes"
kept Tessa's existing daily timestamp, unioned the guest weekly key with the
guest's timestamp, added 300 pts and unioned stickers; "No, start fresh" left
Milo byte-identical. No double-award: reloading onto a finished session re-rendered
results without re-paying. Regressions clean: identity sheets, shelf (challenge
slots with dates), progress tab, chip pts, idle reset ("Welcome back!" via the
`Date.now` stub + `visibilitychange` trick). Zero console warnings/errors; network
audit: 0 4xx/5xx/failed of 43 requests — weekly index fetched 200/304 only, no
probe for any missing file. Test localStorage cleared, tab closed.

Gate-reading note (recorded, not a defect): the contract's Guest gate says "zero
`vhso_*` writes". Switching to Guest rewrites `vhso_identity.v1` (`current: null`)
— that is pre-existing chunk-03 identity persistence (git diff confirms chunk 05
didn't touch identity code), and Guest *state* (rewards/progress/session incl.
challenge completions) is memory-only as required. Every other key stayed
byte-identical.

Notes for chunk 06:
- Progress-tab mastery coloring is chunk 06 (spec §5.3); the Progress tab already
  renders "By category" with seen/accuracy per category — coloring hooks there.
- `ch` completion dates are stored so a future daily-run streak UI (24Game's
  `dailyRun()` pattern) can compute from them; out of scope until a contract says so.
- Curated weekly files are Robb's to create later; the mechanism + checker support
  them. A listed file must pass `check.py` or the gate fails — keep the index empty
  unless a real curated file exists.
- Challenge sessions carry `kind` ("daily"/"weekly"/"mastery") + `date`/`week`/
  `category` + `chIds` on the session object; `awardSession()` is the single award
  pass — keep new session types flowing through it, never re-implement awards.
- Timed test sim (spec §5.4 stretch) remains deferred/droppable per PLAN.

## Chunk 06 verdict (recorded)

Gate passed 2026-12-27 (contract approved by Robb before implementation).
`node --check app.js` clean; `python3 tools/check.py` exit 0 (no data changes —
confirms nothing regressed). In-browser at :8000: seeded hand-checked progress
tables in **both subjects** rendered all four mastery levels with the right word
and color — backyard-biologist (60% → learning; exactly 70% → getting there;
100%·n=1 → getting there via the MIN_ATTEMPTS guard; exactly 90%·n=10 → strong ✓;
0 → not started with an empty bar) and starry-starry-night (100%·n=2 → strong ✓
— the boundary at exactly MIN_ATTEMPTS answers; 67% → learning; 88% → getting
there; four untouched categories → not started). Computed colors matched the
`--bad`/`--warn`/`--good` variables in both themes; every row is a native
`<button>` with a full aria-label. Live update: answering one Birds question and
switching to Progress (no reload) moved the row 60% → 67% and the summary card
tracked it. Practice launch: row click persisted `prefs.category`, setup opened
with the category preselected, and a started 5-question session drew only that
category's questions; Enter fired via the native button; with an in-flight
`done > 0` session, the native confirm appeared — dismiss kept the session on
Progress, accept replaced it and preselected the new category. Regressions clean:
summary stats card unchanged; advice card + "Drill my weak spots" works; review
list grew to 1 on a first-time wrong answer (and correctly showed 0 when no
question had w ≥ c); Export downloaded; Import merged the richer record
(10/0 replaced 4/2) and skipped a bogus id; Reset confirmed and cleared. Guest:
rows colored from memory-only progress (all "not started"), practice launch
worked, and Guest writes never touched localStorage — stored prefs/session kept
the profile's values through a Guest row click (identity routing proven; the
`vhso_identity.v1` rewrite is the pre-existing chunk-03 behavior). Switching back
to the profile restored every row. Zero console warnings/errors on both tabs;
0 failed of 14 requests; test localStorage cleared, tabs closed.

Gate-reading notes (recorded, not defects):
- **Dark mode + phone width**: structural only — the in-app browser has no
  emulation tooling (same limitation as chunk 02; Robb's real-device spot-check
  still pending). The new styles are variable-driven and `--warn-bg` is defined
  in both the light and dark `:root` blocks; `button.cat` is block/width:100%
  with flex rows, so phone-width wrapping is by construction.
- The gate's "90% with 2 answers" boundary is arithmetically impossible at
  exactly 90% (needs 9/10); the intent — the MIN_ATTEMPTS flip at n ≥ 2 — was
  demonstrated from both sides (100%·n=1 → getting there; 100%·n=2 and
  90%·n=10 → strong).
- Test artifact worth remembering: with an empty filtered pool (e.g. Plants +
  weak mode), the setup screen's size buttons render **disabled** (pre-existing
  chunk-02 behavior) and `startSession()` no-ops — a scripted click on a
  disabled button silently does nothing. Not an app bug.

Notes for chunk 07:
- `practiceCategory(name)` in `app.js` is the single rewiring point: rows call
  it, and 07 re-points it at the study page (contract decision 3). Keep the
  confirm-on-in-flight-session behavior or replace it deliberately in the
  contract — don't silently change it.
- `masteryLevel(cat)` returns `{ key, word, acc }` from device-global
  `ctx.progress` — reuse it for weak-category emphasis on study pages; it
  honors Guest routing automatically (ctx.progress is identity-routed).
- `barEl(levelKey, a)` is level-driven now; study pages can reuse `.bar` styles
  and the `--good`/`--warn`/`--bad` (+ `-bg`) variables.
- Category order for pages: `ctx.categories` (manifest order) — rows sort by it;
  keep study pages consistent.
- Spec §5.8 Phase C gate: "every category browsable, practice launch works" —
  7 categories × backyard + 8 × starry = 15 template pages minimum.

## Chunk 07 verdict (recorded)

Gate passed 2026-12-27 (contract approved by Robb before implementation).
**Phase C exit gate — v1 complete.** `node --check app.js` clean;
`python3 tools/check.py` exit 0 incl. study validation (backyard-biologist:
7 categories / 35 facts; starry-starry-night: 8 / 33), negative-tested four ways
(missing study file, category-key mismatch in both directions, empty source,
`http://` url → each exit 1; files restored, exit 0 after). URL audit of all 57
unique source URLs across both study files (browser UA): 55×200 — including the
macombso 2026 rules PDF, which timed out at 25s on first attempt and confirmed
200 on retry — and 2×403 (allaboutbirds Carolina Chickadee + Great Horned Owl
lifehistory pages: bot-blocked URLs inherited from the question bank, kept per
bank precedent; the pages exist). In-browser at :8000: **all 15 pages render**
from progress rows — flip-card count == category question count on every page
(backyard 51/45/36/34/32/25/14; starry 53/17/14/15/30/25/20/40), backs complete
(correct choice + explanation + source link where the bank question has a url),
4–6 key facts per page each with named source + https link, topic-group labels
match the bank's topics, mastery badge word matches the progress row (Plants
showed "learning" after one recorded practice answer — the mini quiz recorded
nothing), Back returns to progress, and the tab stays highlighted on "Progress
and Study" while a study page is open. Flip cards: native `<button>`s, click and
Enter both flip, `aria-pressed` toggles, CSS 3D flip with
`prefers-reduced-motion` → instant. Mini quiz: full 5-question run + "Try again"
resample verified on Plants (backyard), Constellations (starry), and as Guest —
localStorage byte-identical before/after on all three, zero new keys. Practice
launch from a study page: setup opened with the category preselected; with an
in-flight session the chunk-06 confirm fired ("Your current session isn't
finished. Replace it with Birds practice?") — dismiss kept the session (1/5
intact) and stayed on the study page, accept replaced it and landed on Birds
setup. Guest zero-writes gate: full mini quiz + five card flips as Guest left
localStorage byte-identical with zero new `vhso_*` keys (the study path never
calls storeSet/storeGet). Keyboard: rows, Back, practice, mini-quiz choices, and
flip cards are all native buttons; Enter-flip verified. Zero console errors
after the in-session fix below; both study files fetched 200; no failed requests
on any of the 15 pages. Test profile + data cleaned up afterward.

Bug found and fixed during the gate run (in-scope, recorded):
- the first cut cached the fetch **promise** in `ctx.study` while `renderStudy()`
  treated it as resolved data → `TypeError ... reading 'Plants'` on first page
  open. Fixed with `loadStudy(name)`, which caches only the resolved payload
  (`undefined` = not fetched yet, `null` = failed, object = loaded) and re-renders
  guarded by view + category.

Gate-reading notes (recorded, not defects):
- The gate's "back shows the first-listed choice" assumed the project invariant
  "correct answer listed FIRST"; the shipped backyard bank breaks it on 17
  questions (answerIndex 0×220, 1×14, 2×3; starry all 0). Implemented per
  contract line 54 — the back shows the **correct choice**
  (`choices[q.answerIndex]`), spot-checked on v001 (answerIndex 1 → "Black
  Walnut", not choice A).
- 133 of 237 backyard bank questions carry no `url` field (all 214 starry
  questions do); flip-card backs and quiz feedback show a source link only when
  the bank question has one — consistent with chunk-02 quiz behavior.
- Dark mode + phone width: structural only — same no-emulation limitation as
  chunks 02/06 (Robb's real-device spot-check still pending). The new styles are
  variable-only (`--card`/`--line`/`--bg`/`--accent`/`--good` + inherited text),
  `.fcgrid` is `repeat(auto-fill, minmax(160px, 1fr))` so it wraps at phone
  width by construction, and the reduced-motion media query is present.

Notes for chunk 08:
- Weather or Not (D) adds a subject end-to-end: manifest entry + counts,
  `data/weather-or-not.json`, `data/study/weather-or-not.json`, sticker ladder,
  `check.py` BASELINES + the new subject's counts. Study categories must match
  question categories both directions (check.py enforces since chunk 07).
- Flip cards and study pages derive purely from the question bank + study file —
  a new subject gets all 15-template machinery for free once its data lands.
- Researched content keeps its source URL + review flag (AGENTS.md invariant);
  study facts need `{ text, source, url }` with https (check.py enforces).
- `app.js` is at ~1,430 lines. The chunk-07 contract deferred the module split;
  recommendation stands — split before phase E, and reconsider if chunk 08's
  subject work pushes the file much past ~1,500.
- Weekly index stays empty (`{"available": []}`) unless a real curated file
  exists for the new subject (chunk-05 note still in force).

## Conventions in force

- **Visual/interactive benchmark:** `~/Workspace/Opencode/html1test/index3.html`
  (CellScope plant/animal cell explorer) is the reference for visual and
  interactive output on study pages — clickable hotspot SVG scenes with color
  identity that flows from the picked part (ring → card border → panel glow →
  chip), rich emoji/CSS/SVG art, accessible chip alternatives. Match its feel
  when building or polishing explorer categories.
- Vanilla HTML/CSS/JS, no framework, no build step; questions are flat JSON
  (`id, category, topic, question, choices[4], answerIndex, explanation, source, url?`).
- All localStorage keys are `vhso_*`-prefixed and schema-versioned (`.v1`),
  namespaced per subject.
- Privacy invariants (AGENTS.md) are hard rules: no accounts, no network calls,
  no analytics.
- Reference material (`VHE-SO/` docs, cue-card photos, `Context/` files) stays out
  of the repo; the content pipeline reads it only at build time.
- Commit style: short imperative subject lines.
- GitHub remote (due at end of chunk 02): **done 2026-12-27.** Repo
  `robbbrady/vhe-so-game` created + pushed. Spec §4's "private repo + public
  Pages" turned out to be impossible on this GitHub plan (no Pages from private
  repos), so Robb approved making the repo **public** — same pattern as
  SOQuiz/StarryNightQuiz/24Game; nothing kid-related is ever in the repo.
  PLAN.md's locked-decisions row is amended. Pages live at
  `https://robbbrady.github.io/vhe-so-game/` (index, manifest, `?subject=` deep
  link verified 200).
