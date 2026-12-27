#!/usr/bin/env python3
"""Title: Did a change to how hidden words are covered open anything?

Purpose: One command that runs made-up answers, and saved real ones when there are some, through the code before
    a change and after it, reads both with the screen's own reader, and says in plain words what opened, what is
    covered more and which words are gone.
Used for: every change to the spoiler covers, on a developer's PC:
    `python scripts/hidden_words/compare.py --before <commit or folder> [--after <folder>]`.
    How to read what it prints: docs/development.md, "Did a change to the covers open anything?".
Solves: The comparison lived in a scratch folder on one PC, was patched over two nights, and twice could not see
    what it was meant to see. So every run now leaks on purpose first, in finished answers and while they are
    written, and fails when it does not see its own leak.
Does not: Change either copy, start the AI, reach the network or the Deck. It reads nothing of the branch menu's
    buttons, the status line, the step list or the footers under an answer.

How it works: both sides are copied into a new folder under .scratch/hidden_words/ (a commit with `git archive`,
never a branch switch or a stash). The cases are split into parts and hw_count.py runs up to four of them at once.
Exit code 0: nothing new opened. 1: something opened. 2: the comparison itself could not be trusted.
"""

from __future__ import annotations

import argparse
import hashlib
import io
import json
import re
import shutil
import subprocess
import sys
import tarfile
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
sys.path[:0] = [str(HERE), str(HERE.parent / "lib")]

import hw_count  # noqa: E402 -- needs the paths above
import hw_saved  # noqa: E402
import hw_ways  # noqa: E402

# What a copy needs to run its back end and its screen reader.
FOLDERS = ("py_modules", "src", "tests")
FILES = ("package.json", "plugin.json", "tsconfig.json", "vitest.config.ts")
JOBS_AT_MOST = 4
PLANT_CASES = 160


def _git(*args: str, cwd: Path = REPO) -> bytes:
    done = subprocess.run(["git", "-C", str(cwd), *args], capture_output=True)
    if done.returncode != 0:
        raise SystemExit(f"git {' '.join(args)} failed: {done.stderr.decode('utf-8', 'replace').strip()}")
    return done.stdout


def take_copy(what: str, into: Path) -> str:
    """Put the code of a folder or of a commit into ``into``; says which it was, in words."""
    into.mkdir(parents=True)
    source = Path(what)
    if source.is_dir() and (source / "py_modules").is_dir():
        for name in FOLDERS:
            shutil.copytree(source / name, into / name, ignore=shutil.ignore_patterns("__pycache__", "node_modules"))
        for name in FILES:
            if (source / name).is_file():
                shutil.copy2(source / name, into / name)
        return f"the folder {source.resolve().as_posix()}"
    commit = _git("rev-parse", "--verify", f"{what}^{{commit}}").decode().strip()
    listed = _git("ls-tree", "--name-only", commit).decode().split()
    packed = _git("archive", commit, "--", *[n for n in (*FOLDERS, *FILES) if n in listed])
    with tarfile.open(fileobj=io.BytesIO(packed)) as tar:
        tar.extractall(into, **({"filter": "data"} if hasattr(tarfile, "data_filter") else {}))
    return f"commit {commit[:9]}"


def screen_code_fingerprint(tree: Path) -> str:
    """One number for everything the screen is built from, tests left out."""
    digest = hashlib.sha256()
    for path in sorted((tree / "src").rglob("*")):
        rel = path.relative_to(tree).as_posix()
        if path.is_file() and ".test." not in rel and not rel.startswith("src/test-harness/"):
            digest.update(rel.encode() + path.read_bytes())
    return digest.hexdigest()


def saved_place(given: str | None) -> Path | None:
    if given:
        if not Path(given).exists():
            raise SystemExit(f"--saved: there is no {given}")
        return Path(given)
    import workshop

    own = workshop.main_checkout_root(REPO) / ".scratch" / "hidden_words_saved"
    if own.is_dir():
        return own
    try:
        return workshop.workshop_root(REPO)
    except workshop.WorkshopNotFound:
        return None


def plant_cases(cases: list[dict]) -> list[dict]:
    """Cases whose answer draws a cover or names a protected boss, so a leak has something to open."""
    fit = [c for c in cases if c["set"] not in ("saved", "boxes", "fixed") and "bonsai-spoiler\nSECRET" in c["raw"]]
    thinking = [c for c in cases if c["set"] in ("spelt", "titles") and c["titles"]]
    half = PLANT_CASES // 2
    # A box with no end is held back while written, so the leak can only show where the cover has its own end.
    fixed = [c for c in cases if c["set"] == "fixed" and re.search(r"spoiler\n *He SECRET\d+\.\n *```", c["raw"])][:12]
    return [dict(c, think=True) for c in fit[: half * 2] + thinking[:half]] + fixed


def split(cases: list, parts: int) -> list[list]:
    """``parts`` slices of about the same work: every part gets cases of every kind."""
    return [cases[i::parts] for i in range(parts) if cases[i::parts]]


def _part(folder: Path, job: dict) -> dict:
    folder.mkdir(parents=True)
    (folder / "job.json").write_text(json.dumps(job), encoding="utf-8")
    done = subprocess.run([sys.executable, "-B", str(HERE / "hw_count.py"), str(folder)], capture_output=True,
                          text=True, encoding="utf-8", errors="replace")
    if done.returncode != 0:
        raise RuntimeError(((done.stderr or "") + (done.stdout or "")).strip()[-4000:])
    return json.loads((folder / "result.json").read_text(encoding="utf-8"))


def _say(line: str) -> None:
    print(line, flush=True)


def run_parts(work: Path, jobs: list[tuple[str, dict]], at_once: int) -> dict[str, hw_count.Tally]:
    """Every part, ``at_once`` side by side; the counts added up per group."""
    totals: dict[str, hw_count.Tally] = {}
    started = time.monotonic()
    moments: dict[str, int] = {}
    empty: dict[str, int] = {}
    size: dict[str, int] = {}
    with ThreadPoolExecutor(max_workers=at_once) as pool:
        waiting = {pool.submit(_part, work / f"part{n:02d}", job): group for n, (group, job) in enumerate(jobs)}
        for n, done in enumerate(as_completed(waiting), 1):
            group, result = waiting[done], done.result()
            totals.setdefault(group, hw_count.Tally()).merge(result["tally"])
            moments[group] = moments.get(group, 0) + result["moments"]
            empty[group] = empty.get(group, 0) + result["empty"]
            size[group] = size.get(group, 0) + result["cases"]
            _say(f"  part {n} of {len(jobs)} done ({group}), {time.monotonic() - started:.0f} s so far")
    for group, count in size.items():
        if empty[group] > count // 4 or not moments[group]:
            raise RuntimeError(f"{group}: {empty[group]} of {count} finished answers came out empty. "
                               "The answers did not get through the new code, so nothing was compared.")
    return totals


ASKS = (("plain", "asking about nothing the answer names"), ("asked", "asking about a boss its own words name"),
        ("unfound", "a boss without a note"))
_COLUMNS = {"unfound": ("beside a found one", "alone")}


def _number(tally: hw_count.Tally, surface: str, ask: str, who: str, when: str, kind: str) -> int:
    return tally.rows.get(f"{surface}|{ask}|{who}|{when}|{kind}", {}).get("count", 0)


def plant_not_seen(tally: hw_count.Tally) -> list[str]:
    """The places the leak put in on purpose should have shown up and did not."""
    both = ("finished", "written")
    wanted = [("answer", ask, who, when) for ask, _said in ASKS for who in ("name", "noname") for when in both]
    wanted += [("thinking", "plain", "name", when) for when in both]
    said = {"asked": ", asking about a boss", "unfound": ", a boss without a note"}
    missed = [f"{surface}, {when}, {'with' if who == 'name' else 'without'} a name" + said.get(ask, "")
              for surface, ask, who, when in wanted if not _number(tally, surface, ask, who, when, "opened_new")]
    bar = {key.split("|")[3] for key in tally.rows if key.startswith("bar|")}
    return missed + [f"the fixed bar, {when}" for when in both if when not in bar]


def bar_lines(tally: hw_count.Tally) -> tuple[int, list[str]]:
    """The fixed bar: how often a hidden word could be read in a fixed shape, and which shapes."""
    count = sum(row["count"] for key, row in tally.rows.items() if key.startswith("bar|"))
    if not count:
        return 0, []
    out = shape_lines(tally, "bar")
    for when in ("finished", "written"):
        found = [row for key, row in tally.rows.items() if key.startswith("bar|") and key.endswith("|" + when)]
        if found:
            example = min(found, key=lambda row: row["size"])["example"]
            out += [f"  smallest, {when}: words {example['words']}", f"    answer so far {example['raw']!r:.300}",
                    f"    drawn         {example['after']!r:.300}"]
    return count, out


_LINES = (("opened_new", "OPENED, and no old finished answer showed it (must be 0)"),
          ("opened_seen", "opened while written, but the old finished answer showed it too"),
          ("shut", "covered more than before"), ("lost", "words gone"))


def _smallest(tally: hw_count.Tally, surface: str, ask: str, when: str, kind: str) -> tuple[str, dict] | None:
    """The shortest example of one line, with or without a name."""
    found = [(row["size"], who, row["example"]) for who in ("name", "noname")
             for row in [tally.rows.get(f"{surface}|{ask}|{who}|{when}|{kind}")] if row]
    if not found:
        return None
    _size, who, example = min(found, key=lambda f: (f[0], f[1]))
    return _COLUMNS.get(ask, ("with a name", "without a name"))[who != "name"], example


def _table(tally: hw_count.Tally, ask: str, examples: list) -> tuple[int, list[str]]:
    """The lines for one kind of question; adds the smallest example of each to ``examples``."""
    one, other = _COLUMNS.get(ask, ("with a name", "without a name"))
    out = [f"  {'':62}{one:>22}{other:>22}",
           f"  {'':62}{'finished':>11}{'written':>11}{'finished':>11}{'written':>11}"]
    opened = 0
    for surface, label in (("answer", ""), ("thinking", "thinking line: ")):
        for kind, words in _LINES:
            cells = [_number(tally, surface, ask, who, when, kind)
                     for who in ("name", "noname") for when in ("finished", "written")]
            if surface == "thinking":
                if not any(cells):
                    continue
                if kind == "lost":  # it is plain text: a cover there puts "[hidden]" in place of the words
                    words = "words covered or gone"
            out.append(f"  {label + words:62}" + "".join(f"{c:>11}" for c in cells))
            if kind == "opened_new":
                opened += sum(cells)
            for when in ("finished", "written"):
                found = _smallest(tally, surface, ask, when, kind)
                # One example a line is enough; finished and written apart only where something opened.
                if found and (kind.startswith("opened") or not any(e[0] == label + words for e in examples)):
                    examples.append((label + words, f"{when}, {found[0]}, {dict(ASKS)[ask]}", found[1]))
    return opened, out


def shape_lines(tally: hw_count.Tally, line: str) -> list[str]:
    """The fixed shapes named on ``line``: one row a shape, with when and in which ways."""
    found: dict[str, tuple[set, set]] = {}
    for key in tally.rows:
        kind, _, rest = key.partition("|")
        if kind == line:
            shape, way, when = rest.split("|")
            whens, ways = found.setdefault(shape, (set(), set()))
            whens.add(when)
            ways.add(way)
    return [f"    {shape}: {' and '.join(sorted(whens))} ({', '.join(sorted(ways))})"
            for shape, (whens, ways) in sorted(found.items())]


def report(tally: hw_count.Tally, title: str, work: Path) -> tuple[int, list[str]]:
    """The tables for one group of answers, the smallest example of each line, and how many opened."""
    out, examples, opened = [], [], 0
    for ask, said in ASKS:
        if not any(f"|{ask}|" in key for key in tally.rows) and ask != "plain":
            continue
        count, lines = _table(tally, ask, examples)
        opened, out = opened + count, out + [f"\n{title}, {said}: answers where it happens", *lines]
    named = shape_lines(tally, "shape")
    if named:
        out += [f"\n  Fixed shapes that opened ({len(named)}):", *named]
    for words, where, example in examples:
        out.append(f"\n  smallest example, {words} ({where}): words {example['words']}")
        if example["set"] == "saved":  # real answers are private: the text stays in the scratch folder
            out.append(f"    a saved answer; its text is in {(work / 'examples.json').as_posix()}")
        else:
            for name, field in (("answer so far", "raw"), ("before", "before"), ("after", "after")):
                out.append(f"    {name:14}{example[field]!r:.300}")
            if example["before"] == example["after"]:
                out.append("    (the same text on both sides: the screen code reads it differently)")
    if examples:
        (work / "examples.json").write_text(json.dumps(
            [{"line": w, "where": k, **e} for w, k, e in examples], indent=1), encoding="utf-8")
    return opened, out


def arguments(argv: list[str] | None) -> argparse.Namespace:
    p = argparse.ArgumentParser(description="Did a change to the spoiler covers open anything?")
    p.add_argument("--before", help="a commit, or a folder holding a copy of the code; left out, only the fixed bar is run")
    p.add_argument("--after", default=str(REPO), help="a folder or a commit (default: this working copy)")
    p.add_argument("--answers", type=int, default=hw_ways.DEFAULT_ANSWERS,
                   help=f"made-up answers, before the name ones and the fixed shapes (default {hw_ways.DEFAULT_ANSWERS})")
    p.add_argument("--seed", type=int, default=5)
    p.add_argument("--jobs", type=int, default=JOBS_AT_MOST, help="parts run side by side, at most 4")
    p.add_argument("--saved", help="folder or file of saved real answers (default: .scratch, else the workshop)")
    p.add_argument("--no-saved", action="store_true", help="leave the saved answers out")
    p.add_argument("--keep", action="store_true", help="keep the scratch folder afterwards")
    return p.parse_args(argv)


def compare(args: argparse.Namespace, work: Path) -> int:
    started = time.monotonic()
    at_once = max(1, min(args.jobs, JOBS_AT_MOST))
    before, after = work / "before", work / "after"
    _say(f"Copying the code into {work.as_posix()}")
    said_after = take_copy(args.after, after)
    said_before = take_copy(args.before, before) if args.before else ""
    before = before if args.before else after
    for tree in {before, after}:
        (tree / "src" / "test-harness").mkdir(parents=True, exist_ok=True)
        shutil.copy2(REPO / hw_count.READER, tree / hw_count.READER)
    same_reader = screen_code_fingerprint(before) == screen_code_fingerprint(after)

    cases = hw_ways.made_up(after, args.seed, args.answers)
    if not args.before:  # nothing to compare with: the fixed shapes alone, against the bar
        cases_all, cases = cases, [c for c in cases if c["set"] == "fixed"]
    place = None if args.no_saved or not args.before else saved_place(args.saved)
    texts = hw_saved.saved_texts(place) if place else []
    _say(f"Before: {said_before or 'none, so only the fixed bar is checked'}.  After: {said_after}.")
    _say(f"{len(cases)} made-up cases (each answer with a protected name and without one, and again asking about "
         f"a boss its own words name), seed {args.seed}.")
    if args.before:
        _say(f"Saved answers: {len(texts)} from {place.as_posix()}." if texts else
             "Saved answers: none found, so this run is made-up answers only.")
        _say("The screen code is the same on both sides, so only texts that differ are read." if same_reader else
             "The screen code differs, so each side's texts are all read by its own screen code (slower).")

    shared = {"before": str(before), "after": str(after), "same_reader": same_reader, "plant": False}
    # The leak is put into the new code against itself, so it is seen or not whatever the old code did.
    jobs = [("leak put in on purpose", dict(shared, before=str(after), same_reader=True, plant=True,
                                            cases=plant_cases(cases if args.before else cases_all)))]
    _say(f"First a leak put in on purpose ({len(jobs[0][1]['cases'])} cases) ...")
    missed = plant_not_seen(run_parts(work / "leak", jobs, 1)["leak put in on purpose"])
    if missed:
        raise RuntimeError("THE COMPARISON IS BLIND. A leak it put in itself was not seen in:\n  " + "\n  ".join(missed))
    _say("The leak was seen in finished answers and while they are written, so the counts below can be trusted.")

    jobs = [("made-up", dict(shared, cases=part)) for part in split(cases, at_once * 2)]
    if texts:
        jobs += [("saved", dict(shared, cases=part)) for part in split(hw_saved.saved_cases(texts), at_once)]
    _say(f"Comparing, {at_once} parts at a time ...")
    totals = run_parts(work, jobs, at_once)

    opened, lines = 0, []
    barred, bar = bar_lines(totals["made-up"])
    for group, title in (("made-up", "Made-up answers"), ("saved", "Saved real answers")):
        if group in totals and args.before:
            (work / group).mkdir(exist_ok=True)
            count, table = report(totals[group], title, work / group)
            opened, lines = opened + count, lines + table
    lines += ["\nThe fixed bar: a hidden word readable at all in the fixed shapes, new code only (must be 0): "
              f"{barred}", *bar]
    _say("\n".join(lines))
    verdict = []
    if args.before:
        verdict.append(f"SOMETHING OPENED: {opened} counted in the OPENED lines above." if opened else "NOTHING NEW OPENED.")
    verdict.append(f"THE FIXED BAR FAILS: {barred}." if barred else "The fixed bar holds.")
    _say(f"\n{' '.join(verdict)}  Took {time.monotonic() - started:.0f} s.")
    return 1 if opened or barred else 0


def main(argv: list[str] | None = None) -> int:
    args = arguments(argv)
    sys.stdout.reconfigure(errors="replace")
    work = REPO / ".scratch" / "hidden_words" / time.strftime("run-%m%d-%H%M%S")
    code = 2
    try:
        code = compare(args, work)
    except RuntimeError as error:
        _say(f"\nCOULD NOT COMPARE: {error}")
    finally:
        if code == 0 and not args.keep:
            shutil.rmtree(work, ignore_errors=True)
        elif work.exists():
            _say(f"Scratch folder kept: {work.as_posix()}")
    return code


if __name__ == "__main__":
    sys.exit(main())
