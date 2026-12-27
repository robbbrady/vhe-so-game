# Current State

**Chunk:** 06 done + committed (2026-12-27). Progress and Study tab reworked:
category rows are mastery-colored (not started / learning / getting there /
strong ✓ — status word always shown as a chip) and clickable → practice launch
with the category preselected (confirm before replacing an in-flight session).
Colors derive from device-global progress only; bar fill follows the level;
summary/advice/review/Export/Import/Reset untouched.
**Next:** chunk 07 (template study pages) — draft `docs/chunks/07.md` contract +
kickoff for Robb's approval. Nothing is started until then.
**Date:** 2026-12-27

## What exists

- `specs.md` — approved spec v0.1.
- `PLAN.md` — build plan; chunks 01–06 done, progress log current.
- `AGENTS.md` — session rules, project invariants, check commands.
- `docs/chunks/01.md` + `01-kickoff.md` — chunk-01 contract (done) and kickoff.
- `docs/chunks/02.md` + `02-kickoff.md` — chunk-02 contract (done) and kickoff.
- `docs/chunks/03.md` + `03-kickoff.md` — chunk-03 contract (done) and kickoff.
- `docs/chunks/04.md` + `04-kickoff.md` — chunk-04 contract (done) and kickoff.
- `docs/chunks/05.md` + `05-kickoff.md` — chunk-05 contract (done) and kickoff.
- `docs/chunks/06.md` + `06-kickoff.md` — chunk-06 contract (done) and kickoff.
- `index.html` — shell: header (`#back`, `#app-title`, `#app-sub`, `#tabs` with
  Quiz / Progress and Study), `<main id="app">`, `<div id="bg">`, neutral
  `theme-color` meta, inline `data:,` favicon (suppresses a 404 console error).
- `style.css` — structural rules ported from SOQuestionApp; neutral slate `:root`
  defaults (light + dark) since subject palettes are injected at runtime; shell
  additions (`.back`, `.subj-card`, `#bg` fixed layer, opacity .12/.16,
  `prefers-reduced-motion` hides `#bg`).
- `app.js` — single IIFE: manifest fetch → picker; `?subject=` deep link (unknown
  → picker, URL kept in sync via `history.replaceState`); per-subject `ctx` built
  in `enterSubject` with lazy data fetch; theme injected as `<style
  id="subject-theme">` from manifest (light + dark), `theme-color` meta synced;
  `meadow` / `night-sky` SVG backgrounds (night sky uses a seeded LCG, crescent
  moon via `fill-rule="evenodd"`); quiz engine ported from the source (sessions
  5/10/20/30 + custom, unseen-first weighting, drill mode, streaks, feedback
  lines, results + "Work on these", category/topics progress, export/import,
  reset) re-keyed to `vhso_<sid>.{progress,prefs,session}.v1`; progress tab
  carries chunk 06's mastery-colored clickable category rows (`masteryLevel()`,
  `practiceCategory()`, level-driven `barEl()`).
- `data/manifest.json` — unchanged except `questions` counts added (237 / 214).
- `data/backyard-biologist.json`, `data/starry-starry-night.json`,
  `tools/check.py` — question files untouched since chunk 01; check.py extended in
  chunks 04 (ladders) and 05 (weekly index).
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

## Conventions in force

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
