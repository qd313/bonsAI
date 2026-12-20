#!/usr/bin/env python3
"""Title: test names

Purpose: write down the name of every screen and back-end test, one line per test, and compare two such
    lists. When test files are merged or split, a test can quietly stop running: two tests with
    the same name become one, a moved file takes a test with it, a file fails to load and its tests
    vanish. A counted list of names before the change and after it makes that visible. Repeated
    names are kept as repeated lines, so "two fewer copies of the same name" shows up as a count,
    not as nothing.
Used for: plan 112 (clean-up round four), where about 700 small screen test files are merged into
    about 450 and three giant Python test files are split. Each helper lists its own few files
    before it starts and again when it is done, then runs `compare`. The session runs the whole-repo
    list once before and once after the round.
Solves: October's lists were made by hand from a recipe (workshop:audit/clean-up-round-three/README.md,
    "How it was measured"); no script wrote them, so each round re-invented the recipe.
Does not: run any test body. Screen tests are listed by vitest's own `list` command, back-end tests
    by unittest's loader, which imports each test module but runs nothing. Does not list skipped,
    todo or conditionally-skipped screen tests (vitest leaves them out of its list; the repo has
    none today). A back-end test whose method or class carries a skip mark stays on the list with
    " [skip]" after its name, so a new skip shows as a change; a skip decided while the test runs
    (self.skipTest, a skip inside setUp) cannot be seen. Does not list the node test files under
    scripts/ (*.test.mjs), only src/**/*.test.ts(x) and tests/test_*.py. Does not tell you whether
    a test passes. Does not install anything and never writes outside the folder it is told to
    write to.

Commands:
  test_names.py write <out-dir> [--side screen|python|both] [--files <paths...>]
      writes screen.txt and/or python.txt into <out-dir>: one line per test, sorted.
        screen line: <file> > <describe chain> > <test>        (file relative to the repo root)
        python line: module.Class.test_name
      --files lists only the named test files (src/**/*.test.ts(x), tests/test_*.py); the side
      follows the files' kind. Without --files every test file in the repo is listed.
  test_names.py compare <before> <after> [--strict] [--allow <file>] [--side screen|python|both]
      <before> and <after> are folders holding screen.txt / python.txt, or two list files.
      Compares twice: (a) full lines, (b) names with the file (or module and class) taken off,
      as counts. Prints totals, then names that went, came, or changed their count.
      Exit 0 only when (b) is identical; --strict also requires (a). --allow takes a file of
      expected changes, one per line, "- name" (one copy fewer) or "+ name" (one copy more);
      with it, exit 0 means the changes are exactly the expected ones. Blank lines and lines
      starting with # are ignored.

Exit codes: 0 fine; 1 the comparison found a difference; 2 the tool could not do its job (a test
    module that failed to import, a screen file vitest could not collect, an unreadable list, a bad
    --allow line). A broken file is never listed as if it had no tests.

Gotchas: vitest's `list --json` takes its output path ONLY as `--json=<path>`; written as
    `--json <something>` the next word is taken as the output path, so `--json src/x.test.ts` overwrites
    that test file with the list. This tool always uses the `=` form. Vitest's file
    filters are substrings, so `Foo.test.ts` also matches `Foo.test.tsx`; the result is cut back to
    exactly the files asked for.
"""

from __future__ import annotations

import argparse
import collections
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import types
import unittest
from pathlib import Path
from typing import Callable, Optional

ROOT = Path(__file__).resolve().parent.parent
SCREEN_FILE = "screen.txt"
PYTHON_FILE = "python.txt"
SIDES = ("screen", "python")
SIDE_FILES = {"screen": SCREEN_FILE, "python": PYTHON_FILE}
SCREEN_SEP = " > "
VITEST_WORKERS = 2
VITEST_TIMEOUT_SECONDS = 1800

_ANSI = re.compile(r"\x1b\[[0-9;]*m")
_TEST_FILE_IN_TEXT = re.compile(r"src/[^\s:()'\"]+\.test\.tsx?")


class ToolError(Exception):
    """The tool could not do its job (exit code 2). The message names what is broken."""


# --------------------------------------------------------------------------- #
# Finding the test files
# --------------------------------------------------------------------------- #


def _rel(path: Path, root: Path) -> str:
    """Repo-relative path with forward slashes; raises ToolError if it is outside the repo."""
    try:
        return path.resolve().relative_to(root.resolve()).as_posix()
    except ValueError:
        raise ToolError(f"{path} is not inside the repo at {root}") from None


def is_screen_test_path(rel: str) -> bool:
    return rel.startswith("src/") and bool(re.search(r"\.test\.tsx?$", rel))


def is_python_test_path(rel: str) -> bool:
    parts = rel.split("/")
    return len(parts) == 2 and parts[0] == "tests" and parts[1].startswith("test_") and parts[1].endswith(".py")


def all_screen_test_files(root: Path) -> list[str]:
    found = []
    for folder, dirs, names in os.walk(root / "src"):
        dirs[:] = [d for d in dirs if d != "node_modules" and not d.startswith(".")]
        for name in names:
            if re.search(r"\.test\.tsx?$", name):
                found.append(_rel(Path(folder) / name, root))
    return sorted(found)


def all_python_test_files(tests_dir: Path) -> list[str]:
    return sorted(p.name for p in tests_dir.glob("test_*.py"))


def split_requested_files(root: Path, requested: list[str]) -> dict[str, list[str]]:
    """Sort the --files paths into screen and python files; a path of neither kind or a missing file is an error."""
    out: dict[str, list[str]] = {"screen": [], "python": []}
    problems = []
    for raw in requested:
        path = Path(raw)
        if not path.is_absolute():
            path = Path.cwd() / path
        if not path.is_file():
            problems.append(f"{raw}: no such file")
            continue
        rel = _rel(path, root)
        if is_screen_test_path(rel):
            out["screen"].append(rel)
        elif is_python_test_path(rel):
            out["python"].append(rel)
        else:
            problems.append(f"{raw}: not a test file (expected src/**/*.test.ts(x) or tests/test_*.py)")
    if problems:
        raise ToolError("cannot list these files:\n  " + "\n  ".join(problems))
    for side in out:
        out[side] = sorted(set(out[side]))
    return out


# --------------------------------------------------------------------------- #
# Screen side: vitest's own list, no test body runs
# --------------------------------------------------------------------------- #

VitestRunner = Callable[[Path, Path, list[str]], tuple[int, str]]


def run_vitest_list(root: Path, json_path: Path, filters: list[str]) -> tuple[int, str]:
    """Run `vitest list --json=<json_path> <filters>` in the repo; returns (exit code, its text)."""
    node = shutil.which("node")
    vitest = root / "node_modules" / "vitest" / "vitest.mjs"
    if not node:
        raise ToolError("node is not on the PATH, so vitest cannot list the screen tests")
    if not vitest.exists():
        raise ToolError(f"{vitest} does not exist (node_modules is not installed or linked here)")
    cmd = [node, str(vitest), "list", f"--json={json_path}", f"--maxWorkers={VITEST_WORKERS}", *filters]
    try:
        proc = subprocess.run(
            cmd, cwd=root, capture_output=True, text=True, encoding="utf-8", errors="replace",
            timeout=VITEST_TIMEOUT_SECONDS,
        )
    except subprocess.TimeoutExpired:
        raise ToolError(f"vitest list ran longer than {VITEST_TIMEOUT_SECONDS} seconds and was stopped") from None
    return proc.returncode, _ANSI.sub("", (proc.stdout or "") + (proc.stderr or ""))


def screen_test_names(
    root: Path,
    files: Optional[list[str]] = None,
    runner: VitestRunner = run_vitest_list,
    work_dir: Optional[Path] = None,
) -> tuple[list[str], list[str]]:
    """Every screen test as `<file> > <describe chain> > <test>`, sorted; plus warnings.

    `files` (repo-relative) limits the list to those files. Raises ToolError when vitest cannot
    collect a file, so a broken file never reads as a file with no tests.
    """
    expected = list(files) if files is not None else all_screen_test_files(root)
    work = Path(work_dir) if work_dir else root / ".scratch"
    work.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(prefix="vitest-list-", suffix=".json", dir=work)
    os.close(fd)
    json_path = Path(tmp_name)
    try:
        json_path.write_text("", encoding="utf-8")
        code, text = runner(root, json_path, list(files) if files is not None else [])
        if code != 0:
            named = sorted(set(_TEST_FILE_IN_TEXT.findall(text)))
            hint = ("\nfiles named in vitest's message: " + ", ".join(named)) if named else ""
            tail = "\n".join(text.strip().splitlines()[-25:])
            raise ToolError(
                f"vitest could not list the screen tests (exit {code}); a file probably cannot be collected."
                f"{hint}\n--- vitest said (last lines) ---\n{tail}"
            )
        raw = json_path.read_text(encoding="utf-8").strip()
    finally:
        try:
            json_path.unlink()
        except OSError:
            pass
    if not raw:
        raise ToolError("vitest wrote no list at all (empty output); refusing to treat that as zero tests")
    try:
        entries = json.loads(raw)
    except json.JSONDecodeError as e:
        raise ToolError(f"vitest's list was not valid JSON: {e}") from None
    if not isinstance(entries, list):
        raise ToolError("vitest's list was not a JSON list")

    wanted = set(expected)
    lines: list[str] = []
    seen_files: set[str] = set()
    for entry in entries:
        if not isinstance(entry, dict) or "name" not in entry or "file" not in entry:
            raise ToolError(f"a vitest list entry has an unexpected shape: {entry!r}")
        rel = _rel(Path(entry["file"]), root)
        if files is not None and rel not in wanted:
            continue  # a substring filter also matched another file
        seen_files.add(rel)
        lines.append(f"{rel}{SCREEN_SEP}{entry['name']}")
    warnings = [
        f"{rel}: vitest listed no tests in this file (all skipped, or none written)"
        for rel in expected
        if rel not in seen_files
    ]
    return sorted(lines), warnings


# --------------------------------------------------------------------------- #
# Python side: unittest's loader, which imports test modules but runs nothing
# --------------------------------------------------------------------------- #


def prepare_python_path(root: Path) -> None:
    """The same path set-up as scripts/run_python_tests.py (that script runs its suite on import)."""
    for entry in (str(root), str(root / "py_modules")):
        if entry in sys.path:
            sys.path.remove(entry)
    sys.path.insert(0, str(root))
    sys.path.insert(0, str(root / "py_modules"))
    # Unix-only stdlib stub for Windows dev hosts (main.py -> screenshot_media imports pwd).
    if "pwd" not in sys.modules:
        stub = types.ModuleType("pwd")
        stub.getpwuid = lambda _uid: types.SimpleNamespace(pw_dir="/tmp")
        sys.modules["pwd"] = stub


def _flatten(suite):
    for item in suite:
        if isinstance(item, unittest.TestSuite):
            yield from _flatten(item)
        else:
            yield item


SKIP_MARK = " [skip]"


def _is_marked_skip(case) -> bool:
    """True when the test method or its class carries a skip mark (@skip, @skipIf(True), @skipUnless(False))."""
    method = getattr(case, getattr(case, "_testMethodName", ""), None)
    return bool(getattr(method, "__unittest_skip__", False) or getattr(type(case), "__unittest_skip__", False))


def python_test_names(tests_dir: Path, files: Optional[list[str]] = None) -> tuple[list[str], list[str]]:
    """Every back-end test as `module.Class.test_name`, sorted; plus warnings.

    `files` are file names inside `tests_dir` (like `test_x.py`). A module that fails to import
    comes back from unittest as a `_FailedTest`; a test whose method or class carries a skip mark
    gets " [skip]" after its name, so a skip added by a merge reads as a change; that raises ToolError naming the module and the
    import error, never a test line. Needs prepare_python_path() to have run when the test
    modules import repo code.
    """
    tests_dir = Path(tests_dir).resolve()
    names = sorted(files) if files is not None else all_python_test_files(tests_dir)
    path_before = list(sys.path)
    modules_before = set(sys.modules)
    loader = unittest.TestLoader()
    broken_at_import: list[str] = []
    try:
        if files is None:
            suite = loader.discover(str(tests_dir), pattern="test_*.py")
        else:
            if str(tests_dir) not in sys.path:
                sys.path.insert(0, str(tests_dir))
            suite = unittest.TestSuite()
            for n in names:
                try:
                    suite.addTest(loader.loadTestsFromName(Path(n).stem))
                except Exception as err:  # noqa: BLE001 -- discover() also turns any import failure into a _FailedTest
                    broken_at_import.append(f"{Path(n).stem}: {type(err).__name__}: {err}")
        lines: list[str] = []
        broken: list[str] = list(broken_at_import)
        for case in _flatten(suite):
            if type(case).__name__ == "_FailedTest":
                module = getattr(case, "_testMethodName", "?")
                err = getattr(case, "_exception", None)
                broken.append(f"{module}: {type(err).__name__ if err else 'failed'}: {err}")
            else:
                lines.append(case.id() + (SKIP_MARK if _is_marked_skip(case) else ""))
    finally:
        # Leave no trace: test modules added to sys.modules and the path entry unittest inserted.
        for mod_name in set(sys.modules) - modules_before:
            mod = sys.modules.get(mod_name)
            mod_file = getattr(mod, "__file__", None)
            if mod_file and Path(mod_file).resolve().parent == tests_dir:
                sys.modules.pop(mod_name, None)
        sys.path[:] = path_before
    if broken:
        raise ToolError(
            "these test modules failed to import, so their tests cannot be listed:\n  " + "\n  ".join(sorted(broken))
        )
    listed_modules = {line.split(".")[0] for line in lines}
    warnings = [
        f"tests/{n}: no tests listed in this module"
        for n in names
        if Path(n).stem not in listed_modules
    ]
    return sorted(lines), warnings


# --------------------------------------------------------------------------- #
# write
# --------------------------------------------------------------------------- #


def write_lists(root: Path, out_dir: Path, sides: list[str], files: Optional[list[str]], tests_dir: Optional[Path] = None):
    """Build the requested lists and write them. Nothing is written unless every list built."""
    tests_dir = tests_dir or root / "tests"
    split = split_requested_files(root, files) if files is not None else None
    built: dict[str, list[str]] = {}
    warnings: list[str] = []
    errors: list[str] = []
    for side in sides:
        try:
            if side == "screen":
                if split is not None and not split["screen"]:
                    continue
                lines, warn = screen_test_names(root, split["screen"] if split else None)
            else:
                if split is not None and not split["python"]:
                    continue
                prepare_python_path(root)
                only = [Path(p).name for p in split["python"]] if split else None
                lines, warn = python_test_names(tests_dir, only)
            built[side] = lines
            warnings.extend(warn)
        except ToolError as e:
            errors.append(f"[{side}] {e}")
    if errors:
        raise ToolError("\n".join(errors))
    if not built:
        raise ToolError("nothing to list: none of the --files is of the kind --side asks for")
    out_dir.mkdir(parents=True, exist_ok=True)
    for side, lines in built.items():
        with open(out_dir / SIDE_FILES[side], "w", encoding="utf-8", newline="\n") as f:
            f.write("".join(line + "\n" for line in lines))
    return built, warnings


# --------------------------------------------------------------------------- #
# compare
# --------------------------------------------------------------------------- #


def read_list(path: Path) -> list[str]:
    try:
        text = path.read_text(encoding="utf-8")
    except OSError as e:
        raise ToolError(f"cannot read {path}: {e}") from None
    return [line for line in text.splitlines() if line.strip()]


def guess_side(lines: list[str], where: str) -> str:
    """A list is screen when every line has ' > ' (file then name), python when none has."""
    with_sep = sum(1 for line in lines if SCREEN_SEP in line)
    if with_sep == len(lines):
        return "screen"
    if with_sep == 0:
        return "python"
    raise ToolError(f"{where}: some lines look like screen tests and some like python tests; cannot tell which list this is")


def bare_name(line: str, side: str) -> str:
    """The name with the file (screen) or the module and class (python) taken off."""
    if side == "screen":
        if SCREEN_SEP not in line:
            raise ToolError(f"screen list line has no ' > ' after the file: {line!r}")
        return line.split(SCREEN_SEP, 1)[1]
    return line.rsplit(".", 1)[-1]


def parse_allow(path: Path) -> collections.Counter:
    """Expected change per name: +1 for each '+ name' line, -1 for each '- name' line."""
    expected: collections.Counter = collections.Counter()
    try:
        text = path.read_text(encoding="utf-8")
    except OSError as e:
        raise ToolError(f"cannot read the --allow file {path}: {e}") from None
    for number, raw in enumerate(text.splitlines(), 1):
        line = raw.rstrip()
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        if line[:2] not in ("+ ", "- ") or not line[2:].strip():
            raise ToolError(f"{path}:{number}: expected '- name' or '+ name', got {raw!r}")
        expected[line[2:].strip()] += 1 if line[0] == "+" else -1
    return expected


def _plural(n: int, word: str) -> str:
    if n == 1:
        return f"{n} {word}"
    return f"{n} {'copies' if word == 'copy' else word + 's'}"


def _describe_change(before: int, after: int) -> str:
    if after == 0:
        return f"in the before list {_plural(before, 'time')}, in the after list not at all"
    if before == 0:
        return f"not in the before list, in the after list {_plural(after, 'time')}"
    diff = after - before
    word = "more" if diff > 0 else "fewer"
    return f"{before} before, {after} after: {_plural(abs(diff), 'copy')} {word} of the same name"


def side_pairs(before: Path, after: Path, only: str) -> list[tuple[str, Path, Path]]:
    """Which list files to compare: [(side, before_file, after_file)]."""
    b_dir, a_dir = before.is_dir(), after.is_dir()
    if b_dir != a_dir:
        raise ToolError("compare needs two folders or two files, not one of each")
    if not b_dir:
        for p in (before, after):
            if not p.is_file():
                raise ToolError(f"{p}: no such list file")
        lines = read_list(before) + read_list(after)
        if only != "both":
            side = only
        else:
            side = guess_side(lines, f"{before} / {after}") if lines else "python"
        return [(side, before, after)]
    pairs = []
    for side in SIDES if only == "both" else (only,):
        b, a = before / SIDE_FILES[side], after / SIDE_FILES[side]
        if b.is_file() and a.is_file():
            pairs.append((side, b, a))
        elif b.is_file() != a.is_file():
            have, lack = (before, after) if b.is_file() else (after, before)
            raise ToolError(f"{have} has {SIDE_FILES[side]} but {lack} does not; write both with the same --side (or compare with --side)")
    if not pairs:
        raise ToolError(f"neither folder holds {SCREEN_FILE} or {PYTHON_FILE} to compare")
    return pairs


def compare_lists(before: Path, after: Path, strict: bool, allow: Optional[Path], only: str, out=print) -> int:
    expected = parse_allow(allow) if allow else collections.Counter()
    full_diff_total = 0
    full_diff_unexplained = 0
    per_side = []
    for side, b_file, a_file in side_pairs(before, after, only):
        b_lines, a_lines = read_list(b_file), read_list(a_file)
        for where, lines in ((b_file, b_lines), (a_file, a_lines)):
            if lines and guess_side(lines, str(where)) != side:
                raise ToolError(f"{where} looks like a {guess_side(lines, str(where))} list, not a {side} list")
        if not b_lines and not a_lines:
            raise ToolError(f"both lists are empty, nothing was compared ({side}: {b_file} and {a_file})")
        b_names = collections.Counter(bare_name(x, side) for x in b_lines)
        a_names = collections.Counter(bare_name(x, side) for x in a_lines)
        b_full, a_full = collections.Counter(b_lines), collections.Counter(a_lines)
        delta = collections.Counter({n: a_names[n] - b_names[n] for n in set(b_names) | set(a_names) if a_names[n] != b_names[n]})
        per_side.append((side, b_lines, a_lines, b_names, a_names, b_full, a_full, delta))

    # Compare the real change of every name with what --allow expected (nothing, by default).
    # Each side is judged on its own: a name lost on the screen side is never cancelled by the
    # same name gained on the back-end side.
    allowed_names = set(expected)
    unexpected: list[tuple[str, str, int]] = []   # (side, name, change)
    wrong_amount: list[tuple[str, str, int]] = []
    met: set[str] = set()
    any_change = False
    for side, *_rest, delta in per_side:
        for n, d in sorted(delta.items()):
            any_change = True
            if n not in allowed_names:
                unexpected.append((side, n, d))
            elif d != expected[n]:
                wrong_amount.append((side, n, d))
            else:
                met.add(n)
    touched = {n for _side, n, _d in wrong_amount}
    not_happened = sorted(n for n in allowed_names if expected[n] != 0 and n not in met and n not in touched)

    for side, b_lines, a_lines, b_names, a_names, b_full, a_full, delta in per_side:
        out(f"== {side} ==")
        out(f"tests (lines):  before {len(b_lines)}, after {len(a_lines)}"
            + (f"  ({_plural(abs(len(a_lines) - len(b_lines)), 'test')} {'more' if len(a_lines) > len(b_lines) else 'fewer'})"
               if len(a_lines) != len(b_lines) else "  (same)"))
        out(f"distinct names: before {len(b_names)}, after {len(a_names)}")
        went = sorted(n for n in delta if a_names[n] == 0)
        came = sorted(n for n in delta if b_names[n] == 0)
        changed = sorted(n for n in delta if a_names[n] and b_names[n])

        def tag(n: str) -> str:
            if not allowed_names:
                return ""
            return "   [expected: --allow]" if n in allowed_names and delta[n] == expected[n] else "   [NOT in --allow]"

        out(f"names that WENT (gone from the after list): {len(went)}")
        for n in went:
            out(f"  - {n}\n      {_describe_change(b_names[n], 0)}{tag(n)}")
        out(f"names that CAME (new in the after list): {len(came)}")
        for n in came:
            out(f"  + {n}\n      {_describe_change(0, a_names[n])}{tag(n)}")
        out(f"names whose COUNT CHANGED (still there, a different number of copies): {len(changed)}")
        for n in changed:
            out(f"  ~ {n}\n      {_describe_change(b_names[n], a_names[n])}{tag(n)}")

        full_changed = sorted(l for l in set(b_full) | set(a_full) if b_full[l] != a_full[l])
        unexplained = [l for l in full_changed if bare_name(l, side) not in allowed_names]
        full_diff_total += len(full_changed)
        full_diff_unexplained += len(unexplained)
        if full_changed:
            moved = "a test sits in another file/class" if side == "screen" else "a test sits in another module/class"
            out(f"(a) full lines that differ: {len(full_changed)} ({moved}, or was renamed/removed/added)")
            if strict:
                for l in full_changed:
                    out(f"    {'-' * b_full[l]}{'+' * a_full[l]}  {l}   (before {b_full[l]}, after {a_full[l]})")
        else:
            out("(a) full lines: identical")
        out("")

    names_ok = not unexpected and not wrong_amount and not not_happened
    out("== result ==")
    for side, n, d in unexpected:
        if allow:
            out(f"FAIL: a change that --allow does not list ({side}): '{n}' ({d:+d} copies)")
        else:
            out(f"FAIL: the names differ ({side}): '{n}' ({d:+d} copies); see the lists above")
    for side, n, d in wrong_amount:
        out(f"FAIL: --allow said {expected[n]:+d} for '{n}' but the real change on the {side} side is {d:+d}")
    for n in not_happened:
        out(f"FAIL: --allow expected a change that did not happen: '{n}' (wanted {expected[n]:+d}, found 0)")
    strict_ok = True
    if strict and full_diff_unexplained:
        strict_ok = False
        out(f"FAIL (--strict): {full_diff_unexplained} full line(s) differ, so a test moved to another file/class or was renamed")
    if names_ok and strict_ok:
        extra = f" ({full_diff_total} full line(s) differ only in file/class)" if full_diff_total and not strict else ""
        out(("OK: the names and their counts are " + ("exactly as --allow expected" if allow and any_change else "identical")) + extra)
        return 0
    return 1


# --------------------------------------------------------------------------- #
# Command line
# --------------------------------------------------------------------------- #


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="List test names and compare two lists (see the file header).")
    sub = parser.add_subparsers(dest="command", required=True)
    w = sub.add_parser("write", help="write screen.txt / python.txt into a folder")
    w.add_argument("out_dir")
    w.add_argument("--side", choices=("screen", "python", "both"), default="both")
    w.add_argument("--files", nargs="+", metavar="PATH", help="list only these test files")
    c = sub.add_parser("compare", help="compare two lists (folders or files)")
    c.add_argument("before")
    c.add_argument("after")
    c.add_argument("--strict", action="store_true", help="also require the full lines (file/class included) to be identical")
    c.add_argument("--allow", metavar="FILE", help="file of expected changes, '- name' or '+ name' per line")
    c.add_argument("--side", choices=("screen", "python", "both"), default="both")
    return parser


def main(argv: Optional[list[str]] = None) -> int:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, ValueError):
            pass
    args = build_parser().parse_args(argv)
    try:
        if args.command == "write":
            sides = list(SIDES) if args.side == "both" else [args.side]
            built, warnings = write_lists(ROOT, Path(args.out_dir), sides, args.files)
            for w in warnings:
                print(f"warning: {w}", file=sys.stderr)
            for side, lines in built.items():
                files = len({l.split(SCREEN_SEP, 1)[0] for l in lines}) if side == "screen" else len({l.split(".")[0] for l in lines})
                print(f"{SIDE_FILES[side]}: {len(lines)} tests in {files} files -> {Path(args.out_dir) / SIDE_FILES[side]}")
            return 0
        return compare_lists(Path(args.before), Path(args.after), args.strict, Path(args.allow) if args.allow else None, args.side)
    except ToolError as e:
        print(f"test_names: ERROR: {e}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
