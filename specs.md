# VHE-SO-Game — Specification

**Status:** Draft v0.1 (2026-12-27)
**Type:** Multi-subject Science Olympiad practice game — static, client-side web app (quiz + interactive study + rewards)
**Platform:** GitHub Pages; mobile-first (phones and school tablets), desktop for testing

---

## 1. Summary

Kids prepare for Georgia Science Olympiad study events in one app instead of one app per
event: they pick a subject, run quiz sessions with the proven SOQuestionApp engine, study
weak categories through interactive pages, and earn points and stickers that reward both
accuracy and daily consistency. It runs at home on personal devices and on a school pool of
shared tablets, where each session can start fresh. v1 covers the two existing subjects
(Backyard Biologist, Starry, Starry Night — 451 migrated questions); an expansion phase adds
the six remaining study events; a final phase replaces template study pages with bespoke
interactive pages per subject.

**Design pillars**

1. **One shell, subject data.** The app looks and functions identically for every subject;
   only the questions, theme, and study content change. Adding a subject is a data file plus
   one manifest line, never a code change.
2. **Kid-first privacy.** No accounts, no backend, no network calls, no analytics. Everything
   persists in localStorage on the device; kids enter nicknames only, never real names.
   (24Game's privacy rules, ported verbatim.)
3. **Reward accuracy and consistency.** Points measure how well kids answer; the sticker
   ladders reward showing up daily over cramming weekly.
4. **Every category is studied, not just quizzed.** Template study pages cover every category
   from day one; bespoke interactive pages per subject are the promised end state, with weak
   categories visually promoted.
5. **Evidence before polish.** Performance budgets are recorded before the build (§5.7); every
   milestone ships only through its verification gate.

---

## 2. Goals (v1)

v1 = build phases A–C (see §5.8). Measurable:

- One static site on GitHub Pages where a kid picks Backyard Biologist or Starry, Starry
  Night, plays a session, and sees progress — on a phone and a tablet, portrait and landscape.
- All 451 existing questions migrated with schema intact (237 Backyard Biologist, 214 Starry,
  Starry Night); every question keeps its `source` flag and review status.
- Multi-kid identity ported from 24Game: nickname profiles (≤12 chars) with avatars, Guest
  mode that is memory-only, 30-minute idle reset.
- Per-subject sticker shelves (~12–15 milestones each, §5.4), profile points, and three
  challenge types live: daily, mastery, and weekly (auto-rotating with curated override).
- The second tab ("Progress and Study") shows the existing red/green per-category stats,
  every category clickable into a template study page (key facts, flip cards, mini quiz),
  color-coded by mastery, with "Practice this category" launching a filtered session.
- Per-subject color themes plus themed CSS/SVG backgrounds (night sky for Starry Starry
  Night; birds/trees/foliage for Backyard Biologist), dark-mode variants, reduced-motion safe.
- Performance budgets in §5.7 met and measured at publish time.
- Zero console errors at each milestone's gate.

## 3. Non-goals

- No accounts, servers, leaderboards, or cross-device progress sync.
- No classroom mode or competition mode (24Game features deliberately dropped — school kids
  track weaknesses manually between the weekly after-school sessions).
- No audio, no native app, no build-type events (Barge, Bridge, rockets, etc. need no quiz app).
- No admin dashboard — data files are the CMS.
- No analytics or telemetry of any kind.
- No offline support in v1 (deferred, §6).
- No bespoke interactive pages in v1 (Phase E, §5.8).

---

## 4. Locked decisions

| Decision | Choice | Why |
|---|---|---|
| Architecture | One app shell + `data/manifest.json` + per-subject data files; subject picker landing | Dec 21 chat analysis: the two existing apps differ only in data, theme colors, and storage keys (diff evidence) |
| Repo & hosting | New private GitHub repo + new Pages site; `SOQuiz` and `StarryNightQuiz` repos/sites stay as untouched archives | Robb, 2026-12-27 |
| v1 scope | Phases A–C with the 2 migrated subjects; the 6 remaining subjects are the expansion phase after v1 | Robb, approving the sweep with this revision |
| Deep links | `?subject=<id>` opens a subject directly; unknown id falls back to picker | Robb |
| Tab structure | Two tabs: Quiz \| Progress and Study; sticker shelf hangs off the profile chip, no third tab | Robb — keeps the existing red/green stats layout, categories become clickable |
| Identity model | 24Game identity/privacy layer ported wholesale minus classroom and competition modes | Robb, Round 2 Q1 |
| School tablets | Guest = memory-only practice; points/streaks display live in-session but nothing persists for Guests; rewards live on devices with profiles (home) | Robb, Round 2 Q1 — consistency ladder honestly can't follow a kid across a tablet pool |
| Rewards economy | Points per session scaled by accuracy + per-subject sticker ladders (~12–15 each), consistency-weighted (daily > weekly) | Robb, Round 1 Q2 + refinement |
| Sticker art | Emoji/icon badges only — no custom art, no licensed assets | Sweep #7/#11 |
| Challenges | Daily (date-seeded, same for everyone) + mastery (90%+ category) committed; timed test simulation is a stretch in the same phase | Robb, Round 1 Q4 / Round 2 |
| Weekly challenge | Auto date-rotating set by default; a curated per-subject file overrides it for the week when present | Robb, Round 3 Q3 — gives Robb the weekly lever |
| Study pages | Template pages for every category in v1; end state = one bespoke interactive page per subject with categories as hotspots, weak categories visually emphasized, built last | Robb, Round 3 Q1 |
| Themes & backgrounds | Per-subject palettes from the manifest; themed backgrounds drawn in lightweight CSS/inline SVG, low opacity, dark-mode variants, reduced-motion safe | Robb, sweep #11 + his background request |
| Content pipeline | Official event PDF → researched questions (correct answer first, source URL, flagged for Victoria's review) — same as Starry, Starry Night | Robb, Round 0 |
| Progress data | Progress starts empty on the new origin; Export/Import remains the manual carry-over path | Locked in change plan; cross-origin auto-migration is impossible |
| Duplicate copies | `personal/SOQuestionApp` and `personal/VHE-SO` untouched, out of scope | Robb |
| Performance budgets | Recorded in §5.7 before any build work | Sweep #8 — measure-first |

---

## 5. Systems

### 5.1 App structure & data model

```
index.html            picker screen + two-tab shell (Quiz | Progress and Study)
app.js                shell: manifest load, picker, deep links, session engine, identity, rewards
style.css             shared layout + semantic colors; per-subject palette/background injected at runtime
data/manifest.json    subject list (below)
data/backyard-biologist.json    migrated, 237 questions
data/starry-starry-night.json   migrated, 214 questions
data/weekly/*.json    optional curated weekly-challenge overrides
README.md, CURRENT_STATE.md, PLAN.md, AGENTS.md, docs/chunks/
```

Manifest entry per subject:

```json
{
  "id": "backyard-biologist",
  "title": "Backyard Biologist",
  "subtitle": "Georgia Science Olympiad 2026",
  "data": "data/backyard-biologist.json",
  "reviewStatus": "partial",
  "studyGuide": "template",
  "theme":  { "light": { "...css custom props..." }, "dark": { "...css custom props..." } },
  "background": "meadow",
  "stickers": 14
}
```

Question schema unchanged from the existing apps:
`id, category, topic, question, choices[4], answerIndex, explanation, source, url?`.

Storage keys (all localStorage, schema-versioned):

- `vhso_players` — profile layer (24Game store/pstore pattern; Guest state in-memory only)
  Guest "in-memory only" means **tab-session-scoped** (amended 2026-12-31): the guest
  identity flag + progress/rewards/session live in **sessionStorage** (`so-prep.guest-session`)
  so they survive full-page round trips to standalone study pages and are gone when the
  tab closes — never written to disk (localStorage), keeping the kid-privacy invariant.
  Named-player storage is unchanged (localStorage).
- `vhso_<subjectid>.progress.v1` — per-subject right/wrong history, streaks, points earned
- `vhso_<subjectid>.prefs.v1` — category filter, mode
- `vhso_<subjectid>.session.v1` — active session
- `vhso_rewards.v1` — profile points + per-subject sticker shelves

### 5.2 Screens

- **Picker (landing):** subject cards with title, question count, mastery %, theme accent,
  and themed background hint. Deep-linkable via `?subject=<id>`.
- **Quiz tab:** unchanged engine — sessions of 5/10/20/30, progress bar, streaks,
  encouragement, results screen. Category filter and modes carry over.
- **Progress and Study tab:** existing stats (per-category and per-topic red/green counts,
  weak topics) stay at the top; the category list becomes mastery-colored and clickable;
  below it, Export/Import and progress tools.
- **Study page (template, per category):** key facts (sourced), flip cards built from the
  question bank (question front → answer/explanation back, CellScope pattern), a 5-question
  mini quiz, mastery badge, and "Practice this category" launching a filtered session.
- **Profile chip (header, all screens):** `avatar · nickname · pts` (24Game pattern); tap
  opens the identity sheet and the per-subject sticker shelf.

### 5.3 Identity & privacy (24Game port)

Nickname-only profiles (≤12 chars, "Stays on this device. Nothing is sent anywhere."),
avatars, Guest ("Just play") = in-memory only, 30-minute idle reset, destructive actions
always confirm. No classroom/competition modes. No network calls of any kind at runtime.

### 5.4 Rewards

- **Points:** per session, scaled by accuracy; daily/weekly challenge completions pay a
  bonus. Points are lifetime per profile (one number, like 24Game).
- **Sticker ladders (per subject, ~12–15):** two axes, consistency-weighted. Starter ladder
  (final list locked at the rewards phase kickoff, per subject):
  - *Consistency:* first session · 3-day streak · 7-day streak · 14-day streak · 30-day
    streak · 10 daily challenges · 4 weekly challenges
  - *Accuracy:* first perfect session · first 90%+ category · personal-best session ·
    five-in-a-row clean sweep · one sticker per mastery challenge earned (per category)
- **Challenges:**
  - *Daily:* date-seeded set (same questions for every kid that day, per subject); first
    completion pays the bonus.
  - *Mastery:* session drawn from one category; ≥90% earns that category's sticker.
  - *Weekly:* date-rotating set by default; `data/weekly/<subject>-<iso-week>.json` overrides
    it for the week when present (Robb curates; format = question JSON).
  - *Timed test simulation (stretch):* N questions, countdown, pass line, over the existing
    session engine.

### 5.5 Theming & backgrounds

Per-subject palettes come from the manifest and are applied as CSS custom properties at
runtime (light + dark). Each subject gets a themed background drawn in CSS/inline SVG —
constellation night sky for Starry, Starry Night; birds, trees, and foliage for Backyard
Biologist; likewise for future subjects — rendered low-opacity behind content, with dark-mode
variants and fully disabled under `prefers-reduced-motion`. No image assets.

### 5.6 Content pipeline

Migration (v1): copy both existing `questions.json` files into `data/` verbatim.
Expansion (Phase D), per subject: official event description PDF → researched question set
in the established format (`tools/` scripts + `data/research_*.json`, correct answer first,
source URL, `source: "research"`), flagged for Victoria's review, plus template study content
and the subject's sticker ladder. Each subject is its own approved chunk.

### 5.7 Performance budgets (recorded before build)

Baseline evidence: current Backyard Biologist app ≈ 176 KB uncompressed (140K questions +
24K JS + 8K CSS + 4K HTML); 24Game fits in one 104 KB file; CellScope study page is 44 KB.

- Picker + shell: < 80 KB uncompressed; first paint < 2 s on school Wi-Fi (mid-range phone)
- Each subject data file: < 250 KB; loaded lazily on subject selection only
- Whole site across all 8 subjects (Phase D complete): < 1.6 MB uncompressed
- Themed backgrounds and animations: 60 fps on older iPads, or reduced-motion compliant
- Lighthouse mobile performance ≥ 85 at publish

### 5.8 Milestones (build order)

| Phase | Contents | Ships when |
|---|---|---|
| A — Core | Scaffold, manifest, 2 migrated subjects, picker + deep links, themes + backgrounds, identity port, per-subject progress | Playable end-to-end on phone + tablet, zero console errors |
| B — Rewards | Points, sticker ladders, daily + mastery + weekly challenges (timed sim = stretch) | Awards persist per profile; Guest stays memory-only; challenges rotate |
| C — Study | Progress and Study tab, mastery-colored clickable categories, template study pages | Every category browsable, practice launch works, v1 is done |
| D — Expansion | 6 subjects: Weather or Not, Disease Detectives, Data Crunchers, Deep Blue Sea, No Bones About It, Rock Hound — one chunk each | Per-subject gate: questions reviewed-flagged, study content, sticker ladder live |
| E — Bespoke (v2) | One interactive page per subject; categories as hotspots; weak categories visually emphasized | One page per chunk, each with its own gate |

Definition of done per chunk: verification gate passes in a real browser at phone + tablet
sizes, zero console errors, CURRENT_STATE.md + PLAN.md progress rows updated, only intended
files committed.

---

## 6. Open / deferred

| Item | Reason deferred | Revisit |
|---|---|---|
| Offline support (service worker) | Pages needs network; school Wi-Fi assumed adequate; cache invalidation complexity isn't worth it pre-evidence | After Phase D, or immediately if school connectivity proves flaky |
| Timed test simulation | Stretch item inside Phase B; droppable without plan change | Phase B kickoff |
| Bespoke interactive pages | Biggest build in the project; templates must prove the UX first | Phase E, after D |
| Exact sticker ladder wording/art per subject | System is locked; per-subject lists are content | Phase B kickoff |
| Study-page key-fact content for the 6 new subjects | Depends on each subject's research pass | Phase D, per subject |
| App display title | Working title "SO Prep"; kids never see the repo name | Rename anytime; decide at Phase A |
| `personal/` duplicate copies | Out of scope by decision | Whenever Robb chooses to prune |
| Reference material (`VHE-SO/` docs, `SSNight/` photos, `Context/` files) | Source material, not app code; stays out of the repo | Never — used by the pipeline only |

---

## What changed

- v0.1 (2026-12-27) — initial spec from the grilling session (Round 0 decisions, Rounds 1–3
  grilling, 14-point completeness sweep with the v1 = 2-subjects revision).
