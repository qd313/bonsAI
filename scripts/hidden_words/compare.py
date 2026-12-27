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

import hw_answers  # noqa: E402 -- needs the paths above
import hw_count  # noqa: E402
import hw_saved  # noqa: E402

# What a copy needs to run its back end and its screen reader.
FOLDERS = ("py_modules", "src", "tests")
FILES = ("package.json", "plugin.json", "tsconfig.json", "vitest.config.ts")
# The steps the bubble takes with a text before it draws it, in its order. The reader takes the same ones.
BUBBLE = "src/features/answer/bubble/buildAnswerBubbleElement.tsx"
BUBBLE_STEPS = ["splitNoAnswer", "expandOneLineSpoilerFences", "stripAssistantDisplayTags", "withLeftOpenBlocksShut",
                "unwrapAskedEntitySpoilerFences", "linesBelowAnOpenBox", "notesLineToFootWhenUncovered",
                "shouldUnwrapSpoilerFence", "answerSectionBodies"]
JOBS_AT_MOST = 4
PLANT_CASES = 160


def bubble_steps(source: str) -> list[str]:
    """The calls between the bubble's first text step and the cutting into sections, comments left out."""
    import re

    start, end = source.find("const noAnswer ="), source.find("const bodies = answerSectionBodies(")
    if start < 0 or end < 0:
        return []
    block = source[start:source.index("\n", end)]
    block = re.sub(r"/\*.*?\*/|//[^\n]*", "", block, flags=re.S)
    return [n for n in re.findall(r"\b([A-Za-z_]\w*)\(", block) if n not in ("if", "trim")]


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
    fit = [c for c in cases if c["set"] != "saved" and "bonsai-spoiler\nSECRET" in c["raw"] and c["set"] != "boxes"]
    thinking = [c for c in cases if c["set"] in ("spelt", "titles") and c["titles"]]
    half = PLANT_CASES // 2
    return [dict(c, think=True) for c in fit[: half * 2] + thinking[:half]]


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


def _number(tally: hw_count.Tally, surface: str, who: str, when: str, kind: str) -> int:
    return tally.rows.get(f"{surface}|{who}|{when}|{kind}", {}).get("count", 0)


def plant_not_seen(tally: hw_count.Tally) -> list[str]:
    """The places the leak put in on purpose should have shown up and did not."""
    wanted = [("answer", who, when) for who in ("name", "noname") for when in ("finished", "written")]
    wanted += [("thinking", "name", when) for when in ("finished", "written")]
    return [f"{surface}, {when}, {'with' if who == 'name' else 'without'} a name" for surface, who, when in wanted
            if not _number(tally, surface, who, when, "opened_new")]


_LINES = (("opened_new", "OPENED, and no old finished answer showed it (must be 0)"),
          ("opened_seen", "opened while written, but the old finished answer showed it too"),
          ("shut", "covered more than before"), ("lost", "words gone"))


def _smallest(tally: hw_count.Tally, surface: str, when: str, kind: str) -> tuple[str, dict] | None:
    """The shortest example of one line, with or without a name."""
    found = [(row["size"], who, row["example"]) for who in ("name", "noname")
             for row in [tally.rows.get(f"{surface}|{who}|{when}|{kind}")] if row]
    if not found:
        return None
    _size, who, example = min(found, key=lambda f: (f[0], f[1]))
    return "with a name" if who == "name" else "without a name", example


def report(tally: hw_count.Tally, title: str, work: Path) -> tuple[int, list[str]]:
    """The table for one group of answers, the smallest example of each line, and how many opened."""
    out = [f"\n{title}: answers where it happens", f"  {'':62}{'with a name':>24}{'without a name':>24}",
           f"  {'':62}{'finished':>12}{'written':>12}{'finished':>12}{'written':>12}"]
    examples, opened = [], 0
    for surface, label in (("answer", ""), ("thinking", "thinking line: ")):
        for kind, words in _LINES:
            cells = [_number(tally, surface, who, when, kind) for who in ("name", "noname") for when in ("finished", "written")]
            if surface == "thinking":
                if not any(cells):
                    continue
                if kind == "lost":  # it is plain text: a cover there puts "[hidden]" in place of the words
                    words = "words covered or gone"
            out.append(f"  {label + words:62}" + "".join(f"{c:>12}" for c in cells))
            if kind == "opened_new":
                opened += sum(cells)
            for when in ("finished", "written"):
                found = _smallest(tally, surface, when, kind)
                if found:
                    examples.append((label + words, f"{when}, {found[0]}", found[1]))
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
    p.add_argument("--before", required=True, help="a commit, or a folder holding a copy of the code")
    p.add_argument("--after", default=str(REPO), help="a folder or a commit (default: this working copy)")
    p.add_argument("--answers", type=int, default=3000, help="made-up answers before the name ones (default 3000)")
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
    said_before, said_after = take_copy(args.before, before), take_copy(args.after, after)
    for tree in (before, after):
        (tree / "src" / "test-harness").mkdir(parents=True, exist_ok=True)
        shutil.copy2(REPO / hw_count.READER, tree / hw_count.READER)
    found = bubble_steps((after / BUBBLE).read_text(encoding="utf-8")) if (after / BUBBLE).is_file() else []
    if found != BUBBLE_STEPS:
        raise RuntimeError(f"The answer bubble prepares a text with other steps than the reader takes.\n  bubble: {found}\n"
                           f"  reader: {BUBBLE_STEPS}\nUpdate {hw_count.READER} and BUBBLE_STEPS in compare.py first.")
    same_reader = screen_code_fingerprint(before) == screen_code_fingerprint(after)

    cases = hw_answers.made_up(after, args.seed, args.answers)
    place = None if args.no_saved else saved_place(args.saved)
    texts = hw_saved.saved_texts(place) if place else []
    _say(f"Before: {said_before}.  After: {said_after}.")
    _say(f"{len(cases)} made-up cases (each answer with a protected name and without one), seed {args.seed}.")
    _say(f"Saved answers: {len(texts)} from {place.as_posix()}." if texts else
         "Saved answers: none found, so this run is made-up answers only.")
    _say("The screen code is the same on both sides, so only texts that differ are read." if same_reader else
         "The screen code differs, so each side's texts are all read by its own screen code (slower).")

    shared = {"before": str(before), "after": str(after), "same_reader": same_reader, "plant": False}
    # The leak is put into the new code against itself, so it is seen or not whatever the old code did.
    jobs = [("leak put in on purpose", dict(shared, before=str(after), same_reader=True, plant=True,
                                            cases=plant_cases(cases)))]
    _say(f"First a leak put in on purpose ({len(jobs[0][1]['cases'])} cases) ...")
    missed = plant_not_seen(run_parts(work / "leak", jobs, 1)["leak put in on purpose"])
    if missed:
        raise RuntimeError("THE COMPARISON IS BLIND. A leak it put in itself was not seen in:\n  " + "\n  ".join(missed))
    _say("The leak was seen in finished answers and while they are written, so the counts below can be trusted.")

    jobs = [("made-up", dict(shared, cases=part)) for part in split(cases, at_once * 3)]
    if texts:
        jobs += [("saved", dict(shared, cases=part)) for part in split(hw_saved.saved_cases(texts), at_once)]
    _say(f"Comparing, {at_once} parts at a time ...")
    totals = run_parts(work, jobs, at_once)

    opened, lines = 0, []
    for group, title in (("made-up", "Made-up answers"), ("saved", "Saved real answers")):
        if group in totals:
            (work / group).mkdir(exist_ok=True)
            count, table = report(totals[group], title, work / group)
            opened, lines = opened + count, lines + table
    _say("\n".join(lines))
    verdict = "NOTHING NEW OPENED." if not opened else f"SOMETHING OPENED: {opened} counted in the OPENED lines above."
    _say(f"\n{verdict}"
         f"  Took {time.monotonic() - started:.0f} s.")
    return 1 if opened else 0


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
