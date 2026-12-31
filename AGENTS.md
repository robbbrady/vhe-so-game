# Project conventions

Read `CURRENT_STATE.md` first. It is the handoff between sessions.

## Rules

- Escape hatch first: if a chunk needs anything outside its contract, stop and
  write why into `CURRENT_STATE.md`. Do not expand scope silently.
- Implement the chunk exactly as written; stop and record, never improvise.
- One responsibility per file. Split before a file grows unwieldy.
- The project's check command must pass before a chunk is called done.
- No new dependency without a line in `PLAN.md` explaining why.
- Commit only intended files; leave unrelated dirty items uncommitted.
- After every chunk: mark it done in `PLAN.md`, add the Progress Log row, and
  refresh `CURRENT_STATE.md`.
- Every chunk kickoff prompt gets a copy saved as `docs/chunks/<id>-kickoff.md`,
  alongside its contract `docs/chunks/<id>.md`.

## Project invariants (from specs.md — not negotiable in-session)

- Static, client-side only: no backend, no accounts, no runtime network calls,
  no analytics or telemetry.
- Kid privacy: nicknames only (≤12 chars, never real names); Guest state is
  memory-only; all persistence is device-local localStorage.
- Question content: correct answer listed FIRST in source data; researched
  questions keep their source URL and review flag.
- No licensed images, no runtime network calls. Art is
  emoji/CSS/SVG or **locally generated images** (AI-generated via the session
  image tool, or public-domain with recorded source+license), stored in the
  repo with provenance (amended 2026-12-28, Robb).
- Audio: bird-call recordings only, from CC BY-NC-SA sources (xeno-canto /
  Cornell Lab), stored in the repo with per-clip source URL, recording ID,
  and attribution recorded in a genlog (amended 2026-12-29, Robb).

## Commands

```
python3 tools/serve.py            # dev → http://localhost:8000, no-store headers
                                  # (plain `python3 -m http.server 8000` also works but
                                  # browsers may heuristically cache index.html → stale assets)
node --check app.js           # JS syntax — must be clean
python3 tools/check.py        # data validation: counts, schema, manifest consistency (created in chunk 01)
```

No build step — GitHub Pages serves the folder as-is.
