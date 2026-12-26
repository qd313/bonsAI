#!/usr/bin/env python3
"""Title: Landing queue

Purpose: Land a group of helper branches onto the working branch, then run the checks ONCE for the whole
group, and pick those checks by what the commits really changed. A branch that only edits documents or
comments is proved with a few quick checks (about a minute) instead of the 20-minute full set that
scripts/land_lane.sh runs. A commit that changes code, or whose title does not match its content, gets the
full set.
Used for: `python scripts/land_queue.py --log-dir <dir> <branch> <base> [<branch> <base> ...]` from the
shared checkout, on the working branch, with a clean tree. `--dry-run` prints what each commit is, how it
was checked and which checks the group would run, and changes nothing. Exit codes are the same as
land_lane.sh: 1 a precondition failed, 2 a real conflict (the cherry-pick is left open), 3 a check failed.
To check a stack in a trial copy (a git worktree), run the queue from the copy with `--work-branch <the copy's own branch>`
(the refusal names it); a link into ../bonsAI-workshop is then tried from the shared checkout's place.
Solves: About 70 branches land in one session and most of them touch only documents or comments. Running the
full set for each cost about 20 minutes a time, while a rule of "trust the title" would let a real code change
through on light checks.
Does not: Decide whether a change should land, reset, force-move or drop anything (a failed check stops
and names the branches, the person running the session decides), push, deploy, or set up anything that runs by
itself. It does not edit the roadmap or testing documents. The picking and the full set are land_lane.sh's,
called in steps, so their conflict handling and retries are written once.

How it works:
 1. Each commit's title gives its kind (`Docs:`, `Comments:`, `Move:`, `Tests:`, and `Remove:`, `Share:`,
    `Change:`). The title is never trusted: `verify_*` reads the commit's files and content and returns a
    profile. Anything unknown, any mismatch, and every `Remove:`, `Share:` and `Change:` is the profile `full`.
 2. `Docs` needs only documents (`.md` outside the code folders, and files under docs/), plus the tests that
    read the changed file, found with a text search (`find_readers`). `Comments` must pass
    scripts/comment_only_check.py and carry no comment that a tool reads, and it also runs the tests whose
    code names the changed file (by file name or full path; about 69 tests read source files as text).
    `Move` must pass scripts/check_move_commit.py; a moved file under py_modules/ or main.py runs every
    back-end test, because four of them find things by their own location. `Tests` may touch only test files
    and src/test-harness.
 3. After the cherry-picks (land_lane.sh in its `pick` step) the landed commits are classified again and the
    heavier of the two answers wins. Then the checks run: the quick ones side by side, then the type check and
    the tests one at a time. One `full` commit means land_lane.sh's `gates` step for the group, which runs the
    type check and the tests itself, so the queue skips its own copy of them and keeps only the Node tests
    and the test-name comparison. A commit that changes a .mjs file under scripts/ adds
    `node --test --test-concurrency=2 scripts/*.test.mjs` (about a minute) to either kind of group.
 4. The last lines of the log are a summary: what landed, the new tip, each check and its result, the time.

Gotchas:
 - The text search for readers can miss a document read through a path built from pieces, a folder listing,
   a shell script, or a file named only in a config file. It matches the file name, the full path and (for
   documents, not for source files) long folder names, and ignores comments and docstrings. `--dry-run`
   prints what it found. If the search itself fails, the group gets the full set.
 - The Node tests (scripts/*.test.mjs) are in no land_lane.sh gate. The queue runs them only when a commit
   changes a .mjs file under scripts/, or when a changed file is named by one of them.
 - `comment_only_check.py` covers .py, .ts and .tsx only; `.sh`, `.mjs` and the rest fall to the full set. A
   comment a tool reads (`@ts-ignore`, `# noqa`, `eslint-disable`, `__doc__` in a script) also falls to it.
"""

from __future__ import annotations

import argparse
import ast
import concurrent.futures
import dataclasses
import os
import posixpath
import re
import shutil
import subprocess
import sys
import time
import unittest
import urllib.parse
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
PY = sys.executable
TITLE_KINDS = {"Docs": "docs", "Comments": "comments", "Move": "move", "Tests": "tests"}
FULL_TITLES = {"Remove", "Share", "Change"}
# A .md file under these folders is read by the program or the library build, so it is not "only a document".
CODE_FOLDERS = ("src/", "py_modules/", "data/", "packages/", "assets/", "bin/", "tests/", "scripts/", "node_modules/")
GENERIC_FOLDERS = {"docs", "demos", "planning", "assets", "agents", "audit", "archive", "src", "styles", "scripts", "tests", "data"}
# Comments a tool reads: removing or adding one changes what a tool does, which the comment proof cannot see.
DIRECTIVE = re.compile(
    r"eslint|@ts-|prettier-ignore|istanbul|c8 ignore|v8 ignore|#\s*(type:|noqa|pragma|pylint|mypy|fmt:|isort)"
    r"|__PURE__|@vite-ignore|@preserve|@license|webpack[A-Z]|sourceMappingURL|coding[:=]|#!|///\s*<reference",
)
DOC_READ = re.compile(r"__doc__|getdoc|getsource|\bhelp\(")
LINK = re.compile(r"\]\(([^)#\s]+)(#[^)]*)?\)")
# Files a move may touch and still be light: the proof reads every one, and a test or the type check covers the path in each.
MOVE_FILES = re.compile(r"\.(ts|tsx|py|md|css)$|^(src|scripts|docs|tests)/.*\.json$")
REGEN_TITLE = "Regenerate the back-end method list"
MAX_FILTER_CHARS = 6000
MAX_PY_TESTS = 150


class QueueError(Exception):
    """A precondition failed (exit 1)."""


def git(*args: str, check: bool = True) -> str:
    done = subprocess.run(["git", "-C", str(REPO), *args], capture_output=True)
    if check and done.returncode != 0:
        raise QueueError(f"git {' '.join(args)} failed: {done.stderr.decode('utf-8', 'replace').strip()}")
    return done.stdout.decode("utf-8", "replace")


def capture(cmd: list[str]) -> tuple[int, str]:
    """Run a proof or search to completion; return its exit code and all its output."""
    done = subprocess.run(cmd, cwd=REPO, capture_output=True, text=True, encoding="utf-8", errors="replace")
    return done.returncode, (done.stdout or "") + (done.stderr or "")


@dataclasses.dataclass
class Change:
    status: str
    path: str
    old: str | None = None
    mode: str = "100644"


@dataclasses.dataclass
class Needs:
    """What the checks for a commit, or a group, must cover."""

    full: bool = False
    tsc: bool = False
    focus: bool = False
    code: bool = False  # a code file changed: header and growth checks
    vitest_related: set = dataclasses.field(default_factory=set)
    vitest_filters: set = dataclasses.field(default_factory=set)
    py_tests: set = dataclasses.field(default_factory=set)
    py_all: bool = False
    node_tests: bool = False  # scripts/*.test.mjs: no landing set of land_lane.sh runs them

    def merge(self, other: "Needs") -> None:
        for field in dataclasses.fields(self):
            mine, theirs = getattr(self, field.name), getattr(other, field.name)
            setattr(self, field.name, (mine | theirs) if isinstance(mine, set) else (mine or theirs))


@dataclasses.dataclass
class Plan:
    sha: str
    title: str
    declared: str
    profile: str
    reasons: list
    needs: Needs
    notes: list = dataclasses.field(default_factory=list)


def commit_changes(sha: str) -> list[Change]:
    out = git("diff-tree", "-r", "--no-commit-id", "-M30%", "--raw", "-z", sha).split("\0")
    changes, i = [], 0
    while i < len(out) and out[i].startswith(":"):
        meta = out[i].split()
        status = meta[4]
        if status[0] in "RC":
            changes.append(Change(status, out[i + 2], out[i + 1], meta[1]))
            i += 3
        else:
            changes.append(Change(status, out[i + 1], None, meta[1] if status[0] != "D" else meta[0].lstrip(":")))
            i += 2
    return changes


def full_plan(sha: str, title: str, declared: str, reason: str) -> Plan:
    return Plan(sha, title, declared, "full", [reason], Needs(full=True))


# ---------------------------------------------------------------- what kind of path is it


def is_doc_path(path: str) -> bool:
    if path.startswith(".claude/agents/"):
        return path.endswith(".md")
    if path.startswith("docs/"):
        return True
    return path.endswith(".md") and not path.startswith(CODE_FOLDERS)


def is_ts_test(path: str) -> bool:
    return bool(re.match(r"^src/.*\.test\.tsx?$", path))


def is_test_path(path: str) -> bool:
    return (
        is_ts_test(path)
        or path.startswith(("src/test-harness/", "tests/", "scripts/testFixtures/"))
        or bool(re.match(r"^scripts/[^/]+\.test\.mjs$", path))
    )


def is_ts(path: str) -> bool:
    return path.startswith("src/") and path.endswith((".ts", ".tsx"))


# ---------------------------------------------------------------- tests that read a document


_text_cache: dict[str, str] = {}


def read_text(path: str) -> str:
    if path not in _text_cache:
        try:
            _text_cache[path] = (REPO / path).read_text(encoding="utf-8", errors="replace")
        except OSError:
            _text_cache[path] = ""
    return _text_cache[path]


def py_string_literals(text: str) -> list[str]:
    """Every string in a Python file except docstrings (those are explanation, not a path that is read)."""
    try:
        tree = ast.parse(text)
    except SyntaxError:
        return [text]
    docs = set()
    for node in ast.walk(tree):
        if isinstance(node, (ast.Module, ast.ClassDef, ast.FunctionDef, ast.AsyncFunctionDef)) and node.body:
            first = node.body[0]
            if isinstance(first, ast.Expr) and isinstance(first.value, ast.Constant):
                docs.add(id(first.value))
    return [n.value for n in ast.walk(tree) if isinstance(n, ast.Constant) and isinstance(n.value, str) and id(n) not in docs]


def code_text_without_comments(path: str) -> str:
    text = read_text(path)
    if path.endswith(".py"):
        return "\n".join(py_string_literals(text))
    text = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
    return re.sub(r"(^|\s)//[^\n]*", r"\1", text)


def needles_for(path: str, folders: bool = True) -> set[str]:
    needles = {path, posixpath.basename(path)}
    for folder in path.split("/")[2:-1] if folders else []:
        if folder not in GENERIC_FOLDERS and len(folder) >= 6:
            needles.add(folder)
    return needles


def find_readers(paths: list[str], folders: bool = True) -> tuple[Needs, list[str]]:
    """Tests that name a changed file in code (not in a comment); the notes list other code that names it.

    folders=False matches the file name and full path only (a source file's folder name is too common a word).
    A search that fails (exit code above 1; 1 only means "no match") is not an answer, so it returns full."""
    needs, notes, others = Needs(), [], set()
    wanted = {path: needles_for(path, folders) for path in paths}
    pattern_args = [arg for needle in sorted(set().union(*wanted.values())) for arg in ("-e", needle)] if wanted else []
    if not pattern_args:
        return needs, notes
    done = subprocess.run(
        ["git", "-C", str(REPO), "grep", "-l", "-I", "-F", *pattern_args, "--", "tests", "src", "scripts", "py_modules", "packages", "main.py"],
        capture_output=True,
    )
    if done.returncode > 1:
        return Needs(full=True), [f"the search for tests that read these files failed (git grep exit {done.returncode}): {done.stderr.decode('utf-8', 'replace').strip()[:120]}"]
    out = done.stdout.decode("utf-8", "replace")
    for hit in sorted(h for h in out.splitlines() if h and not is_doc_path(h)):
        code = code_text_without_comments(hit)
        for path in (p for p, needles in wanted.items() if any(n in code for n in needles)):
            if hit.endswith(".test.mjs"):
                needs.node_tests = True
            elif is_ts_test(hit):
                needs.vitest_filters.add(hit)
            elif hit.startswith("tests/") and hit.endswith(".py") and posixpath.basename(hit).startswith("test_") and hit.count("/") == 1:
                needs.py_tests.add(hit)
            elif hit.startswith("tests/"):
                # A helper or data file: the tests that name it are the ones that use it.
                named = py_tests_naming({posixpath.basename(hit)[:-3] if hit.endswith(".py") else posixpath.basename(hit)})
                needs.py_tests |= named
            elif not hit.endswith(".md"):
                others.add(hit)
    if others:
        notes.append(f"{len(others)} code file(s) name a changed file, for example {', '.join(sorted(others)[:3])}; only a test is run for that")
    return needs, notes


# ---------------------------------------------------------------- the four light profiles


def verify_docs(sha: str, changes: list[Change]) -> tuple[str, list[str], Needs, list[str]]:
    for ch in changes:
        for path in (ch.path, ch.old):
            if path and not is_doc_path(path):
                return "full", [f"{path} is not a document"], Needs(full=True), []
        if ch.mode not in ("100644", "000000"):
            return "full", [f"{ch.path} has the file mode {ch.mode}"], Needs(full=True), []
    needs, notes = find_readers(sorted({p for c in changes for p in (c.path, c.old) if p}))
    if needs.full:
        return "full", notes, needs, []
    why = f"{len(changes)} file(s), all documents"
    if needs.vitest_filters or needs.py_tests or needs.py_all:
        why += f"; read by {len(needs.vitest_filters)} screen test(s) and {len(needs.py_tests)} back-end test(s)" + (" and a test helper" if needs.py_all else "")
    return "docs", [why], needs, notes


def comment_proof(sha: str, changes: list[Change]) -> str | None:
    """None when the commit changed comments only; otherwise the reason it did not."""
    bad = [c for c in changes if c.status != "M"]
    if bad:
        return f"{bad[0].path} was {bad[0].status}, not modified"
    code, out = capture([PY, "scripts/comment_only_check.py", f"{sha}^", sha])
    if code == 0:
        return None
    for line in out.splitlines():
        if "NOT CHECKED" in line or "CODE CHANGED" in line or "COULD NOT CHECK" in line:
            return "comment_only_check.py: " + line.strip()
    return "comment_only_check.py failed: " + out.strip()[-200:]


def comment_directive(sha: str, changes: list[Change]) -> str | None:
    diff = git("diff", "-U0", f"{sha}^", sha, "--", *[c.path for c in changes])
    for line in diff.splitlines():
        if line[:1] in "+-" and not line.startswith(("+++", "---")) and DIRECTIVE.search(line):
            return f"a changed line looks like a comment a tool reads: {line[:90].strip()}"
    for ch in changes:
        if ch.path.endswith(".py") and DOC_READ.search(git("show", f"{sha}:{ch.path}", check=False)):
            return f"{ch.path} reads its own docstring at run time"
    return None


def verify_comments(sha: str, changes: list[Change]) -> tuple[str, list[str], Needs, list[str]]:
    problem = comment_proof(sha, changes) or comment_directive(sha, changes)
    if problem:
        return "full", [problem], Needs(full=True), []
    paths = [c.path for c in changes]
    # About 69 tests read source files as text, so a comment can change what they see: run the ones that name the file.
    readers, notes = find_readers(paths, folders=False)
    if readers.full:
        return "full", notes, readers, []
    needs = Needs(tsc=any(not p.endswith(".py") for p in paths), focus=any(p.startswith("src/") for p in paths), code=True)
    needs.merge(readers)
    needs.py_all = needs.py_all or len(needs.py_tests) > MAX_PY_TESTS
    why = f"comment_only_check.py: code unchanged in {len(paths)} file(s)"
    if readers.vitest_filters or readers.py_tests or readers.node_tests:
        why += f"; read as text by {len(readers.vitest_filters)} screen test(s) and {len(readers.py_tests)} back-end test(s)"
    return "comments", [why], needs, notes


def module_names(path: str) -> set[str]:
    stem = posixpath.basename(path)[:-3]
    return {posixpath.basename(posixpath.dirname(path)) if stem == "__init__" else stem}


def py_tests_naming(names: set[str]) -> set[str]:
    """The back-end test files (tests/test_*.py) that mention one of these names as a whole word."""
    hits = set()
    for test in git("ls-files", "tests", check=False).splitlines():
        if test.count("/") == 1 and posixpath.basename(test).startswith("test_") and test.endswith(".py"):
            if any(re.search(rf"(?<![\w]){re.escape(n)}(?![\w])", read_text(test)) for n in names):
                hits.add(test)
    return hits


def select_py_tests(paths: set[str], needs: Needs) -> None:
    """Put the back-end tests that are, or name, these test or module files (paths that exist after the commit) into needs."""
    direct = {p for p in paths if p.startswith("tests/") and p.count("/") == 1 and posixpath.basename(p).startswith("test_") and p.endswith(".py")}
    others = paths - direct
    data = {p for p in others if not p.endswith(".py") and p.startswith("tests/")}
    modules = {p for p in others if p.endswith(".py")}
    named = py_tests_naming({n for p in modules for n in module_names(p)})
    for path in data:
        found = py_tests_naming({posixpath.basename(path)})
        named |= found
        needs.py_all = needs.py_all or not found
    needs.py_tests |= direct | named
    if len(needs.py_tests) > MAX_PY_TESTS:
        needs.py_all = True


def verify_move(sha: str, changes: list[Change]) -> tuple[str, list[str], Needs, list[str]]:
    if not any(c.status[0] == "R" for c in changes):
        return "full", ["no file was renamed"], Needs(full=True), []
    for ch in changes:
        for path in (ch.path, ch.old):
            if path and not MOVE_FILES.search(path):
                return "full", [f"{path} is a kind of file whose moved path no light test covers"], Needs(full=True), []
    code, out = capture([PY, "scripts/check_move_commit.py", sha, "--repo", str(REPO)])
    if code != 0:
        return "full", ["check_move_commit.py did not pass: " + (out.strip().splitlines() or ["no output"])[-1][:160]], Needs(full=True), []
    live = {c.path for c in changes if c.status[0] != "D"}
    needs = Needs(tsc=any(p.startswith("src/") for p in live), focus=any(p.startswith("src/") for p in live), code=True)
    needs.vitest_related |= {p for p in live if is_ts(p)}
    select_py_tests(live, needs)
    # Four back-end files find things by where they live, so moving one changes what it finds with its text unchanged.
    if any(p.startswith("py_modules/") or p == "main.py" for c in changes for p in (c.path, c.old) if p):
        needs.py_all = True
    return "move", ["check_move_commit.py passed"], needs, []


def verify_tests(sha: str, changes: list[Change]) -> tuple[str, list[str], Needs, list[str]]:
    for ch in changes:
        for path in (ch.path, ch.old):
            if path and not is_test_path(path):
                return "full", [f"{path} is not a test file or test helper"], Needs(full=True), []
    live = {c.path for c in changes if c.status[0] != "D"}
    needs = Needs(tsc=any(p.startswith("src/") for p in live), code=True)
    ts_files = {p for p in live if is_ts(p)}
    needs.vitest_related |= ts_files
    needs.vitest_filters |= {posixpath.dirname(p) + "/" for p in ts_files if is_ts_test(p)}
    select_py_tests({p for p in live if p.startswith("tests/")}, needs)
    return "tests", [f"{len(changes)} file(s), all test files or test helpers"], needs, []


VERIFIERS = {"docs": verify_docs, "comments": verify_comments, "move": verify_move, "tests": verify_tests}


def classify(sha: str) -> Plan:
    """The plan for one commit. Whatever its kind, a changed .mjs under scripts/ also asks for the Node tests."""
    plan = classify_kind(sha)
    if any(re.match(r"^scripts/.*\.mjs$", p) for c in commit_changes(sha) for p in (c.path, c.old) if p):
        plan.needs.node_tests = True
    return plan


def classify_kind(sha: str) -> Plan:
    title = git("log", "-1", "--format=%s", sha).strip()
    match = re.match(r"^([A-Za-z]+):\s", title)
    declared = match.group(1) if match else ""
    if len(git("rev-list", "--parents", "-n", "1", sha).split()) != 2:
        return full_plan(sha, title, declared, "a merge or first commit cannot be checked by its parent")
    if declared in FULL_TITLES:
        return full_plan(sha, title, declared, f"a `{declared}:` commit is code and gets the full set")
    if declared not in TITLE_KINDS:
        return full_plan(sha, title, declared, "the title has no known first word, so it gets the full set")
    changes = commit_changes(sha)
    if not changes:
        return full_plan(sha, title, declared, "the commit changes no file")
    profile, reasons, needs, notes = VERIFIERS[TITLE_KINDS[declared]](sha, changes)
    if profile == "full":
        reasons = [f"the title says `{declared}:` but " + reasons[0]]
    return Plan(sha, title, declared, profile, reasons, needs, notes)


# ---------------------------------------------------------------- links in changed documents


def fenced_lines(lines: list[str]) -> set[int]:
    inside, fenced = False, set()
    for number, line in enumerate(lines, 1):
        if line.lstrip().startswith(("```", "~~~")):
            inside = not inside
            fenced.add(number)
        elif inside:
            fenced.add(number)
    return fenced


def added_numbers(sha: str, path: str) -> list[int]:
    numbers = []
    for line in git("diff", "-U0", f"{sha}^", sha, "--", path, check=False).splitlines():
        m = re.match(r"^@@ -\S+ \+(\d+)(?:,(\d+))? @@", line)
        if m:
            start, count = int(m.group(1)), int(m.group(2) if m.group(2) is not None else 1)
            numbers.extend(range(start, start + count))
    return numbers


def links_in(text_lines: list[str], numbers: list[int] | None = None) -> list[str]:
    skip = fenced_lines(text_lines)
    found = []
    for number in numbers or range(1, len(text_lines) + 1):
        if number in skip or number > len(text_lines):
            continue
        for m in LINK.finditer(re.sub(r"`[^`]*`", "", text_lines[number - 1])):
            target = urllib.parse.unquote(m.group(1))
            if not re.match(r"^[A-Za-z][A-Za-z0-9+.-]*:", target) and not re.search(r"[{}$<>]", target):
                found.append(target)
    return found


def link_target(doc: str, target: str) -> str:
    return posixpath.normpath(target.lstrip("/") if target.startswith("/") else posixpath.join(posixpath.dirname(doc), target))


def main_checkout() -> Path:
    """The place of the shared checkout. In a trial copy (a git worktree) git knows it; elsewhere it is REPO itself."""
    done = subprocess.run(["git", "-C", str(REPO), "rev-parse", "--git-common-dir"], capture_output=True, text=True, encoding="utf-8")
    common = done.stdout.strip()
    if done.returncode != 0 or not common:
        return REPO
    common_dir = (REPO / common).resolve()
    return common_dir.parent if common_dir.name == ".git" else REPO


def link_opens(doc: str, target: str) -> bool:
    """Does the link open a file? A link into the private workshop repo is also tried from the shared checkout's place,
    because a trial copy lies deeper than the shared checkout and the same number of `../` then ends in the wrong folder."""
    path = link_target(doc, target)
    if (REPO / path).exists():
        return True
    parts = [p for p in path.split("/") if p != ".."]
    if path.startswith("../") and parts and parts[0] == "bonsAI-workshop":
        main = main_checkout()
        return main != REPO and (main / path).exists()
    return False


def link_problems(landed: list[str]) -> list[str]:
    """Links that the landed commits added or broke and that open no file. Old broken links are not counted."""
    problems, removed = [], set()
    for sha in landed:
        for ch in commit_changes(sha):
            if ch.status[0] in "DR":
                removed.add(ch.old or ch.path)
            if ch.path.endswith(".md") and ch.status[0] != "D":
                lines = git("show", f"{sha}:{ch.path}").splitlines()
                for target in links_in(lines, added_numbers(sha, ch.path)):
                    if not link_opens(ch.path, target):
                        problems.append(f"{ch.path}: new link to {target} opens nothing ({sha[:9]})")
    removed = {p for p in removed if not (REPO / p).exists()}
    if removed:
        for doc in git("ls-files", "*.md").splitlines():
            for target in links_in(read_text(doc).splitlines()):
                if link_target(doc, target) in removed:
                    problems.append(f"{doc}: link to {target}, which the landed commits removed or renamed")
    return problems


# ---------------------------------------------------------------- the checks


@dataclasses.dataclass
class Step:
    name: str
    cmd: list | None = None
    call: object = None  # a function returning (ok, text) when no command is run
    rc: int | None = None
    seconds: float = 0.0
    log: str = ""
    skipped: str = ""
    detail: str = ""


def resolve(cmd: list[str]) -> list[str]:
    found = shutil.which(cmd[0])
    return [found or cmd[0], *cmd[1:]]


def kill_tree(proc: subprocess.Popen) -> None:
    if os.name == "nt":
        subprocess.run(["taskkill", "/F", "/T", "/PID", str(proc.pid)], capture_output=True)
    else:
        proc.kill()


def run_step(step: Step, stepdir: Path) -> Step:
    """Run one step, keep all its output in stepdir/<name>.log, and record the exit code and time."""
    start = time.monotonic()
    path = stepdir / (re.sub(r"[^A-Za-z0-9._-]", "-", step.name) + ".log")
    step.log = str(path)
    if step.call is not None:
        ok, text = step.call()
        path.write_text(text, encoding="utf-8")
        step.rc = 0 if ok else 1
    else:
        with open(path, "wb") as handle:
            proc = subprocess.Popen(resolve(step.cmd), cwd=REPO, stdout=handle, stderr=subprocess.STDOUT)
            try:
                step.rc = proc.wait()
            finally:
                if proc.poll() is None:
                    kill_tree(proc)
    step.seconds = time.monotonic() - start
    return step


def names_compare_command(before_dir: str) -> list[str]:
    """THE ONE PLACE THE SESSION'S TEST-NAME COMPARISON IS CALLED. Adjust the arguments here when
    scripts/test_names.py settles its own command line; nothing else in this file knows about it."""
    return [PY, "scripts/test_names.py", "compare", before_dir]


def py_runner(paths: list[str]) -> list[str]:
    return [PY, str(Path(__file__).resolve()), "--run-py-tests", *paths]


def vitest_cmd(mode: str, targets: list[str], workers: int | None) -> list[str]:
    cmd = ["npx", "vitest", "run" if mode == "run" else "related", *targets]
    return cmd + (["--run"] if mode == "related" else []) + ["--passWithNoTests"] + ([f"--maxWorkers={workers}"] if workers else [])


def light_steps(landed: list[str], needs: Needs) -> list[Step]:
    """The quick checks, run side by side. closed-rows runs for each commit that changes a .md file."""
    steps = [Step("docs-toc", [PY, "scripts/docs_toc.py", "--check"]), Step("ratchet", [PY, "scripts/ratchet.py", "check"])]
    steps += [Step(f"closed-rows-{sha[:9]}", [PY, "scripts/closed_rows_check.py", "--commit", sha]) for sha in landed
              if any(c.path.endswith(".md") for c in commit_changes(sha))]
    steps.append(Step("links", call=lambda: (lambda found: (not found, "\n".join(found) or "no new or broken links"))(link_problems(landed))))
    if needs.code or needs.full:
        steps += [Step("headers", [PY, "scripts/check_headers.py", "--level", "full"]), Step("growth-limit", [PY, "scripts/growth_limit.py"])]
    if needs.focus or needs.full:
        steps.append(Step("focus-patterns", ["node", "scripts/check-focus-patterns.mjs"]))
    return steps


def heavy_steps(needs: Needs, names_before: str | None, workers: int | None) -> list[Step]:
    """The checks that run one at a time, in order. A full group skips the type check and the tests (land_lane.sh's
    gates run them), and keeps the Node tests, which no gate runs, and the test-name comparison."""
    steps: list[Step] = []
    if needs.node_tests:
        files = sorted(p.relative_to(REPO).as_posix() for p in (REPO / "scripts").glob("*.test.mjs"))
        if files:
            steps.append(Step("node-tests", ["node", "--test", "--test-concurrency=2", *files], detail=f"{len(files)} file(s) in scripts/"))
    if needs.full:
        if names_before:
            steps.append(Step("test-names", names_compare_command(names_before)))
        return steps
    if needs.tsc:
        steps.append(Step("tsc", ["npx", "tsc", "--noEmit"]))
    related, filters = sorted(needs.vitest_related), sorted(needs.vitest_filters)
    if sum(len(x) + 1 for x in related + filters) > MAX_FILTER_CHARS:
        steps.append(Step("vitest-all", ["npm", "test"], detail="too many files to name, so every screen test"))
    else:
        if related:
            steps.append(Step("vitest-related", vitest_cmd("related", related, workers), detail=f"{len(related)} file(s) and what imports them"))
        if filters:
            steps.append(Step("vitest-folders-and-readers", vitest_cmd("run", filters, workers), detail=f"{len(filters)} folder(s) or file(s)"))
    if needs.py_all:
        steps.append(Step("python-all", ["npm", "run", "test:py"], detail="every back-end test"))
    elif needs.py_tests:
        steps.append(Step("python-tests", py_runner(sorted(needs.py_tests)), detail=f"{len(needs.py_tests)} test file(s)"))
    if names_before:
        steps.append(Step("test-names", names_compare_command(names_before)))
    return steps


# ---------------------------------------------------------------- output


class Out:
    """Write every line to the screen and, once there is a log, to the log file."""

    def __init__(self) -> None:
        self.handle = None

    def line(self, text: str = "") -> None:
        print(text, flush=True)
        if self.handle:
            self.handle.write(text + "\n")
            self.handle.flush()


def describe(plans: list[Plan], out: Out) -> None:
    for plan in plans:
        out.line(f"{plan.sha[:9]}  {plan.title}")
        out.line(f"     title says: {plan.declared or '(no kind word)'}   checked as: {plan.profile.upper()}")
        for reason in plan.reasons:
            out.line(f"     why: {reason}")
        for note in plan.notes:
            out.line(f"     note: {note}")


def describe_checks(needs: Needs, steps: list[Step], heavy: list[Step], out: Out, names_before: str | None) -> None:
    out.line("checks for the group")
    out.line("  at the same time: " + (", ".join(s.name for s in steps) or "none"))
    if needs.full:
        out.line("  then one at a time: the full set of land_lane.sh (type check, screen tests, back-end tests, build, focus, quick check)"
                 + "".join(f", {s.name}" for s in heavy))
    else:
        out.line("  then one at a time: " + (", ".join(s.name + (f" ({s.detail})" if s.detail else "") for s in heavy) or "none"))
    if names_before:
        out.line(f"  test names are compared with {names_before}")


def group_needs(plans: list[Plan]) -> Needs:
    total = Needs()
    for plan in plans:
        total.merge(plan.needs)
    return total


def merge_plans(before: list[Plan], after: list[Plan]) -> list[Plan]:
    """The heavier answer for each commit, by position (picks keep the order); the landed ones if the counts differ."""
    if len(before) != len(after):
        return after
    merged = []
    for pre, post in zip(before, after):
        pick = pre if pre.profile == "full" and post.profile != "full" else post
        needs = Needs()
        needs.merge(pre.needs)
        needs.merge(post.needs)
        merged.append(Plan(post.sha, post.title, post.declared, pick.profile, pick.reasons, needs, post.notes))
    return merged


# ---------------------------------------------------------------- the run


def land_lane(stage: str, label: str, base: str, logdir: Path, work: str, lognames: str) -> int:
    bash = shutil.which("bash") or "bash"
    git_bash = Path("C:/Program Files/Git/bin/bash.exe")
    if os.name == "nt" and git_bash.exists():
        bash = str(git_bash)
    env = dict(os.environ, LAND_STAGE=stage, LAND_LOG_NAME=lognames)
    cmd = [bash, (REPO / "scripts" / "land_lane.sh").as_posix(), label, base, Path(logdir).as_posix(), work]
    return subprocess.run(cmd, cwd=REPO, env=env).returncode


def preconditions(work: str, pairs: list[tuple[str, str]], dry: bool, out: Out) -> bool:
    problems = []
    here = git("rev-parse", "--abbrev-ref", "HEAD").strip()
    if here != work:
        hint = "it is on a detached commit" if here == "HEAD" else f"it is on {here}: add --work-branch {here}"
        problems.append(f"not on the working branch {work} ({hint})")
    if git("status", "--porcelain", "--untracked-files=no").strip():
        problems.append("the tree is not clean")
    for branch, base in pairs:
        if subprocess.run(["git", "-C", str(REPO), "merge-base", "--is-ancestor", base, branch], capture_output=True).returncode != 0:
            problems.append(f"{base} is not an ancestor of {branch}")
    for problem in problems:
        out.line(("WOULD REFUSE: " if dry else "REFUSED: ") + problem)
    return not problems


def failure_report(out: Out, step_name: str, log: str, pairs: list[tuple[str, str]], old_tip: str, new_tip: str) -> None:
    out.line(f"FAILED STEP: {step_name}")
    out.line(f"FULL LOG KEPT: {log}")
    out.line("Branches in this group: " + ", ".join(b for b, _ in pairs))
    out.line(f"They are landed as {old_tip[:9]}..{new_tip[:9]}. Nothing was reset or removed: you decide what to do next.")


def say_what_is_landed(out: Out, old_tip: str, logdir: Path) -> None:
    """The line every stop after the picking has begun ends with: what is already on the branch, and how to go on."""
    try:
        new_tip = git("rev-parse", "HEAD").strip()
    except QueueError:
        new_tip = "HEAD"
    if new_tip == old_tip:
        out.line("Nothing has landed yet. Nothing was reset or removed. After putting it right, run the queue again.")
        return
    out.line(
        f"Landed as {old_tip[:9]}..{new_tip[:9]}, checks not finished. Nothing was reset or removed. "
        f"After putting it right, run: python scripts/land_queue.py --log-dir {logdir} --already-landed {old_tip}"
    )


def summarize(out: Out, pairs, old_tip: str, new_tip: str, plans: list[Plan], results: list[Step], started: float, verdict: str) -> None:
    out.line("")
    out.line("== SUMMARY")
    out.line(f"landed: {len(plans)} commit(s) from {len(pairs)} branch(es): " + ", ".join(b for b, _ in pairs))
    kinds = {}
    for plan in plans:
        kinds[plan.profile] = kinds.get(plan.profile, 0) + 1
    out.line("kinds checked as: " + ", ".join(f"{k} x{v}" for k, v in sorted(kinds.items())))
    out.line(f"tip: {old_tip[:9]} -> {new_tip[:9]}")
    for step in results:
        state = "SKIPPED (" + step.skipped + ")" if step.skipped else ("PASS" if step.rc == 0 else f"FAIL (exit {step.rc})")
        out.line(f"  {step.name:28} {state:10} {step.seconds:6.0f}s")
    out.line(f"time: {time.monotonic() - started:.0f}s")
    out.line(verdict)


def run_group(args, pairs: list[tuple[str, str]]) -> int:
    started, out = time.monotonic(), Out()
    if not preconditions(args.work_branch, pairs, args.dry_run, out) and not args.dry_run:
        return 1
    before: list[Plan] = []
    for branch, base in pairs:
        for sha in git("rev-list", "--reverse", f"{base}..{branch}").split():
            before.append(classify(sha))
    if args.dry_run:
        describe(before, out)
        needs = group_needs(before)
        heavy = heavy_steps(needs, args.names_before, args.max_workers)
        describe_checks(needs, light_steps([p.sha for p in before], needs), heavy, out, args.names_before)
        out.line("(dry run: nothing was changed)")
        return 0
    logdir = Path(args.log_dir)
    logdir.mkdir(parents=True, exist_ok=True)
    stamp = time.strftime("%Y%m%d-%H%M%S")
    out.handle = open(logdir / f"land-queue-{stamp}.log", "w", encoding="utf-8")
    stepdir = logdir / f"land-queue-{stamp}-steps"
    stepdir.mkdir(exist_ok=True)
    out.line(f"== land queue: {len(pairs)} branch(es) onto {args.work_branch} at {time.ctime()}")
    describe(before, out)
    old_tip = git("rev-parse", "HEAD").strip()
    try:
        for index, (branch, base) in enumerate(pairs, 1):
            code = land_lane("pick", branch, base, logdir, args.work_branch, f"queue-{stamp}-pick{index}")
            if code != 0:
                out.line(f"STOPPED at {branch}: land_lane.sh exited {code}. See {logdir / f'land-queue-{stamp}-pick{index}.log'}")
                if code == 2:
                    out.line("The cherry-pick is left open. Resolve it by hand and continue it. Then run the checks for what landed with:")
                    out.line(f"  python scripts/land_queue.py --log-dir {logdir} --already-landed {old_tip}")
                    out.line("Not landed yet: " + (", ".join(b for b, _ in pairs[index:]) or "nothing else"))
                else:
                    say_what_is_landed(out, old_tip, logdir)
                    out.line("Not landed yet: " + ", ".join(b for b, _ in pairs[index - 1:]))
                return code if code in (1, 2) else 1
        return finish_group(args, pairs, before, old_tip, stamp, logdir, stepdir, out, started)
    except QueueError as exc:
        out.line(f"REFUSED: {exc}")
        say_what_is_landed(out, old_tip, logdir)
        return 1
    except Exception:
        say_what_is_landed(out, old_tip, logdir)
        raise


def finish_group(args, pairs, before, old_tip, stamp, logdir, stepdir, out, started) -> int:
    _text_cache.clear()
    all_docs = bool(before) and all(p.profile == "docs" for p in before)
    if not all_docs and not args.already_landed:
        label = f"the queue ({', '.join(b for b, _ in pairs)})"
        if land_lane("regen", label, "-", logdir, args.work_branch, f"queue-{stamp}-regen") != 0:
            out.line("STOPPED: the back-end method list could not be regenerated")
            say_what_is_landed(out, old_tip, logdir)
            return 1
    new_tip = git("rev-parse", "HEAD").strip()
    landed = git("rev-list", "--reverse", f"{old_tip}..{new_tip}").split()
    regen = [s for s in landed if git("log", "-1", "--format=%s", s).startswith(REGEN_TITLE)]
    after = [classify(s) for s in landed if s not in regen]
    plans = merge_plans(before, after) if not args.already_landed else after
    if regen:
        plans.append(full_plan(regen[0], REGEN_TITLE, "", "the picked commits changed the back-end method list, so this is not light"))
    needs = group_needs(plans)
    out.line("== classification after landing")
    describe(plans, out)
    lights = light_steps([s for s in landed if s not in regen], needs)
    heavy = heavy_steps(needs, args.names_before, args.max_workers)
    describe_checks(needs, lights, heavy, out, args.names_before)
    results: list[Step] = []
    out.line(f"== {len(lights)} quick checks, side by side ({time.strftime('%H:%M:%S')})")
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        results += list(pool.map(lambda s: run_step(s, stepdir), lights))
    failed = [s for s in results if s.rc != 0]
    if failed:
        results.append(Step("the slower checks", skipped="not run: a quick check failed first"))
    else:
        for step in heavy:
            out.line(f"== {step.name} ({time.strftime('%H:%M:%S')})")
            results.append(run_step(step, stepdir))
            if results[-1].rc != 0:
                failed = [results[-1]]
                break
    if not failed and needs.full:
        gates_log = logdir / f"land-queue-{stamp}-gates.log"
        started_gates = time.monotonic()
        out.line(f"== the full set of land_lane.sh ({time.strftime('%H:%M:%S')}); its steps are logged in {gates_log.with_suffix('')}-steps")
        code = land_lane("gates", f"the queue ({', '.join(b for b, _ in pairs)})", "-", logdir, args.work_branch, f"queue-{stamp}-gates")
        gate = Step("full-set (land_lane.sh gates)", rc=code, seconds=time.monotonic() - started_gates, log=str(gates_log))
        results.append(gate)
        failed = [gate] if code != 0 else []
        if code != 0:
            text = gates_log.read_text(encoding="utf-8", errors="replace") if gates_log.exists() else ""
            kept = re.findall(r"FULL LOG KEPT: (.*)", text)
            failed[0].log = kept[-1] if kept else str(gates_log)
            failed[0].name = "full-set: " + ", ".join(re.findall(r"^(\w+) FAIL", text, re.M) or ["see the log"])
    for step in failed:
        out.line(f"--- last lines of {step.name}")
        for line in Path(step.log).read_text(encoding="utf-8", errors="replace").splitlines()[-15:] if Path(step.log).exists() else []:
            out.line("    " + line)
        failure_report(out, step.name, step.log, pairs, old_tip, new_tip)
    summarize(out, pairs, old_tip, new_tip, plans, results, started, "RESULT: LANDED" if not failed else "RESULT: CHECK FAILED, see above")
    return 3 if failed else 0


def run_py_tests(paths: list[str]) -> int:
    """The mode the queue calls itself in: the back-end test files named, set up as scripts/run_python_tests.py does."""
    sys.path.insert(0, str(REPO))
    sys.path.insert(0, str(REPO / "py_modules"))
    if "pwd" not in sys.modules:
        import types

        stub = types.ModuleType("pwd")
        stub.getpwuid = lambda _uid: types.SimpleNamespace(pw_dir="/tmp")
        sys.modules["pwd"] = stub
    loader, suite = unittest.TestLoader(), unittest.TestSuite()
    for path in paths:
        suite.addTests(loader.discover(str(REPO / "tests"), pattern=posixpath.basename(path)))
    return 0 if unittest.TextTestRunner(verbosity=2).run(suite).wasSuccessful() else 1


class Parser(argparse.ArgumentParser):
    def error(self, message):  # exit 1, because 2 means a conflict here
        self.print_usage(sys.stderr)
        sys.stderr.write(f"land_queue.py: {message}\n")
        sys.exit(1)


def main(argv: list[str]) -> int:
    if argv and argv[0] == "--run-py-tests":
        return run_py_tests(argv[1:])
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    parser = Parser(description="Land branches as one group and pick the checks by the kind of change.")
    parser.add_argument("pairs", nargs="*", help="branch base [branch base ...]")
    parser.add_argument("--log-dir", help="where the logs go (required unless --dry-run)")
    parser.add_argument("--work-branch", default="experimental")
    parser.add_argument("--dry-run", action="store_true", help="print kinds and checks; change nothing")
    parser.add_argument("--names-before", metavar="DIR", help="compare test names with the list saved in DIR (needs scripts/test_names.py)")
    parser.add_argument("--already-landed", metavar="OLD_TIP", help="skip the picking: check OLD_TIP..HEAD, after a conflict was resolved by hand")
    parser.add_argument("--max-workers", type=int, help="limit the workers of each screen test run")
    args = parser.parse_args(argv)
    if len(args.pairs) % 2 or (not args.pairs and not args.already_landed):
        parser.error("give pairs of: branch base")
    if not args.dry_run and not args.log_dir:
        parser.error("--log-dir is required")
    if args.names_before and not (REPO / "scripts" / "test_names.py").exists():
        parser.error("--names-before needs scripts/test_names.py, which is not in this checkout yet")
    pairs = list(zip(args.pairs[0::2], args.pairs[1::2]))
    try:
        if args.already_landed:
            return resume(args, pairs)
        return run_group(args, pairs)
    except QueueError as exc:
        print(f"REFUSED: {exc}")
        return 1


def resume(args, pairs) -> int:
    """Run only the checks for commits already on the working branch (after a hand-resolved conflict)."""
    out = Out()
    if not preconditions(args.work_branch, [], args.dry_run, out) and not args.dry_run:
        return 1
    if args.dry_run:  # no log folder is needed: nothing is written
        landed = git("rev-list", "--reverse", f"{args.already_landed}..HEAD").split()
        plans = [classify(sha) for sha in landed]
        describe(plans, out)
        needs = group_needs(plans)
        heavy = heavy_steps(needs, args.names_before, args.max_workers)
        describe_checks(needs, light_steps(landed, needs), heavy, out, args.names_before)
        out.line("(dry run: nothing was changed)")
        return 0
    logdir = Path(args.log_dir)
    logdir.mkdir(parents=True, exist_ok=True)
    stamp = time.strftime("%Y%m%d-%H%M%S")
    out.handle = open(logdir / f"land-queue-{stamp}.log", "w", encoding="utf-8")
    stepdir = logdir / f"land-queue-{stamp}-steps"
    stepdir.mkdir(exist_ok=True)
    return finish_group(args, pairs or [("(landed by hand)", "")], [], args.already_landed, stamp, logdir, stepdir, out, time.monotonic())


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
