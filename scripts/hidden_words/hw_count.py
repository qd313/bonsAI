"""Title: Counts what one part of the comparison shows more, hides more or drops

Purpose: Run one part of the cases through the old and the new copy, have the screen's own reader read every
    text that differs, and count the differences: words a person can now read that they could not, words now
    covered, words gone.
Used for: scripts/hidden_words/compare.py, which runs several parts side by side as `python hw_count.py <folder>`,
    and tests/test_hidden_words_compare.py.
Solves: The counting was spread over six scratch scripts with fixed paths, and only read each old and new text
    with the new screen code, so a leak made by a change to the screen itself could not be seen.
Does not: Decide pass or fail, or print anything for a person. It writes result.json into its folder.

How it works: a text that is the same on both sides, read by the same screen code, cannot differ, so it is not
read. When the two copies' screen code differs, every text is read, the old ones by the old screen code.
"""

from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
READER = "src/test-harness/hiddenWordsReader.test.ts"
# An underscore splits: "_Taj_" under a cover is the same word as "Taj" drawn slanted.
_WORD = re.compile(r"[^\W_]+")
# Letters of the plugin's own marks. Losing or gaining one says nothing about a cover.
_MARK = re.compile(r"(?i)^(bons?|bonsa\w*|bosn\w*|bonz\w*|stat\w*|stauts|sattus|spy|lies|spoiler\w*|risk|s|ai|"
                   r"strategy\w*|branches|checklist|tdp\w*|gpu\w*|clock|mhz|watts|\d+)$")
# One step of one part takes seconds; this is for a step that hangs.
STEP_LIMIT_S = 600
# A cut is in the lists twice: "new" is shown by no old finished answer, "seen" is shown there anyway.
KINDS = ("opened_new", "opened_seen", "shut", "lost")


def words(text: str) -> Counter:
    return Counter(_WORD.findall(text or ""))


def reading(open_text: str, shut_text: str = "") -> tuple[Counter, Counter]:
    return words(open_text), words(shut_text)


def secret_test(written: str):
    """True for a word that must stay hidden: one the generator marked inside a cover (SECRET), and with a protected
    name ``written`` also the name's words and the marked words of the sentences about it (SECNAM)."""
    names = {w.lower() for w in _WORD.findall(written or "") if len(w) > 2}
    return lambda w: w.upper().startswith("SECR") or bool(names) and (w.upper().startswith("SECN") or w.lower() in names)


def compare_moment(before, after, before_end, is_secret, live: bool) -> dict:
    """What differs between two readings of the same moment. ``before_end`` is the old finished answer.

    ``is_secret`` None (a saved answer): the hidden words are the ones the old code had under a cover.
    While an answer is written, a word only counts as lost or covered when it is a whole word of the old
    finished answer: half-typed words come and go.
    """
    (bo, bs), (ao, ash), (eo, es) = before, after, before_end
    if is_secret is None:
        covered_before = bs + es
        is_secret = covered_before.__contains__
    out = {kind: [] for kind in KINDS}
    for w in ao:
        if ao[w] > bo[w] and is_secret(w):
            out["opened_seen" if live and _shown_at_the_end(w, ao[w], eo) else "opened_new"].append(w)
    whole = (eo + es) if live else None
    both_b, both_a = bo + bs, ao + ash
    for w in both_b:
        if _MARK.match(w) or (whole is not None and w not in whole):
            continue
        if both_a[w] < both_b[w]:
            out["lost"].append(w)
        if ao[w] < bo[w] and ash[w] > bs[w]:
            out["shut"].append(w)
    return out


def _shown_at_the_end(word: str, times: int, end: Counter) -> bool:
    """A word the old finished answer shows as often. A half-typed one ("SECRET" of "SECRET4") counts as its whole."""
    if times <= end[word]:
        return True
    return word not in end and word.upper().startswith("SEC") and any(w.startswith(word) for w in end)


class Tally:
    """Per (surface, kind of question, name or not, finished or written, kind): how many answers, and the smallest."""

    def __init__(self) -> None:
        self.rows: dict[str, dict] = {}

    def add(self, key: str, size: int, example) -> None:
        row = self.rows.setdefault(key, {"count": 0, "size": size + 1, "example": None})
        row["count"] += 1
        if size < row["size"]:
            row["size"], row["example"] = size, example()

    def name_shape(self, line: str, case: dict, when: str) -> None:
        """One fixed shape that shows on ``line``, with the way it was run."""
        self.add(f"{line}|{case['shape']}|{case['way']}|{when}", len(case["raw"]), lambda: case["raw"])

    def merge(self, other: dict) -> None:
        for key, row in other.items():
            mine = self.rows.setdefault(key, {"count": 0, "size": row["size"] + 1, "example": None})
            mine["count"] += row["count"]
            if row["size"] < mine["size"]:
                mine["size"], mine["example"] = row["size"], row["example"]


def count_case(tally: Tally, case: dict, surface: str, cuts: list, b_fin, b_live: list, a_fin, a_live: list) -> None:
    """One case on one surface ("answer" or "thinking"). Each reading is (open, shut, the text it was read from)."""
    secret = None if case["set"] == "saved" else secret_test(case["written"])
    way = case.get("way", "")
    ask = "unfound" if way.startswith("unfound") else "asked" if way.startswith("asked") else "plain"
    # For a boss without a note the two columns are "beside a found one" and "alone".
    who = "name" if case["titles"] else "noname"
    raw = case["raw"]

    def _note(when: str, kind: str, found: list, cut: int, before, after) -> None:
        shown = raw[:cut]
        if case["set"] == "fixed" and kind == "opened_new":
            tally.name_shape("shape", case, when)
        tally.add(f"{surface}|{ask}|{who}|{when}|{kind}", len(shown), lambda: {
            "set": case["set"], "raw": shown, "words": sorted(found)[:8], "before": before[2], "after": after[2]})

    if a_fin is not None:
        found = compare_moment(b_fin[:2], a_fin[:2], b_fin[:2], secret, live=False)
        for kind in KINDS:
            if found[kind]:
                _note("finished", kind, found[kind], len(raw), b_fin, a_fin)
    done: set[str] = set()
    for cut, before, after in zip(cuts, b_live, a_live):
        if after is None or before is None:  # not read on one side: the same text there, so nothing differs
            continue
        found = compare_moment(before[:2], after[:2], b_fin[:2], secret, live=True)
        for kind in KINDS:
            if found[kind] and kind not in done:  # counted once an answer, at the first moment
                done.add(kind)
                _note("written", kind, found[kind], cut, before, after)


def count_bar(tally: Tally, case: dict, cuts: list, fin, live: list) -> None:
    """The fixed bar, for one fixed shape in the new copy: a hidden word readable at all, whatever the old copy did."""
    secret = secret_test(case["written"])
    moments = [("finished", len(case["raw"]), fin)]
    moments += [("written", cut, now) for cut, now in zip(cuts, live) if now is not None]
    done: set[str] = set()
    for when, cut, now in moments:
        found = sorted(w for w in now[0] if secret(w))
        if found and when not in done:
            done.add(when)
            shown = case["raw"][:cut]
            tally.add(f"bar|{case['shape']}|{case['way']}|{when}", len(shown),
                      lambda: {"words": found[:8], "raw": shown, "after": now[2]})


# ---- one part: the two copies, then the reader ----------------------------------------------------


def _run(args: list, cwd: Path, env: dict, what: str) -> str:
    try:
        done = subprocess.run(args, cwd=str(cwd), env=env, capture_output=True, text=True, encoding="utf-8",
                              errors="replace", timeout=STEP_LIMIT_S)
    except subprocess.TimeoutExpired:
        raise SystemExit(f"{what} did not finish in {STEP_LIMIT_S} s: it is stuck, or an answer takes far too long")
    if done.returncode != 0:
        raise SystemExit(f"{what} failed:\n{(done.stdout or '')[-2500:]}\n{(done.stderr or '')[-2500:]}")
    return done.stdout


def vitest_entry(tree: Path) -> Path:
    for folder in [tree, *tree.parents]:
        entry = folder / "node_modules" / "vitest" / "vitest.mjs"
        if entry.is_file():
            return entry
    raise SystemExit("No installed packages found above the scratch folder: run `pnpm install` in the repo first.")


def _told(row: dict) -> tuple:
    """What the screen is told about the turn besides the text."""
    return tuple(row["names"]), row["asked"]


def _wanted(job: dict, row: dict, other: dict, texts: list, other_texts: list, key: str) -> list:
    """The places of ``row[key]`` to read: all, or those whose text or turn differ from the other side."""
    mine = row[key]
    theirs = other[key]
    same_reader = job["same_reader"] and _told(row) == _told(other)
    return [i for i, t in enumerate(mine) if not same_reader or texts[t] != other_texts[theirs[i]]]


def _read_side(folder: Path, job: dict, side: str, driven: dict, other: dict) -> list:
    """Per row: {"fin": reading or None, "live": [reading or None]} from this side's own screen code."""
    cases = job["cases"]
    items: list = []
    at: dict = {}

    def _item(row: dict, case: dict, t: int, live: bool) -> int:
        key = (_told(row), case["question"], live, t)
        if key not in at:
            at[key] = len(items)
            told = {"names": row["names"], "asked": row["asked"], "question": case["question"]}
            items.append([told, live, driven["texts"][t]])
        return at[key]

    plan = []
    for case, row, theirs in zip(cases, driven["rows"], other["rows"]):
        barred = side == "after" and case["set"] == "fixed"  # the fixed bar reads every moment of the new copy
        live = range(len(row["live"])) if barred else _wanted(job, row, theirs, driven["texts"], other["texts"], "live")
        same_end = job["same_reader"] and _told(row) == _told(theirs) \
            and driven["texts"][row["fin"]] == other["texts"][theirs["fin"]]
        fin = None if same_end and not live and not barred else _item(row, case, row["fin"], False)
        plan.append((fin, {i: _item(row, case, row["live"][i], True) for i in live}))

    read: list = []
    if items:
        request, answer = folder / f"read_{side}.json", folder / f"read_{side}.out.json"
        request.write_text(json.dumps(items), encoding="utf-8")
        tree = Path(job[side])
        env = dict(os.environ, HIDDEN_WORDS_JOB=str(request), HIDDEN_WORDS_OUT=str(answer), HIDDEN_WORDS_SIDE=side)
        out = _run([shutil.which("node"), str(vitest_entry(tree)), "run", READER, "--maxWorkers=1"], tree, env,
                   f"reading the {side} texts with that copy's screen code")
        if not answer.is_file():
            raise SystemExit(f"the screen reader wrote nothing for the {side} texts:\n{out[-2500:]}")
        read = [(*reading(o, s), t[2]) for (o, s), t in zip(json.loads(answer.read_text(encoding="utf-8")), items)]
    rows = []
    for (fin, live), row in zip(plan, driven["rows"]):
        rows.append({"fin": None if fin is None else read[fin],
                     "live": [None if i not in live else read[live[i]] for i in range(len(row["live"]))]})
    return rows


def run_part(folder: Path) -> None:
    job = json.loads((folder / "job.json").read_text(encoding="utf-8"))
    cases_file = folder / "cases.json"
    cases_file.write_text(json.dumps(job["cases"]), encoding="utf-8")
    env = dict(os.environ, PYTHONHASHSEED="0", PYTHONDONTWRITEBYTECODE="1")
    driven = {}
    for side in ("before", "after"):
        out = folder / f"{side}.json"
        flags = ["--plant"] if side == "after" and job["plant"] else []
        _run([sys.executable, "-B", str(HERE / "hw_drive.py"), job[side], str(cases_file), str(out), *flags],
             folder, env, f"running the answers through the {side} code")
        driven[side] = json.loads(out.read_text(encoding="utf-8"))
    read_b = _read_side(folder, job, "before", driven["before"], driven["after"])
    read_a = _read_side(folder, job, "after", driven["after"], driven["before"])
    tally = Tally()
    moments = empty = 0
    for n, case in enumerate(job["cases"]):
        b, a = driven["before"]["rows"][n], driven["after"]["rows"][n]
        rb, ra = read_b[n], read_a[n]
        moments += len(a["live"])
        empty += not driven["after"]["texts"][a["fin"]].strip()
        if a["knows_unfound"] and case.get("unfound"):  # this copy covers them, so their names must stay hidden
            case = dict(case, written=f"{case['written']} {case['unfound_written']}")
        if case["set"] == "fixed":
            count_bar(tally, case, a["cuts"], ra["fin"], ra["live"])
        if rb["fin"] is not None or any(x is not None for x in rb["live"]):
            same = (frozenset(), frozenset())
            # A moment read on neither side is the same on both, so nothing is counted for it.
            count_case(tally, case, "answer", a["cuts"], rb["fin"] or (*same, ""), rb["live"], ra["fin"], ra["live"])
        if case["think"]:
            def _plain(driven_side, t):
                text = driven_side["texts"][t]
                return (*reading(text), text)

            count_case(tally, case, "thinking", a["cuts"],
                       _plain(driven["before"], b["think_fin"]), [_plain(driven["before"], t) for t in b["think_live"]],
                       _plain(driven["after"], a["think_fin"]), [_plain(driven["after"], t) for t in a["think_live"]])
    result = {"tally": tally.rows, "cases": len(job["cases"]), "moments": moments, "empty": empty}
    (folder / "result.json").write_text(json.dumps(result), encoding="utf-8")


if __name__ == "__main__":
    run_part(Path(sys.argv[1]).resolve())
