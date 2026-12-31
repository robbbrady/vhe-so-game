#!/usr/bin/env python3
"""Data validation for SO Prep (VHE-SO-Game).

Checks data/manifest.json against the per-subject question files:
  - manifest parses and carries the required fields for every subject
  - each subject's data file exists and parses
  - question counts and category counts match the approved baselines
  - every question carries the required schema fields
  - choices is a list of exactly 4 non-empty strings; answerIndex in range
  - ids are unique within each subject

Also validates the weekly-challenge override mechanism (chunk-05 contract):
  - data/weekly/index.json parses; "available" is a list of simple file names
  - each listed file exists, parses, and carries the question schema
    (unique ids, 4 choices, answerIndex in range)

Also validates the study files (chunk-07 contract):
  - data/study/<sid>.json exists for every subject
  - its category keys match the question categories exactly (both directions)
  - 3-6 facts per category; each fact has non-empty text and source,
    and an https:// url

Also validates the optional 'studyPages' map (study-page rebuild, PLAN.md §0
objective 3): category -> standalone interactive page under study-pages/.
Keys must be real categories; values must be simple relative .html paths
that exist on disk. Unmapped categories keep the chunk-07 template page.

Exit code 0 = all checks pass; 1 = any failure (each failure is printed).
Extend BASELINES when a new subject lands (see PLAN.md chunks 08-13).
"""

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST_PATH = ROOT / "data" / "manifest.json"
WEEKLY_DIR = ROOT / "data" / "weekly"
WEEKLY_INDEX = WEEKLY_DIR / "index.json"
STUDY_DIR = ROOT / "data" / "study"

# Approved baselines from the chunk-01 contract (docs/chunks/01.md).
# questions, categories. New subjects add a row here at their chunk kickoff.
BASELINES = {
    "backyard-biologist": {"questions": 237, "categories": 7},
    # 2026-12-28: Space Missions category (40 q) removed per the PDF gate in
    # PLAN.md §0 — no basis in the GAESO SSN Directions 2027 PDF.
    # Archived in data/archive/space-missions-removed-2026-12-28.json.
    "starry-starry-night": {"questions": 174, "categories": 7},
    "weather-or-not": {"questions": 200, "categories": 7},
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
    """Returns (question count, category set), or None if unchecked."""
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
    return len(questions), categories


def check_study(subject, question_categories):
    """Validate data/study/<sid>.json (chunk-07 contract).

    question_categories: the set of categories from the subject's question
    file (may be None if that file could not be checked).
    """
    sid = subject.get("id", "<no id>")
    path = STUDY_DIR / f"{sid}.json"
    if not path.is_file():
        fail(f"{sid}: study file not found: data/study/{sid}.json")
        return

    try:
        with open(path, encoding="utf-8") as f:
            study = json.load(f)
    except (json.JSONDecodeError, UnicodeDecodeError) as e:
        fail(f"{sid}: cannot parse data/study/{sid}.json: {e}")
        return

    cats = study.get("categories") if isinstance(study, dict) else None
    if not isinstance(cats, dict):
        fail(f"{sid}: study file must be an object with a 'categories' object")
        return

    if question_categories is not None:
        missing = sorted(question_categories - set(cats))
        extra = sorted(set(cats) - question_categories)
        if missing:
            fail(f"{sid}: study file missing categories: {missing}")
        if extra:
            fail(f"{sid}: study file has unknown categories: {extra}")

    n_facts = 0
    for cat, facts in cats.items():
        where = f"{sid} study/{cat!r}"
        if not isinstance(facts, list):
            fail(f"{where}: facts must be a list")
            continue
        if not (3 <= len(facts) <= 6):
            fail(f"{where}: expected 3-6 facts, found {len(facts)}")
        for i, fact in enumerate(facts):
            fw = f"{where}[{i}]"
            if not isinstance(fact, dict):
                fail(f"{fw}: not an object")
                continue
            for field in ("text", "source"):
                val = fact.get(field)
                if not (isinstance(val, str) and val.strip()):
                    fail(f"{fw}: '{field}' must be a non-empty string")
            url = fact.get("url")
            if not (isinstance(url, str) and url.startswith("https://")):
                fail(f"{fw}: 'url' must be a non-empty https:// URL")
            n_facts += 1
    print(f"  {sid} study: {len(cats)} categories, {n_facts} facts")


def check_study_pages(subject, question_categories):
    """Validate the optional 'studyPages' map (study-page rebuild).

    question_categories: the set of categories from the subject's question
    file (may be None if that file could not be checked). Returns the number
    of mapped pages.
    """
    sid = subject.get("id", "<no id>")
    pages = subject.get("studyPages")
    if pages is None:
        return 0
    if not isinstance(pages, dict):
        fail(f"{sid}: 'studyPages' must be an object")
        return 0
    n = 0
    for cat, rel in pages.items():
        where = f"{sid}.studyPages[{cat!r}]"
        if question_categories is not None and cat not in question_categories:
            fail(f"{where}: not a category of this subject")
            continue
        if not (isinstance(rel, str) and rel.endswith(".html")):
            fail(f"{where}: value must be a .html path")
            continue
        if ".." in rel or rel.startswith("/") or "\\" in rel or ":" in rel:
            fail(f"{where}: '{rel}' must be a simple relative path")
            continue
        if not (ROOT / rel).is_file():
            fail(f"{where}: page not found: {rel}")
            continue
        n += 1
    return n


def check_weekly():
    """Validate data/weekly/index.json and any curated files it lists (chunk 05).

    A name listed in the index but missing on disk is a failure: the app would
    probe for it and log a 404, breaking the zero-console-errors invariant.
    """
    if not WEEKLY_INDEX.is_file():
        fail("weekly: index not found: data/weekly/index.json")
        return 0
    try:
        with open(WEEKLY_INDEX, encoding="utf-8") as f:
            idx = json.load(f)
    except (OSError, json.JSONDecodeError) as e:
        fail(f"weekly: cannot read/parse data/weekly/index.json: {e}")
        return 0
    if not isinstance(idx, dict):
        fail("weekly: index must be a JSON object")
        return 0
    available = idx.get("available")
    if not isinstance(available, list) or not all(
            isinstance(n, str) and n.strip() for n in available):
        fail("weekly: 'available' must be a list of file names")
        return 0

    for name in available:
        if not name.endswith(".json") or "/" in name or "\\" in name or name.startswith("."):
            fail(f"weekly: '{name}' must be a simple .json file name")
            continue
        path = WEEKLY_DIR / name
        if not path.is_file():
            fail(f"weekly: '{name}' is listed in the index but not found")
            continue
        try:
            with open(path, encoding="utf-8") as f:
                qs = json.load(f)
        except (json.JSONDecodeError, UnicodeDecodeError) as e:
            fail(f"weekly/{name}: cannot parse: {e}")
            continue
        if not isinstance(qs, list) or not qs:
            fail(f"weekly/{name}: must be a non-empty JSON array")
            continue
        seen = set()
        for i, q in enumerate(qs):
            where = f"weekly/{name}[{i}]"
            if not isinstance(q, dict):
                fail(f"{where}: not an object")
                continue
            qid = q.get("id")
            if not (isinstance(qid, str) and qid.strip()):
                fail(f"{where}: missing 'id'")
            elif qid in seen:
                fail(f"{where}: duplicate id '{qid}'")
            else:
                seen.add(qid)
            choices = q.get("choices")
            if not isinstance(choices, list) or len(choices) != 4 or \
                    not all(isinstance(c, str) and c.strip() for c in choices):
                fail(f"{where}: 'choices' must be 4 non-empty strings")
            ai = q.get("answerIndex")
            if not isinstance(ai, int) or isinstance(ai, bool) or not (0 <= ai < 4):
                fail(f"{where}: 'answerIndex' must be an int in 0..3")
    return len(available)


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
        result = check_questions(subj)
        if result is not None:
            counts.append(result[0])
            check_study(subj, result[1])
            n_pages = check_study_pages(subj, result[1])
            if n_pages:
                print(f"  {subj.get('id')}: {n_pages} embedded study page(s)")

    n_weekly = check_weekly()

    if errors:
        for e in errors:
            print(f"FAIL: {e}")
        print(f"\n{len(errors)} error(s).")
        return 1

    print(f"  weekly index: {n_weekly} curated file(s) listed")
    print(f"\nOK: {len(manifest['subjects'])} subjects, "
          f"{sum(counts)} questions total.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
