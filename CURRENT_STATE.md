# Current State

**Chunk:** 04 done + committed (2026-12-27). Rewards core shipped: finished sessions
pay points scaled by accuracy (+ perfect bonus), per-subject 12-slot sticker ladders
live in the manifest and are validated by `check.py`, the per-profile rewards store
`vhso_rewards.v1` routes through the chunk-03 identity layer (Guest → memory only),
the chip shows pts, and the identity sheet gains the sticker shelf. The bring-over
ask now moves Guest points + stickers too.
**Next:** chunk 05 (challenges: daily, mastery, weekly) — draft
`docs/chunks/05.md` contract + kickoff for Robb's approval. Nothing is started
until then.
**Date:** 2026-12-27

## What exists

- `specs.md` — approved spec v0.1.
- `PLAN.md` — build plan; chunks 01 + 02 done, progress log current.
- `AGENTS.md` — session rules, project invariants, check commands.
- `docs/chunks/01.md` + `01-kickoff.md` — chunk-01 contract (done) and kickoff.
- `docs/chunks/02.md` + `02-kickoff.md` — chunk-02 contract (done) and kickoff.
- `docs/chunks/03.md` + `03-kickoff.md` — chunk-03 contract (done) and kickoff.
- `docs/chunks/04.md` + `04-kickoff.md` — chunk-04 contract (done) and kickoff.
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
  reset) re-keyed to `vhso_<sid>.{progress,prefs,session}.v1`.
- `data/manifest.json` — unchanged except `questions` counts added (237 / 214).
- `data/backyard-biologist.json`, `data/starry-starry-night.json`,
  `tools/check.py` — untouched in chunk 02 (check.py still exit 0).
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
