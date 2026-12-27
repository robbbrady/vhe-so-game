#!/usr/bin/env python3
"""Data validation for SO Prep (VHE-SO-Game).

Checks data/manifest.json against the per-subject question files:
  - manifest parses and carries the required fields for every subject
  - each subject's data file exists and parses
  - question counts and category counts match the approved baselines
  - every question carries the required schema fields
  - choices is a list of exactly 4 non-empty strings; answerIndex in range
  - ids are unique within each subject

Exit code 0 = all checks pass; 1 = any failure (each failure is printed).
Extend BASELINES when a new subject lands (see PLAN.md chunks 08-13).
"""

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST_PATH = ROOT / "data" / "manifest.json"

# Approved baselines from the chunk-01 contract (docs/chunks/01.md).
# questions, categories. New subjects add a row here at their chunk kickoff.
BASELINES = {
    "backyard-biologist": {"questions": 237, "categories": 7},
    "starry-starry-night": {"questions": 214, "categories": 8},
}

REQUIRED_FIELDS = ["id", "category", "topic", "question", "choices",
                   "answerIndex", "explanation", "source"]
SUBJECT_KEYS = ["id", "title", "subtitle", "data", "reviewStatus",
                "studyGuide", "theme", "background", "stickers"]
STICKER_AXES = {"consistency", "accuracy", "challenge"}
STICKER_FIELDS = ["id", "e", "n", "h", "axis"]

errors = []


def fail(msg):
    errors.append(msg)


def check_manifest():
    try:
        with open(MANIFEST_PATH, encoding="utf-8") as f:
            manifest = json.load(f)
    except (OSError, json.JSONDecodeError) as e:
        fail(f"manifest: cannot read/parse {MANIFEST_PATH}: {e}")
        return None

    app = manifest.get("app")
    if not isinstance(app, dict) or not app.get("title"):
        fail("manifest: missing app.title")

    subjects = manifest.get("subjects")
    if not isinstance(subjects, list) or not subjects:
        fail("manifest: subjects must be a non-empty list")
        return None

    seen_ids = set()
    for i, subj in enumerate(subjects):
        label = f"manifest.subjects[{i}]"
        if not isinstance(subj, dict):
            fail(f"{label}: not an object")
            continue
        for key in SUBJECT_KEYS:
            if key not in subj:
                fail(f"{label}: missing '{key}'")
        sid = subj.get("id")
        if sid:
            label = f"manifest.subjects[{sid}]"
            if sid in seen_ids:
                fail(f"{label}: duplicate subject id")
            seen_ids.add(sid)
        theme = subj.get("theme")
        if not isinstance(theme, dict) or not all(
                isinstance(theme.get(m), dict) and theme.get(m)
                for m in ("light", "dark")):
            fail(f"{label}: theme must have non-empty 'light' and 'dark' objects")
    return manifest


def check_stickers(subject):
    """Validate a subject's sticker ladder (chunk-04 contract)."""
    sid = subject.get("id", "<no id>")
    ladder = subject.get("stickers")
    if not isinstance(ladder, list):
        fail(f"{sid}: 'stickers' must be a list")
        return
    if not (12 <= len(ladder) <= 15):
        fail(f"{sid}: sticker ladder must hold 12-15 entries, found {len(ladder)}")
    seen = set()
    for i, st in enumerate(ladder):
        where = f"{sid}.stickers[{i}]"
        if not isinstance(st, dict):
            fail(f"{where}: not an object")
            continue
        for field in STICKER_FIELDS:
            if field not in st:
                fail(f"{where}: missing '{field}'")
        for field in ("id", "e", "n", "h"):
            val = st.get(field)
            if field in st and not (isinstance(val, str) and val.strip()):
                fail(f"{where}: '{field}' must be a non-empty string")
        axis = st.get("axis")
        if "axis" in st and axis not in STICKER_AXES:
            fail(f"{where}: 'axis' must be one of {sorted(STICKER_AXES)}, got {axis!r}")
        stid = st.get("id")
        if isinstance(stid, str) and stid:
            if stid in seen:
                fail(f"{where}: duplicate sticker id '{stid}'")
            seen.add(stid)


def check_questions(subject):
    """Returns the question count, or None if the file could not be checked."""
    sid = subject.get("id", "<no id>")
    data_rel = subject.get("data")
    if not isinstance(data_rel, str):
        fail(f"{sid}: manifest 'data' path missing")
        return None

    data_path = ROOT / data_rel
    if not data_path.is_file():
        fail(f"{sid}: data file not found: {data_rel}")
        return None

    try:
        with open(data_path, encoding="utf-8") as f:
            questions = json.load(f)
    except (json.JSONDecodeError, UnicodeDecodeError) as e:
        fail(f"{sid}: cannot parse {data_rel}: {e}")
        return None

    if not isinstance(questions, list):
        fail(f"{sid}: {data_rel} must be a JSON array")
        return None

    baseline = BASELINES.get(sid)
    if baseline is None:
        fail(f"{sid}: no baseline in tools/check.py BASELINES — "
             f"add the approved counts for this subject")
    else:
        if len(questions) != baseline["questions"]:
            fail(f"{sid}: expected {baseline['questions']} questions, "
                 f"found {len(questions)}")

    seen_ids = set()
    categories = set()
    for i, q in enumerate(questions):
        where = f"{sid}[{i}]"
        if not isinstance(q, dict):
            fail(f"{where}: not an object")
            continue
        for field in REQUIRED_FIELDS:
            if field not in q:
                fail(f"{where}: missing '{field}'")
        qid = q.get("id")
        if isinstance(qid, str) and qid:
            if qid in seen_ids:
                fail(f"{where}: duplicate id '{qid}'")
            seen_ids.add(qid)
        cat = q.get("category")
        if isinstance(cat, str) and cat:
            categories.add(cat)
        for field in ("id", "category", "topic", "question", "explanation", "source"):
            val = q.get(field)
            if field in q and not (isinstance(val, str) and val.strip()):
                fail(f"{where}: '{field}' must be a non-empty string")
        choices = q.get("choices")
        if "choices" in q:
            if not isinstance(choices, list) or len(choices) != 4:
                fail(f"{where}: 'choices' must be a list of exactly 4 items")
            elif not all(isinstance(c, str) and c.strip() for c in choices):
                fail(f"{where}: every choice must be a non-empty string")
        ai = q.get("answerIndex")
        if "answerIndex" in q:
            if not isinstance(ai, int) or isinstance(ai, bool) or not (0 <= ai < 4):
                fail(f"{where}: 'answerIndex' must be an int in 0..3")

    if baseline is not None and len(categories) != baseline["categories"]:
        fail(f"{sid}: expected {baseline['categories']} categories, "
             f"found {len(categories)}: {sorted(categories)}")

    print(f"  {sid}: {len(questions)} questions, {len(categories)} categories")
    return len(questions)


def main():
    print(f"SO Prep data check — {ROOT}")
    manifest = check_manifest()
    if manifest is None:
        for e in errors:
            print(f"FAIL: {e}")
        print(f"\n{len(errors)} error(s).")
        return 1

    counts = []
    for subj in manifest.get("subjects", []):
        check_stickers(subj)
        n = check_questions(subj)
        if n is not None:
            counts.append(n)

    if errors:
        for e in errors:
            print(f"FAIL: {e}")
        print(f"\n{len(errors)} error(s).")
        return 1

    print(f"\nOK: {len(manifest['subjects'])} subjects, "
          f"{sum(counts)} questions total.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
