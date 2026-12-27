# Current State

**Chunk:** 02 done + committed (2026-12-27). The app shell exists: manifest-driven
subject picker, `?subject=<id>` deep links, runtime themes + themed SVG backgrounds,
and the quiz engine + Progress view ported from SOQuestionApp. Both subjects are
playable end-to-end at `http://localhost:8000`.
**Next:** chunk 03 (identity port) — draft `docs/chunks/03.md` contract + kickoff
for Robb's approval. Nothing is started until then.
**Date:** 2026-12-27

## What exists

- `specs.md` — approved spec v0.1.
- `PLAN.md` — build plan; chunks 01 + 02 done, progress log current.
- `AGENTS.md` — session rules, project invariants, check commands.
- `docs/chunks/01.md` + `01-kickoff.md` — chunk-01 contract (done) and kickoff.
- `docs/chunks/02.md` + `02-kickoff.md` — chunk-02 contract (done) and kickoff.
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
