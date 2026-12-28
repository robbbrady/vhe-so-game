# VHE-SO-Game — Build Plan

**Status:** Plan v1 (2026-12-27)
**Reference:** `specs.md` v0.1 (approved 2026-12-27) — amended below where it conflicts with later decisions

> This file is the single source of truth. After every chunk: mark it done, add a
> Progress Log line, and refresh `CURRENT_STATE.md`. A fresh session should need
> only `CURRENT_STATE.md` + the files listed in the next chunk's contract.

---

## 1. What we're building

One static web app where kids prepare for Georgia Science Olympiad study events: a
subject picker (deep-linkable), the quiz engine migrated from SOQuestionApp (sessions
of 5/10/20/30, progress bar, streaks, results), a "Progress and Study" tab whose
mastery-colored categories open template study pages, and gamification ported from
24Game — nickname profiles (no accounts, no network, localStorage only), points,
per-subject sticker shelves, and daily/mastery/weekly challenges. v1 = the two
migrated subjects (Backyard Biologist, 237 questions; Starry, Starry Night, 214).
An expansion phase adds the six remaining study events; a final phase adds bespoke
interactive pages per subject with weakness-driven emphasis.

## 2. Locked decisions

Carried from `specs.md` §4 — the full table lives there; these are the ones every
chunk must honor:

| Decision | Choice |
|---|---|
| Architecture | One app shell + `data/manifest.json` + per-subject data files |
| Repo & hosting | ~~Private repo~~ **amended 2026-12-27: public repo** (GitHub plan can't serve Pages from private repos; SOQuiz/StarryNightQuiz/24Game are public too — Robb approved); public GitHub Pages site (`*.github.io`); kid data never touches it |
| v1 scope | Phases A–C, 2 migrated subjects; 6 more subjects = expansion phase after |
| Landing | Subject picker + `?subject=<id>` deep links; unknown id → picker |
| Tabs | Two: Quiz \| Progress and Study; sticker shelf on the profile chip |
| Identity | 24Game layer ported wholesale minus classroom/competition; Guest = memory-only; 30-min idle reset |
| School tablets | Honest practice: live in-session points, nothing persists for Guests |
| Rewards | Points (accuracy) + per-subject sticker ladders (~12–15), consistency-weighted; emoji art only |
| Challenges | Daily + mastery committed; weekly auto-rotate + curated file override; timed sim = stretch |
| Study pages | Template for every category in v1; bespoke = one interactive page per subject, categories as hotspots, weak categories emphasized, built last (Phase E) |
| Themes | Per-subject palettes + themed CSS/SVG backgrounds from the manifest; dark-mode variants; reduced-motion safe |
| Content pipeline | Official PDF → researched questions, correct answer first, source URL, review flag |
| Progress data | Starts empty on the new origin; Export/Import = manual carry-over |
| `personal/` copies | Untouched, out of scope |
| Performance budgets | specs.md §5.7 — measured before/after build, recorded there first |

## 3. Chunks

Every chunk declares its verification gate before any code is written. Chunking
approved by Robb 2026-12-27.

| Chunk | Name | Depends on | Verification gate | Status |
|---|---|---|---|---|
| 01 | Data migration + manifest (A) | — | `python3 tools/check.py` exits clean: 237 + 214 questions, schema fields complete, categories 7/8, ids unique per subject, manifest consistent with data; copies byte-identical to source | **done** |
| 02 | App shell: picker, deep links, themes + backgrounds (A) | 01 | Served at :8000, both subjects play end-to-end at phone + tablet sizes; `?subject=` works; unknown id → picker; `node --check app.js` clean; zero console errors | **done** |
| 03 | Identity port (A) | 02 | Two nickname profiles coexist on one device; Guest state wiped on reload; 30-min idle reset fires; header chip renders on all screens | **done** |
| 04 | Rewards core: points + sticker shelves (B) | 03 | Points accrue and persist per profile; per-subject shelves award milestones; Guest awards stay session-only | **done** |
| 05 | Challenges: daily, mastery, weekly (B) | 04 | Daily set identical for all profiles the same date; mastery awards at ≥90%; curated weekly file overrides auto set when present; timed sim is stretch (droppable without plan change) | **done** |
| 06 | Progress and Study tab (C) | 02 | Existing stats unchanged; every category mastery-colored and clickable; colors reflect real history | **done** |
| 07 | Template study pages (C) | 06 | Every category in both subjects has a study page (facts, flip cards, mini quiz); "Practice this category" launches a filtered session; zero console errors → **v1 complete** | **done** |
| 08 | Weather or Not (D) | 07 | check.py extended: new subject passes schema + counts; study content + sticker ladder live; review flags set | planned |
| 09 | Disease Detectives (D) | 08 | Same gate as 08 | planned |
| 10 | Data Crunchers (D) | 09 | Same gate as 08 | planned |
| 11 | Deep Blue Sea (D) | 10 | Same gate as 08 | planned |
| 12 | No Bones About It (D) | 11 | Same gate as 08 | planned |
| 13 | Rock Hound (D) | 12 | Same gate as 08 → **all 8 subjects live** | planned |
| 14+ | Bespoke subject pages (E, v2) | 13 | One chunk per subject; order set at Phase E kickoff; gate per page | planned |

## 4. Progress log

| Date | Chunk | Verdict | Note |
|---|---|---|---|
| 2026-12-27 | — | spec approved | `specs.md` v0.1 approved as-is at the review gate; scaffold committed |
| 2026-12-27 | 01 | done | Both question sets copied verbatim (sha256 match sources); `data/manifest.json` + `tools/check.py` authored; gate passed: 237 + 214 questions, 7/8 categories, schema + id checks clean, exit 0. Checker negative-tested (injected faults → exit 1). No scope expansion. Uncommitted pending Robb. |
| 2026-12-27 | 02 | done | `index.html` + `style.css` + `app.js` written; manifest gained `questions` counts only. Engine ported from SOQuestionApp, re-keyed to `vhso_<sid>.*.v1`; picker + deep links + per-subject themes/backgrounds from manifest. Gates passed: `node --check` clean, `check.py` exit 0, both subjects played end-to-end in-browser (sessions, resume, filters, weak mode, export/import/reset), zero console errors, only `manifest.json` fetched pre-selection. Port notes: export re-keyed to `so-prep` app id + `so-prep-<sid>-progress.json` filename; inline `data:,` favicon link added to kill a 404 console error. Width/dark/reduced-motion verified structurally (600px, zero overflow; CSSOM rule checks) — device spot-check pending Robb. |
| 2026-12-27 | 02 | published | GitHub remote created and pushed (`robbbrady/vhe-so-game`); repo made **public** + Pages enabled after the private-repo plan limit surfaced (Robb approved; spec §4 row amended above). Live at `https://robbbrady.github.io/vhe-so-game/` — index, manifest, and deep link all 200. |
| 2026-12-27 | 03 | done | Identity layer ported from 24Game: profiles (`vhso_players.v1`, `vhso_identity.v1`), avatar + nickname sheets, memory-only Guest, bring-over ask, 30-min idle reset, header chip on all screens. Subject stores routed through identity (`storeGet`/`storeSet`): profile → localStorage, Guest → memory. Keys shipped `.v1`-versioned per project convention (spec §5.1 wrote `vhso_players` unversioned — recorded adaptation). Gates passed: `node --check` clean, `check.py` exit 0; two profiles coexist + switch + survive reload; Guest plays with zero `vhso_*` progress writes and is wiped on reload; bring-over ask both ways; idle reset via backdated `seen` (both buttons); remove/tidy-up confirm, removing current player drops to Guest forced; chunk-02 behavior unchanged (resume, deep link, tabs, reset); zero console errors. Two bugs found + fixed in-session: chip click handler missing; bring-over sheet didn't close after choosing. Classroom/competition modes dropped per locked decision. |
| 2026-12-27 | 04 | done | Rewards core: finished sessions pay `10 × size × accuracy` + 25 perfect bonus (early-ended earn nothing, `endedEarly` flag); `vhso_rewards.v1` per-profile store routed through identity (Guest → `guestMem.rewards`, memory-only). 12-slot sticker ladders per subject live in `data/manifest.json` (`stickers` arrays; subsume the spec's count field); `check.py` validates them (12–15, unique ids, required fields, axis set) — negative-tested. Award pass runs once per completed session (`awarded` flag on the session): points, daily streak (local-date, once/day), `bestAcc`, milestone evaluation (first/streaks/perfect/cat90/best/sweep); challenge-axis slots exist but award from chunk 05. Results screen shows "+N pts" + "New sticker(s)!" block; chip shows `N pts` when > 0; identity sheet gains "⭐ Sticker shelf" (earned = emoji + name + date, locked = dimmed with hint, per-subject "N of 12 collected", Guest sees "(guest: not saved)"). Bring-over ask extended: Guest points + stickers ride along ("Yes" adds points, unions stickers keeping original dates; "No" discards). Remove/tidy confirm wording covers points and stickers; removal deletes the profile's rewards entry. Gates passed: formula hand-checked (4/5 → +40; 5/5 → +75 = 10×5×1 + 25); no double-award across re-render/tab switch/reload; two profiles accrue separately (265 pts/6 stickers vs seeded 30/1); milestones each fired exactly once (streak3 via seeded 2-day streak; cat90 via ≥2 category attempts at ≥90%); Guest awards live in-session with byte-identical localStorage, wiped on reload; idle reset + chunk-03 behavior unchanged; zero console errors. |
| 2026-12-27 | 05 | done | Challenges shipped: date-seeded daily + ISO-weekly sets (24Game's mulberry32 `seeded()` ported; seeds `so-prep-daily-<sid>-<date>` / `so-prep-weekly-<sid>-<week>`, Fisher–Yates, first 10 — identical on every profile/device, no network), mastery = 10-question single-category unseeded session (≥90% completes). First daily/weekly completion pays +25 on top of session points; replays pay nothing and record nothing (anti-farming); mastery pays standard points, its reward is the `mastery1` slot. Completions record per profile in the rewards entry as `ch: { daily:{date:ts}, weekly:{week:ts}, mastery:{cat:ts} }` (dates so a future daily-run streak can compute); `daily10`/`weekly4`/`mastery1` ladder slots now award in `awardSession()`. Weekly override lever: `data/weekly/index.json` (`available` list, ships empty) gates fetches so a missing curated file is never probed (no 404s); listed `<sid>-<week>.json` replaces the auto set; `check.py` validates index + listed-file schema — negative-tested (missing file, bad schema, non-list, path traversal → exit 1). Challenges card on the quiz setup screen (status rows + mastery category dropdown); results screen shows "+25 challenge bonus"; bring-over "Yes" unions `ch` keeping original timestamps. Gates passed: seeded sets identical across profiles + reload, differ by subject; ISO week math cross-checked against Python `isocalendar()` (9 cases); daily first-completion +150 (100+25+25) then replay silent; weekly +25 + override swap + auto-set restore (temp file cleaned); mastery 80% records nothing / 90% records + awards `mastery1` once / replay normal points; seeded 10+4 `ch` entries fired daily10 + weekly4 exactly once; Guest completions memory-only + wiped on reload + bring-over both ways; no double-award on reload; chunk 03/04 regressions clean; zero console errors, zero failed requests. |
| 2026-12-27 | 06 | done | Progress and Study tab reworked per contract. Category rows now carry a 4-level mastery scale — not started (0 answers) / learning (<70%) / getting there (≥70% <90%, or ≥90% with <MIN_ATTEMPTS answers) / strong ✓ (≥90% with ≥2 answers), same rule as the cat90 sticker — with the status word always shown as a colored chip (never color alone). Rows are native `<button>`s with full aria-labels; a click runs `practiceCategory(name)`: sets + persists `prefs.category`, confirms before replacing an in-flight `done > 0` session, lands on quiz setup preselected. Bar keeps width = accuracy but fill color follows the level; the old 60/80 thresholds died with `barEl()`. Colors derive from device-global `ctx.progress` only (per-profile `ch.mastery` does not tint rows); no new storage keys, no data/check.py changes; legend line under "By category"; summary/advice/review/Export/Import/Reset untouched. Gates passed: `node --check` clean, `check.py` exit 0; seeded hand-checked tables in **both subjects** rendered all four levels with correct word + color and every boundary (70% → getting there; 90%·n=10 → strong; 100%·n=1 → getting there (guard); 100%·n=2 → strong; 0 → not started, empty bar); live category play updated its row + summary card without reload; practice launch verified (pref persisted, setup preselected, session drew only that category, Enter key fired via native button, confirm dismiss kept the session / accept replaced it); regressions clean (Drill button, review list grew on a missed question, Export/Import merge kept richer record + skipped bogus ids, Reset confirm cleared); Guest rows colored from memory-only progress with no new `vhso_*` writes (identity rewrite pre-existing); zero console errors, zero failed requests. Dark mode + phone width structural only (no emulation tooling — same limitation as chunk 02; new styles are variable-driven with dark `--warn-bg` defined in both theme blocks). |
| 2026-12-27 | 07 | done | Template study pages shipped — **v1 complete** (Phase C exit gate). New `data/study/<sid>.json` per subject (backyard-biologist 7 categories/35 facts, starry-starry-night 8/33), every fact with a named source + https URL; `check.py` gains study validation (file exists, category keys match question categories both directions, 3–6 facts, non-empty text/source, https-only) — negative-tested four ways (missing file, key mismatch both directions, empty source, `http://` url → each exit 1). URL audit of all 57 unique source URLs: 55×200 (macombso 2026 rules PDF slow on first attempt, confirmed 200 on retry), 2×403 (allaboutbirds Carolina Chickadee + Great Horned Owl lifehistory — bot-blocked URLs inherited from the question bank, kept per bank precedent; pages exist). `app.js` (1,429 lines): third view (`ctx.view = "study"` + `ctx.studyCat`), progress rows re-pointed from practice launch to `openStudyPage(name)` (aria-label + legend reworded); study page = mastery badge (reuses `masteryLevel()` + `barEl()`) + "Practice this category" → `practiceCategory()` unchanged, key-facts card (lazy-fetched once per subject, cached in `ctx.study` — undefined loading / null failed / object loaded), topic-grouped flip cards built from the question bank (front = question; back = correct choice + explanation + source link when the bank question has a url; native `<button>`s, CSS 3D flip, `aria-pressed`, reduced-motion → instant), and a 5-question inline mini quiz with all state in `ctx.mini` — zero writes to progress/rewards/session anywhere in the study path. `style.css`: study/flip/mini-quiz styles, variables only. Gates passed: `node --check` clean, `check.py` exit 0; all 15 pages render from rows (flip-card count == category question count: 51/45/36/34/32/25/14 and 53/17/14/15/30/25/20/40; backs complete; badge word matches the progress row; Back returns; tab stays highlighted on Progress and Study); flip via click + Enter with aria-pressed toggling; mini quiz full run + "Try again" resample on both subjects and as Guest with byte-identical localStorage and zero new keys; practice launch preselects the category and the in-flight confirm fires (dismiss keeps the session on the study page, accept replaces it and lands on setup); Guest zero-writes gate passed (mini quiz + card flips touch nothing); zero console errors after one in-session bug fix (first cut cached the fetch promise as data → TypeError on first open; fixed to cache only the resolved payload). Gate-reading notes recorded in CURRENT_STATE.md (flip backs use `choices[answerIndex]`, not literally choice A — 17 backyard questions have answerIndex ≠ 0; 133 backyard bank questions carry no url, so those cards show no source link, matching chunk-02 quiz behavior). Dark mode + phone width structural only (same limitation as 02/06). |
