"""Title: Landing queue tests

Purpose: Prove scripts/land_queue.py picks its checks by what a commit really changed, and never lets a
    real code change through on light checks. Each case builds a small throwaway git repo with copies of the
    real queue, land_lane.sh and the two proof scripts (comment_only_check.py, check_move_commit.py), stand-in
    quick checks, and stand-in `npx` and `npm` that only write down what they were asked to run. Every
    "stays light" case has a "goes to the full set" twin where one thing is made wrong on purpose: a changed
    character of code in a Comments commit, a .ts file in a Docs commit, app code in a Tests commit.
Used for: scripts/land_queue.py and the step names scripts/land_lane.sh now takes (LAND_STAGE).
Solves: A queue that trusts a commit title would let a code change through on a one-minute check.
Does not: Run the real type check, screen tests or build, or touch the real repository. The quick checks are
    stand-ins (they can be told to fail), so what is proved is which checks the queue chose and how it reports.
"""

import os
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

REPO = Path(__file__).resolve().parent.parent
SCRIPTS = REPO / "scripts"
GIT_BASH = Path("C:/Program Files/Git/bin/bash.exe")
BASH = str(GIT_BASH) if GIT_BASH.exists() else (shutil.which("bash") or "bash")

STUB_PY = "import os, sys\nsys.exit(1 if '{name}' in os.environ.get('FAKE_FAIL', '').split(',') else 0)\n"
SHIM_PY = (
    "import os, sys\n"
    "line = ' '.join(sys.argv[1:])\n"
    "open(os.environ['FAKE_LOG'], 'a').write(line + '\\n')\n"
    "sys.exit(1 if any(t and t in line for t in os.environ.get('FAKE_FAIL', '').split(',')) else 0)\n"
)

FILES = {
    "README.md": "# Readme\n",
    "docs/note.md": "# Note\n\nText.\n",
    "docs/other.md": "# Other\n\nSee [the note](note.md).\n",
    "src/a.ts": "// says what a is\nexport const a = 1;\n",
    "src/a.test.ts": "export const t = 1;\n",
    "src/features/x/b.ts": "export const b = 2;\n",
    "src/features/x/b.test.ts": "export const tb = 2;\n",
    "src/test-harness/h.ts": "export const h = 3;\n",
    "src/types/rpcMethods.ts": "export const methods = [];\n",
    "py_modules/backend/svc.py": '"""Service."""\n\n\ndef run():\n    # keep this\n    return 1\n',
    "tests/test_svc.py": "import unittest\n\n\nclass T(unittest.TestCase):\n    def test_a(self):\n        self.assertTrue(True)\n",
    "scripts/run.sh": "#!/bin/sh\n# says what this does\necho hi\n",
    "packages/bonsai-mcp/scripts/generate-architecture.mjs": "process.exit(0);\n",
    "scripts/check-focus-patterns.mjs": "process.exit(0);\n",
}


def link_dir(link: Path, target: Path) -> bool:
    """A link to a folder: a symbolic link, or a junction on Windows. False if neither can be made."""
    try:
        os.symlink(target, link, target_is_directory=True)
        return True
    except (OSError, NotImplementedError):
        done = subprocess.run(["cmd", "/c", "mklink", "/J", str(link), str(target)], capture_output=True) if os.name == "nt" else None
        return bool(done and done.returncode == 0)


def unlink_dir(link: Path) -> None:
    """Remove a link without touching what it points at."""
    try:
        if link.is_symlink():
            link.unlink()
        elif link.exists():
            os.rmdir(link)
    except OSError:
        pass


class Sandbox:
    """A throwaway repo on the branch `experimental`, with the queue's own scripts copied in."""

    def __init__(self, extra: dict[str, str] | None = None):
        self.root = Path(tempfile.mkdtemp(prefix="landqueue-"))
        self.logs = self.root.parent / (self.root.name + "-logs")
        self.logs.mkdir()
        self.fake_log = self.logs / "calls.txt"
        self.git("init", "-q", "-b", "experimental", ".")
        for key, value in (("user.email", "t@example.com"), ("user.name", "t"), ("core.autocrlf", "false")):
            self.git("config", key, value)
        for name in ("land_queue.py", "land_lane.sh", "comment_only_check.py", "check_move_commit.py", "move_tools_config.json", "strip_ts_comments.mjs"):
            shutil.copy(SCRIPTS / name, self.write_dir("scripts") / name)
        for name in ("docs_toc", "closed_rows_check", "ratchet", "check_headers", "growth_limit", "verify"):
            self.write(f"scripts/{name}.py", STUB_PY.format(name=name))
        for rel, text in {**FILES, **(extra or {})}.items():
            self.write(rel, text)
        self.has_node_modules = link_dir(self.root / "node_modules", REPO / "node_modules")
        self.fakebin = self.logs / "bin"
        self.fakebin.mkdir()
        (self.fakebin / "shim.py").write_text(SHIM_PY)
        py = Path(sys.executable).as_posix()
        for tool in ("npx", "npm"):
            (self.fakebin / tool).write_text(f'#!/bin/sh\nexec "{py}" "$(dirname "$0")/shim.py" {tool} "$@"\n', newline="\n")
            (self.fakebin / f"{tool}.cmd").write_text(f'@"{sys.executable}" "%~dp0shim.py" {tool} %*\n')
            os.chmod(self.fakebin / tool, 0o755)
        self.commit("start")

    def write_dir(self, rel: str) -> Path:
        path = self.root / rel
        path.mkdir(parents=True, exist_ok=True)
        return path

    def git(self, *args: str, check: bool = True) -> str:
        done = subprocess.run(["git", "-C", str(self.root), *args], capture_output=True, text=True, encoding="utf-8")
        if check:
            assert done.returncode == 0, f"git {' '.join(args)}: {done.stderr}"
        return done.stdout.strip()

    def write(self, rel: str, text: str) -> None:
        (self.root / rel).parent.mkdir(parents=True, exist_ok=True)
        with open(self.root / rel, "w", encoding="utf-8", newline="\n") as handle:
            handle.write(text)

    def read(self, rel: str) -> str:
        with open(self.root / rel, encoding="utf-8", newline="") as handle:
            return handle.read()

    def edit(self, rel: str, old: str, new: str) -> None:
        before = self.read(rel)
        self.assertion_free_check(old in before, f"{old!r} is not in {rel}")
        self.write(rel, before.replace(old, new))

    @staticmethod
    def assertion_free_check(ok: bool, message: str) -> None:
        if not ok:
            raise AssertionError(message)

    def commit(self, message: str) -> str:
        self.git("add", "-A", "--", ".", ":!node_modules")
        self.git("commit", "-q", "--allow-empty", "-m", message)
        return self.git("rev-parse", "HEAD")

    def branch(self, name: str, *commits) -> tuple[str, str]:
        """Make `name` from the working branch with these (message, edit-function) commits; return (name, base)."""
        base = self.git("rev-parse", "HEAD")
        self.git("checkout", "-q", "-b", name)
        for message, edit in commits:
            edit(self)
            self.commit(message)
        self.git("checkout", "-q", "experimental")
        return name, base

    def env(self, fail: str = "") -> dict:
        return dict(os.environ, PATH=str(self.fakebin) + os.pathsep + os.environ["PATH"], FAKE_LOG=str(self.fake_log), FAKE_FAIL=fail)

    def queue(self, *args: str, fail: str = "") -> tuple[int, str]:
        done = subprocess.run(
            [sys.executable, str(self.root / "scripts" / "land_queue.py"), *args],
            cwd=self.root, env=self.env(fail), capture_output=True, text=True, encoding="utf-8", errors="replace",
        )
        return done.returncode, done.stdout + done.stderr

    def land(self, *pairs: tuple[str, str], fail: str = "", extra: tuple = ()) -> tuple[int, str]:
        flat = [x for pair in pairs for x in pair]
        return self.queue("--log-dir", str(self.logs), *extra, *flat, fail=fail)

    def calls(self) -> list[str]:
        return self.fake_log.read_text().splitlines() if self.fake_log.exists() else []

    def cleanup(self) -> None:
        unlink_dir(self.root / "node_modules")

        def unlock(func, path, _info):
            os.chmod(path, 0o700)
            func(path)

        for folder in (self.root, self.logs):
            shutil.rmtree(folder, onerror=unlock)


def docs_edit(box: Sandbox) -> None:
    box.edit("docs/note.md", "Text.", "Better text.")


class QueueTestCase(unittest.TestCase):
    extra: dict[str, str] | None = None

    def setUp(self):
        self.box = Sandbox(self.extra)
        self.addCleanup(self.box.cleanup)

    def dry(self, *pairs):
        code, out = self.box.queue("--dry-run", *[x for pair in pairs for x in pair])
        self.assertEqual(code, 0, out)
        return out

    def checked_as(self, out: str, expected: str) -> None:
        self.assertIn(f"checked as: {expected}", out)

    def summary(self, out: str) -> str:
        return out[out.rindex("== SUMMARY"):]


class KindTests(QueueTestCase):
    def test_a_docs_commit_is_light_and_runs_no_type_check_or_tests(self):
        pair = self.box.branch("b-docs", ("Docs: better note text", docs_edit))
        out = self.dry(pair)
        self.checked_as(out, "DOCS")
        self.assertIn("docs-toc, ratchet", out)
        self.assertNotIn("tsc", out)
        self.assertNotIn("full set of land_lane", out)

    def test_a_docs_commit_that_also_touches_a_ts_file_goes_to_the_full_set(self):
        def both(box):
            docs_edit(box)
            box.edit("src/features/x/b.ts", "2", "9")

        out = self.dry(self.box.branch("b-lie", ("Docs: just the note", both)))
        self.checked_as(out, "FULL")
        self.assertIn("src/features/x/b.ts is not a document", out)
        self.assertIn("full set of land_lane", out)

    def test_a_docs_commit_with_a_markdown_file_in_the_code_folders_goes_to_the_full_set(self):
        out = self.dry(self.box.branch("b-md", ("Docs: a note in src", lambda b: b.write("src/notes.md", "# n\n"))))
        self.checked_as(out, "FULL")

    def test_a_title_with_no_known_word_gets_the_full_set(self):
        out = self.dry(self.box.branch("b-plain", ("Fix something", docs_edit)))
        self.checked_as(out, "FULL")
        self.assertIn("no known first word", out)

    def test_change_remove_and_share_always_get_the_full_set(self):
        for word in ("Change", "Remove", "Share"):
            out = self.dry(self.box.branch(f"b-{word}", (f"{word}: something", docs_edit)))
            self.checked_as(out, "FULL")

    def test_a_comments_commit_that_changes_only_a_comment_is_light(self):
        out = self.dry(self.box.branch("b-c", ("Comments: say why", lambda b: b.edit("py_modules/backend/svc.py", "# keep this", "# keep this, because the ring sticks"))))
        self.checked_as(out, "COMMENTS")
        self.assertIn("headers", out)
        self.assertNotIn("tsc", out)

    def test_a_comments_commit_that_changes_one_character_of_code_goes_to_the_full_set(self):
        out = self.dry(self.box.branch("b-c1", ("Comments: say why", lambda b: b.edit("py_modules/backend/svc.py", "return 1", "return 2"))))
        self.checked_as(out, "FULL")
        self.assertIn("code differs once comments are removed", out)

    def test_a_comments_commit_in_a_shell_file_goes_to_the_full_set(self):
        out = self.dry(self.box.branch("b-sh", ("Comments: explain", lambda b: b.edit("scripts/run.sh", "says what this does", "says more"))))
        self.checked_as(out, "FULL")
        self.assertIn("NOT CHECKED", out)

    def test_a_comments_commit_that_removes_a_comment_a_tool_reads_goes_to_the_full_set(self):
        extra = {"py_modules/backend/dyn.py": "x = 1  # type: int\n"}
        box = Sandbox(extra)
        self.addCleanup(box.cleanup)
        out = box.queue("--dry-run", *box.branch("b-t", ("Comments: tidy", lambda b: b.edit("py_modules/backend/dyn.py", "  # type: int", "")))) [1]
        self.assertIn("checked as: FULL", out)
        self.assertIn("a comment a tool reads", out)

    def test_a_comments_commit_in_a_script_that_reads_its_docstring_goes_to_the_full_set(self):
        extra = {"py_modules/backend/cli.py": '"""Help text."""\nimport argparse\nargparse.ArgumentParser(description=__doc__)\n'}
        box = Sandbox(extra)
        self.addCleanup(box.cleanup)
        out = box.queue("--dry-run", *box.branch("b-d", ("Comments: reword", lambda b: b.edit("py_modules/backend/cli.py", "Help text.", "Better help text."))))[1]
        self.assertIn("checked as: FULL", out)
        self.assertIn("reads its own docstring", out)

    @unittest.skipUnless(shutil.which("node"), "needs node")
    def test_a_typescript_comments_commit_is_light_and_a_code_change_in_one_is_not(self):
        if not self.box.has_node_modules:
            self.skipTest("no link to node_modules could be made")
        out = self.dry(self.box.branch("b-ts", ("Comments: say more", lambda b: b.edit("src/a.ts", "says what a is", "says what a is and why"))))
        self.checked_as(out, "COMMENTS")
        self.assertIn("tsc", out)
        out = self.dry(self.box.branch("b-ts2", ("Comments: say more", lambda b: b.edit("src/a.ts", "= 1", "= 2"))))
        self.checked_as(out, "FULL")

    def test_a_tests_commit_that_touches_only_tests_is_light(self):
        def edit(box):
            box.edit("src/features/x/b.test.ts", "= 2", "= 3")
            box.edit("tests/test_svc.py", "assertTrue(True)", "assertEqual(1, 1)")

        out = self.dry(self.box.branch("b-t", ("Tests: pin it", edit)))
        self.checked_as(out, "TESTS")
        self.assertIn("tsc", out)
        self.assertIn("vitest-related", out)
        self.assertIn("python-tests", out)

    def test_a_tests_commit_that_touches_app_code_goes_to_the_full_set(self):
        def edit(box):
            box.edit("src/features/x/b.test.ts", "= 2", "= 3")
            box.edit("src/features/x/b.ts", "= 2", "= 4")

        out = self.dry(self.box.branch("b-tc", ("Tests: pin it", edit)))
        self.checked_as(out, "FULL")
        self.assertIn("src/features/x/b.ts is not a test file", out)

    def test_a_move_commit_that_only_moves_is_light_and_one_that_also_edits_is_not(self):
        def move(box):
            box.git("mv", "src/features/x/b.ts", "src/features/y_b.ts")
            box.edit("src/features/x/b.test.ts", "export const tb = 2;", "export const tb = 2;")

        out = self.dry(self.box.branch("b-m", ("Move: b to its folder", move)))
        self.checked_as(out, "MOVE")
        self.assertIn("check_move_commit.py passed", out)

        def move_and_edit(box):
            box.git("mv", "src/a.ts", "src/features/a.ts")
            box.edit("src/features/a.ts", "= 1", "= 5")

        out = self.dry(self.box.branch("b-m2", ("Move: a too", move_and_edit)))
        self.checked_as(out, "FULL")
        self.assertIn("check_move_commit.py did not pass", out)

    def test_a_move_with_no_rename_goes_to_the_full_set(self):
        out = self.dry(self.box.branch("b-m3", ("Move: nothing moved", docs_edit)))
        self.checked_as(out, "FULL")

    def test_a_group_with_one_full_commit_is_full_for_everyone(self):
        docs = self.box.branch("b-d", ("Docs: better note text", docs_edit))
        code = self.box.branch("b-code", ("Change: new value", lambda b: b.edit("src/features/x/b.ts", "= 2", "= 7")))
        out = self.dry(docs, code)
        self.assertIn("checked as: DOCS", out)
        self.assertIn("checked as: FULL", out)
        self.assertIn("full set of land_lane", out)

    def test_dry_run_changes_nothing(self):
        pair = self.box.branch("b-dr", ("Docs: better note text", docs_edit))
        tip, status = self.box.git("rev-parse", "HEAD"), self.box.git("status", "--porcelain", "--untracked-files=no")
        self.dry(pair)
        self.assertEqual(self.box.git("rev-parse", "HEAD"), tip)
        self.assertEqual(self.box.git("status", "--porcelain", "--untracked-files=no"), status)
        self.assertEqual(list(self.box.logs.glob("land-queue-*")), [])
        self.assertEqual(self.box.calls(), [])


class ReaderTests(QueueTestCase):
    extra = {
        "tests/fixtures/sample.json": '{"text": "a saved reply that mentions docs/note.md"}',
        "tests/test_reads_note.py": (
            "import unittest\nfrom pathlib import Path\n\nROOT = Path(__file__).resolve().parent.parent\n\n\n"
            "class T(unittest.TestCase):\n    def test_note(self):\n        text = (ROOT / 'docs' / 'note.md').read_text()\n        self.assertIn('Text', text)\n"
        ),
        "tests/test_mentions_other.py": (
            '"""Mentions docs/other.md only in this docstring."""\nimport unittest\n\n\nclass T(unittest.TestCase):\n    def test_x(self):\n        # docs/other.md is only named in a comment\n        self.assertTrue(True)\n'
        ),
    }

    def test_a_test_that_reads_a_changed_document_is_run_and_one_that_only_mentions_it_is_not(self):
        out = self.dry(self.box.branch("b-r", ("Docs: better note text", docs_edit)))
        self.assertIn("python-tests (1 test file(s))", out)
        self.assertNotIn("python-all", out)  # a data file that only mentions the note is not a reader
        out = self.dry(self.box.branch("b-r2", ("Docs: other", lambda b: b.edit("docs/other.md", "# Other", "# Other doc"))))
        self.assertNotIn("python-tests", out)

    def test_the_named_test_really_runs_in_a_landing_and_a_broken_one_fails_the_group(self):
        pair = self.box.branch("b-r3", ("Docs: break what the test wants", lambda b: b.edit("docs/note.md", "Text.", "Words.")))
        code, out = self.box.land(pair)
        self.assertEqual(code, 3, out)
        self.assertIn("FAILED STEP: python-tests", out)
        self.assertIn("b-r3", out.split("FAILED STEP")[1])

    def test_a_deleted_document_that_a_test_reads_is_run_too(self):
        out = self.dry(self.box.branch("b-r4", ("Docs: remove the note", lambda b: b.git("rm", "-q", "docs/note.md"))))
        self.assertIn("python-tests", out)


class LandingTests(QueueTestCase):
    def test_a_docs_branch_lands_with_light_checks_and_a_readable_summary(self):
        pair = self.box.branch("b-docs", ("Docs: better note text", docs_edit))
        old_tip = self.box.git("rev-parse", "--short", "HEAD")
        code, out = self.box.land(pair)
        self.assertEqual(code, 0, out)
        self.assertIn("Better text.", self.box.read("docs/note.md"))
        summary = self.summary(out)
        self.assertIn("landed: 1 commit(s) from 1 branch(es): b-docs", summary)
        self.assertIn(old_tip, summary)
        for name in ("docs-toc", "ratchet", "links"):
            self.assertRegex(summary, rf"{name}\s+PASS")
        self.assertTrue(summary.rstrip().endswith("RESULT: LANDED"))
        self.assertEqual(self.box.calls(), [])  # no type check, no test, no build
        group_log = next(self.box.logs.glob("land-queue-????????-??????.log"))
        self.assertEqual(self.summary(group_log.read_text(encoding="utf-8")), summary)

    def test_several_comment_branches_land_as_one_group_and_check_once(self):
        pairs = [
            self.box.branch("c1", ("Comments: one", lambda b: b.edit("py_modules/backend/svc.py", "# keep this", "# keep this one"))),
            self.box.branch("c2", ("Comments: two", lambda b: b.edit("py_modules/backend/svc.py", '"""Service."""', '"""Service for the plugin."""'))),
            self.box.branch("c3", ("Comments: three", lambda b: b.edit("src/a.ts", "says what a is", "says what a is, plainly"))) if self.box.has_node_modules else
            self.box.branch("c3", ("Comments: three", lambda b: b.edit("py_modules/backend/svc.py", "keep this one", "keep this one, really"))),
        ]
        code, out = self.box.land(*pairs)
        self.assertEqual(code, 0, out)
        summary = self.summary(out)
        self.assertIn("3 commit(s) from 3 branch(es)", summary)
        self.assertEqual(summary.count("ratchet"), 1)
        self.assertEqual(self.box.git("log", "--format=%s", "-3").splitlines()[::-1], ["Comments: one", "Comments: two", "Comments: three"])
        self.assertNotIn("npm test", self.box.calls())
        self.assertNotIn("npm run test:py", self.box.calls())

    def test_a_real_code_change_runs_the_whole_set_of_land_lane(self):
        pair = self.box.branch("b-code", ("Change: new value", lambda b: b.edit("src/features/x/b.ts", "= 2", "= 7")))
        code, out = self.box.land(pair)
        self.assertEqual(code, 0, out)
        calls = self.box.calls()
        for expected in ("npx tsc --noEmit", "npm test", "npm run test:py", "npm run build"):
            self.assertIn(expected, calls)
        self.assertRegex(self.summary(out), r"full-set \(land_lane.sh gates\)\s+PASS")

    def test_a_mixed_group_runs_the_whole_set_once(self):
        docs = self.box.branch("b-d", ("Docs: better note text", docs_edit))
        code_pair = self.box.branch("b-code", ("Change: new value", lambda b: b.edit("src/features/x/b.ts", "= 2", "= 7")))
        code, out = self.box.land(docs, code_pair)
        self.assertEqual(code, 0, out)
        self.assertEqual(self.box.calls().count("npm test"), 1)

    def test_a_light_group_that_regenerates_the_method_list_is_treated_as_full(self):
        box = self.box
        box.write("packages/bonsai-mcp/scripts/generate-architecture.mjs", "import fs from 'node:fs';\nfs.writeFileSync('src/types/rpcMethods.ts', 'export const methods = [1];\\n');\n")
        box.commit("generator changes the file")
        pair = box.branch("b-t", ("Tests: pin it", lambda b: b.edit("src/features/x/b.test.ts", "= 2", "= 3")))
        code, out = box.land(pair)
        self.assertEqual(code, 0, out)
        self.assertIn("full-set", self.summary(out))

    def test_a_failed_check_says_which_step_keeps_the_log_names_the_branches_and_resets_nothing(self):
        pair = self.box.branch("b-docs", ("Docs: better note text", docs_edit))
        code, out = self.box.land(pair, fail="ratchet")
        self.assertEqual(code, 3, out)
        self.assertIn("FAILED STEP: ratchet", out)
        self.assertIn("Branches in this group: b-docs", out)
        log_line = re.search(r"FULL LOG KEPT: (.*)", out).group(1)
        self.assertTrue(Path(log_line).exists())
        self.assertIn("Better text.", self.box.read("docs/note.md"))  # still landed
        self.assertRegex(self.summary(out), r"ratchet\s+FAIL")
        self.assertIn("not run: a quick check failed first", out)

    def test_a_failed_type_check_stops_before_the_tests(self):
        pair = self.box.branch("b-t", ("Tests: pin it", lambda b: b.edit("src/features/x/b.test.ts", "= 2", "= 3")))
        code, out = self.box.land(pair, fail="tsc")
        self.assertEqual(code, 3, out)
        self.assertIn("FAILED STEP: tsc", out)
        self.assertFalse(any("vitest" in c for c in self.box.calls()))

    def test_a_failed_gate_of_the_full_set_names_the_gate(self):
        pair = self.box.branch("b-code", ("Change: new value", lambda b: b.edit("src/features/x/b.ts", "= 2", "= 7")))
        code, out = self.box.land(pair, fail="npm run build")
        self.assertEqual(code, 3, out)
        self.assertIn("FAILED STEP: full-set: BUILD", out)

    def test_light_checks_never_run_beside_each_other_with_the_type_check(self):
        pair = self.box.branch("b-t", ("Tests: pin it", lambda b: b.edit("src/features/x/b.test.ts", "= 2", "= 3")))
        code, out = self.box.land(pair)
        self.assertEqual(code, 0, out)
        order = [c.split()[1] for c in self.box.calls()]
        self.assertEqual(order, ["tsc", "vitest", "vitest"])  # one after the other, the type check first

    def test_a_real_conflict_stops_with_the_pick_open_and_says_how_to_go_on(self):
        a = self.box.branch("b-a", ("Docs: one way", docs_edit))
        b = self.box.branch("b-b", ("Docs: another way", lambda x: x.edit("docs/note.md", "Text.", "Other text.")))
        code, out = self.box.land(a, b)
        self.assertEqual(code, 2, out)
        self.assertTrue((self.box.root / ".git" / "CHERRY_PICK_HEAD").exists())
        self.assertIn("--already-landed", out)
        self.assertIn("The cherry-pick is left open", out)
        self.assertEqual(self.box.calls(), [])
        # after the person resolves it by hand, the checks run for what landed
        self.box.write("docs/note.md", "# Note\n\nBetter text.\nOther text.\n")
        self.box.git("add", "docs/note.md")
        subprocess.run(["git", "-C", str(self.box.root), "-c", "core.editor=true", "cherry-pick", "--continue"], capture_output=True, check=True)
        old_tip = re.search(r"--already-landed (\S+)", out).group(1)
        code, out = self.box.queue("--log-dir", str(self.box.logs), "--already-landed", old_tip)
        self.assertEqual(code, 0, out)
        self.assertIn("2 commit(s)", out)

    def test_a_new_broken_link_fails_the_group_but_an_old_one_does_not(self):
        extra = {"docs/old.md": "# Old\n\nSee [gone](gone.md).\n"}
        box = Sandbox(extra)
        self.addCleanup(box.cleanup)
        ok = box.branch("b-ok", ("Docs: touch the old file", lambda b: b.edit("docs/old.md", "# Old", "# Old file")))
        code, out = box.land(ok)  # the link to gone.md sits on a line the commit did not add
        self.assertEqual(code, 0, out)
        bad = box.branch("b-bad", ("Docs: a new link", lambda b: b.edit("docs/note.md", "Text.", "See [x](nowhere.md) and [y](other.md).")))
        code, out = box.land(bad)
        self.assertEqual(code, 3, out)
        self.assertIn("FAILED STEP: links", out)
        self.assertIn("nowhere.md", out)
        self.assertNotIn("other.md opens nothing", out)

    def test_removing_a_file_that_a_document_links_to_fails_the_group(self):
        pair = self.box.branch("b-rm", ("Docs: remove the note", lambda b: b.git("rm", "-q", "docs/note.md")))
        code, out = self.box.land(pair)
        self.assertEqual(code, 3, out)
        self.assertIn("docs/other.md: link to note.md", out)

    def test_a_link_inside_a_code_fence_is_not_counted(self):
        text = "# Other\n\n```\nsee [x](nowhere.md)\n```\n\nand `[y](nowhere2.md)` inline\n"
        pair = self.box.branch("b-f", ("Docs: examples", lambda b: b.write("docs/other.md", text)))
        code, out = self.box.land(pair)
        self.assertEqual(code, 0, out)


class PreconditionTests(QueueTestCase):
    def test_a_dirty_tree_is_refused(self):
        pair = self.box.branch("b-docs", ("Docs: better note text", docs_edit))
        self.box.write("docs/other.md", "changed by hand\n")
        code, out = self.box.land(pair)
        self.assertEqual(code, 1, out)
        self.assertIn("the tree is not clean", out)

    def test_the_wrong_branch_is_refused(self):
        pair = self.box.branch("b-docs", ("Docs: better note text", docs_edit))
        self.box.git("checkout", "-q", "-b", "elsewhere")
        code, out = self.box.land(pair)
        self.assertEqual(code, 1, out)
        self.assertIn("not on the working branch", out)
        self.assertIn("add --work-branch elsewhere", out)

    def test_a_base_that_is_not_an_ancestor_is_refused(self):
        name, _ = self.box.branch("b-docs", ("Docs: better note text", docs_edit))
        self.box.git("checkout", "-q", "-b", "side")
        self.box.write("docs/other.md", "# Other\n")
        side_tip = self.box.commit("something on a side branch")
        self.box.git("checkout", "-q", "experimental")
        code, out = self.box.land((name, side_tip))
        self.assertEqual(code, 1, out)
        self.assertIn("is not an ancestor", out)

    def test_an_odd_number_of_arguments_is_refused_with_exit_1(self):
        code, out = self.box.queue("--dry-run", "only-a-branch")
        self.assertEqual(code, 1, out)

    def test_the_test_name_option_is_refused_while_its_script_is_missing(self):
        pair = self.box.branch("b-docs", ("Docs: better note text", docs_edit))
        code, out = self.box.land(pair, extra=("--names-before", str(self.box.logs)))
        self.assertEqual(code, 1, out)
        self.assertIn("scripts/test_names.py", out)

    def test_the_test_name_option_runs_the_comparison_when_the_script_exists(self):
        self.box.write("scripts/test_names.py", "import sys\nopen(sys.argv[2] + '/compared.txt', 'w').write(' '.join(sys.argv[1:]))\n")
        self.box.commit("test_names arrives")
        pair = self.box.branch("b-t", ("Tests: pin it", lambda b: b.edit("tests/test_svc.py", "assertTrue(True)", "assertEqual(1, 1)")))
        code, out = self.box.land(pair, extra=("--names-before", str(self.box.logs)))
        self.assertEqual(code, 0, out)
        self.assertIn("compare", (self.box.logs / "compared.txt").read_text())
        self.assertRegex(self.summary(out), r"test-names\s+PASS")


class CommentReaderTests(QueueTestCase):
    extra = {
        "py_modules/backend/longfolder/mod.py": "# keep this note\nVALUE = 1\n",
        "tests/test_reads_mod.py": (
            "import unittest\nfrom pathlib import Path\n\nROOT = Path(__file__).resolve().parent.parent\n\n\n"
            "class T(unittest.TestCase):\n    def test_text(self):\n"
            "        text = (ROOT / 'py_modules/backend/longfolder/mod.py').read_text()\n        self.assertIn('keep this note', text)\n"
        ),
        "tests/test_names_only_the_folder.py": (
            "import unittest\n\n\nclass T(unittest.TestCase):\n    def test_x(self):\n        self.assertEqual('longfolder', 'longfolder')\n"
        ),
    }

    def edit(self, box):
        box.edit("py_modules/backend/longfolder/mod.py", "# keep this note", "# keep this note, and say why")

    def test_a_comments_commit_runs_the_test_that_names_the_file_but_not_one_that_names_only_its_folder(self):
        out = self.dry(self.box.branch("b-cr", ("Comments: say why", self.edit)))
        self.checked_as(out, "COMMENTS")
        self.assertIn("python-tests (1 test file(s))", out)  # test_reads_mod, not test_names_only_the_folder
        self.assertNotIn("python-all", out)

    def test_the_named_test_really_runs_in_a_comments_landing_and_a_broken_one_fails_the_group(self):
        def edit(box):
            box.edit("py_modules/backend/longfolder/mod.py", "# keep this note", "# a different note")

        code, out = self.box.land(self.box.branch("b-cr2", ("Comments: reword", edit)))
        self.assertEqual(code, 3, out)
        self.assertIn("FAILED STEP: python-tests", out)

    def test_a_comments_commit_with_no_reader_runs_no_back_end_test(self):
        out = self.dry(self.box.branch("b-cr3", ("Comments: say why", lambda b: b.edit("py_modules/backend/svc.py", "# keep this", "# keep this one"))))
        self.checked_as(out, "COMMENTS")
        self.assertNotIn("python-tests", out)


class MovedFileTests(QueueTestCase):
    extra = {"main.py": "# entry\nVALUE = 1\n"}

    def test_a_moved_back_end_file_runs_every_back_end_test_even_when_no_test_names_it(self):
        out = self.dry(self.box.branch("b-mv", ("Move: svc to its folder", lambda b: b.git("mv", "py_modules/backend/svc.py", "py_modules/svc2.py"))))
        self.checked_as(out, "MOVE")
        self.assertIn("python-all", out)

    def test_a_moved_main_file_runs_every_back_end_test(self):
        out = self.dry(self.box.branch("b-mv2", ("Move: main to scripts", lambda b: b.git("mv", "main.py", "scripts/main_moved.py"))))
        self.checked_as(out, "MOVE")
        self.assertIn("python-all", out)

    def test_a_moved_screen_file_does_not_run_every_back_end_test(self):
        out = self.dry(self.box.branch("b-mv3", ("Move: b to its folder", lambda b: b.git("mv", "src/features/x/b.ts", "src/features/y_b.ts"))))
        self.checked_as(out, "MOVE")
        self.assertNotIn("python-all", out)


class FullGroupTests(QueueTestCase):
    def test_a_full_group_does_not_run_the_type_check_and_tests_twice(self):
        light = self.box.branch("b-t", ("Tests: pin it", lambda b: b.edit("src/features/x/b.test.ts", "= 2", "= 3")))
        code_pair = self.box.branch("b-code", ("Change: new value", lambda b: b.edit("src/features/x/b.ts", "= 2", "= 7")))
        code, out = self.box.land(light, code_pair)
        self.assertEqual(code, 0, out)
        calls = self.box.calls()
        self.assertEqual(calls.count("npx tsc --noEmit"), 1)  # land_lane.sh's gate only
        self.assertFalse(any(c.startswith("npx vitest related") for c in calls), calls)
        self.assertRegex(self.summary(out), r"full-set \(land_lane.sh gates\)\s+PASS")

    def test_a_full_group_still_compares_the_test_names(self):
        self.box.write("scripts/test_names.py", "import sys\nopen(sys.argv[2] + '/compared.txt', 'w').write(' '.join(sys.argv[1:]))\n")
        self.box.commit("test_names arrives")
        light = self.box.branch("b-t", ("Tests: pin it", lambda b: b.edit("src/features/x/b.test.ts", "= 2", "= 3")))
        code_pair = self.box.branch("b-code", ("Change: new value", lambda b: b.edit("src/features/x/b.ts", "= 2", "= 7")))
        code, out = self.box.land(light, code_pair, extra=("--names-before", str(self.box.logs)))
        self.assertEqual(code, 0, out)
        self.assertRegex(self.summary(out), r"test-names\s+PASS")
        self.assertEqual(self.box.calls().count("npx tsc --noEmit"), 1)


class SearchFailureTests(QueueTestCase):
    def test_a_failed_text_search_is_the_full_set_not_no_reader(self):
        import importlib.util

        self.box.branch("b-s", ("Docs: better note text", docs_edit))
        sha = self.box.git("rev-parse", "b-s")
        spec = importlib.util.spec_from_file_location("land_queue_sandbox", self.box.root / "scripts" / "land_queue.py")
        module = importlib.util.module_from_spec(spec)
        sys.modules[spec.name] = module
        self.addCleanup(sys.modules.pop, spec.name, None)
        spec.loader.exec_module(module)
        module.REPO = self.box.root
        self.assertEqual(module.classify(sha).profile, "docs")
        real_run = subprocess.run

        def grep_fails(cmd, *args, **kwargs):
            if "grep" in cmd:
                return subprocess.CompletedProcess(cmd, 128, stdout=b"", stderr=b"fatal: the search broke")
            return real_run(cmd, *args, **kwargs)

        with mock.patch.object(subprocess, "run", grep_fails):
            plan = module.classify(sha)
        self.assertEqual(plan.profile, "full")
        self.assertIn("git grep", " ".join(plan.reasons))


@unittest.skipUnless(shutil.which("node"), "needs node")
class NodeTestsTests(QueueTestCase):
    extra = {
        "scripts/tool.mjs": "export const tool = 1;\n",
        "scripts/tool.test.mjs": "import test from 'node:test';\ntest('ok', () => {});\n",
    }

    def test_a_changed_script_asks_for_the_node_tests_in_a_full_group_and_a_docs_group_does_not(self):
        out = self.dry(self.box.branch("b-n", ("Change: tool value", lambda b: b.edit("scripts/tool.mjs", "= 1", "= 2"))))
        self.checked_as(out, "FULL")
        self.assertIn("node-tests", out)
        out = self.dry(self.box.branch("b-d", ("Docs: better note text", docs_edit)))
        self.assertNotIn("node-tests", out)

    def test_a_tests_commit_for_a_node_test_runs_them_in_the_light_profile(self):
        out = self.dry(self.box.branch("b-nt", ("Tests: pin the tool", lambda b: b.edit("scripts/tool.test.mjs", "ok", "still ok"))))
        self.checked_as(out, "TESTS")
        self.assertIn("node-tests", out)

    def test_the_node_tests_really_run_and_a_failing_one_fails_the_group(self):
        passing = self.box.branch("b-n1", ("Change: tool value", lambda b: b.edit("scripts/tool.mjs", "= 1", "= 2")))
        code, out = self.box.land(passing)
        self.assertEqual(code, 0, out)
        self.assertRegex(self.summary(out), r"node-tests\s+PASS")
        failing = self.box.branch("b-n2", ("Tests: break it", lambda b: b.edit("scripts/tool.test.mjs", "() => {}", "() => { throw new Error('no'); }")))
        code, out = self.box.land(failing)
        self.assertEqual(code, 3, out)
        self.assertIn("FAILED STEP: node-tests", out)


class StoppedHalfwayTests(QueueTestCase):
    """After the picking has begun, every way of stopping says what is already on the branch and how to go on.

    The practice repo's own copy of land_lane.sh is given one extra step so that each stop can be staged: a
    pick that exits 1, a missing commit object (git cannot read what was landed), a removed log folder (an error
    nobody planned for). The branch is cut after that edit, so the queue still sees a clean tree.
    """

    BEFORE_PICKING = 'for c in $(git rev-list --reverse "$BASE..$BR"); do'
    AFTER_PICKING = '[ "$STAGE" = pick ] && { echo "== PICKED $BR'
    AFTER_REGENERATING = '[ "$STAGE" = regen ] && { echo "== REGENERATED'

    def stage(self, anchor: str, shell: str) -> None:
        self.box.edit("scripts/land_lane.sh", anchor, shell + "\n" + anchor)
        self.box.commit("practice repo: a lane that goes wrong on purpose")

    def two_docs_branches(self, second: str):
        one = self.box.branch("b-one", ("Docs: better note text", docs_edit))
        two = self.box.branch(second, ("Docs: other text", lambda b: b.edit("docs/other.md", "See", "Look at")))
        return one, two

    def assertSaysWhatIsLanded(self, out: str, old_tip: str, new_tip: str) -> None:
        self.assertIn(f"Landed as {old_tip[:9]}..{new_tip[:9]}, checks not finished", out)
        self.assertIn(f"--already-landed {old_tip}", out)
        self.assertNotEqual(old_tip, new_tip)  # the first branch really is on the working branch

    def test_a_pick_that_exits_1_says_what_is_landed(self):
        self.stage(self.BEFORE_PICKING, 'if [ "$STAGE" = pick ] && [ "$BR" = b-two ]; then echo "stand-in: no pick"; exit 1; fi')
        one, two = self.two_docs_branches("b-two")
        old_tip = self.box.git("rev-parse", "HEAD")
        code, out = self.box.land(one, two)
        self.assertEqual(code, 1, out)
        self.assertIn("STOPPED at b-two: land_lane.sh exited 1", out)
        self.assertSaysWhatIsLanded(out, old_tip, self.box.git("rev-parse", "HEAD"))
        self.assertIn("Not landed yet: b-two", out)

    def test_a_first_branch_that_fails_says_that_nothing_has_landed(self):
        self.stage(self.BEFORE_PICKING, 'if [ "$STAGE" = pick ] && [ "$BR" = b-one ]; then echo "stand-in: no pick"; exit 1; fi')
        one, two = self.two_docs_branches("b-two")
        old_tip = self.box.git("rev-parse", "HEAD")
        code, out = self.box.land(one, two)
        self.assertEqual(code, 1, out)
        self.assertEqual(self.box.git("rev-parse", "HEAD"), old_tip)
        self.assertIn("Nothing has landed yet. Nothing was reset or removed. After putting it right, run the queue again.", out)
        self.assertIn("Not landed yet: b-one, b-two", out)
        self.assertNotIn("Landed as", out)
        self.assertNotIn("--already-landed", out)

    def test_a_failed_method_list_step_says_what_is_landed(self):
        self.stage(self.AFTER_REGENERATING, 'if [ "$STAGE" = regen ]; then echo "stand-in: no list"; exit 1; fi')
        one = self.box.branch("b-code", ("Change: new value", lambda b: b.edit("src/features/x/b.ts", "= 2", "= 7")))
        old_tip = self.box.git("rev-parse", "HEAD")
        code, out = self.box.land(one)
        self.assertEqual(code, 1, out)
        self.assertIn("STOPPED: the back-end method list could not be regenerated", out)
        self.assertSaysWhatIsLanded(out, old_tip, self.box.git("rev-parse", "HEAD"))

    def test_a_git_error_after_picking_says_what_is_landed(self):
        # The picked commit goes missing from the object folder, so listing what was landed fails.
        self.stage(self.AFTER_PICKING, 'if [ "$STAGE" = pick ]; then h=$(git rev-parse HEAD); rm -f ".git/objects/${h:0:2}/${h:2}"; fi')
        one = self.box.branch("b-one", ("Docs: better note text", docs_edit))
        old_tip = self.box.git("rev-parse", "HEAD")
        code, out = self.box.land(one)
        self.assertEqual(code, 1, out)
        self.assertIn("REFUSED: git rev-list", out)
        self.assertSaysWhatIsLanded(out, old_tip, self.box.git("rev-parse", "HEAD"))

    def test_an_unexpected_error_after_picking_says_what_is_landed_and_keeps_the_traceback(self):
        # The folder the checks write their logs to is removed behind the queue's back.
        self.stage(self.AFTER_PICKING, 'if [ "$STAGE" = pick ]; then rm -rf "$LOGDIR"/land-queue-*-steps; fi')
        one = self.box.branch("b-one", ("Docs: better note text", docs_edit))
        old_tip = self.box.git("rev-parse", "HEAD")
        code, out = self.box.land(one)
        self.assertEqual(code, 1, out)
        self.assertIn("Traceback", out)
        self.assertIn("FileNotFoundError", out)
        self.assertSaysWhatIsLanded(out, old_tip, self.box.git("rev-parse", "HEAD"))

    def test_a_dry_run_of_the_resume_needs_no_log_folder(self):
        pair = self.box.branch("b-one", ("Docs: better note text", docs_edit))
        old_tip = self.box.git("rev-parse", "HEAD")
        code, out = self.box.land(pair)
        self.assertEqual(code, 0, out)
        before = set(self.box.logs.iterdir())
        code, out = self.box.queue("--dry-run", "--already-landed", old_tip)
        self.assertEqual(code, 0, out)
        self.assertIn("checked as: DOCS", out)
        self.assertIn("(dry run: nothing was changed)", out)
        self.assertEqual(set(self.box.logs.iterdir()), before)


class LandLaneTests(QueueTestCase):
    """land_lane.sh keeps working when it is called the old way."""

    def lane(self, branch, base, fail="", stage=None):
        env = self.box.env(fail)
        if stage:
            env["LAND_STAGE"] = stage
        done = subprocess.run([BASH, (self.box.root / "scripts" / "land_lane.sh").as_posix(), branch, base, self.box.logs.as_posix()], cwd=self.box.root, env=env, capture_output=True, text=True)
        log = self.box.logs / f"land-{branch}.log"
        return done.returncode, log.read_text(encoding="utf-8") if log.exists() else done.stderr

    def test_the_old_call_lands_runs_every_gate_and_keeps_its_step_logs(self):
        name, base = self.box.branch("refactor-x", ("Change: new value", lambda b: b.edit("src/features/x/b.ts", "= 2", "= 7")))
        code, out = self.lane(name, base)
        self.assertEqual(code, 0, out)
        self.assertIn("== LANDED refactor-x", out)
        self.assertTrue((self.box.logs / "land-refactor-x-steps" / "test-1.log").exists())
        for expected in ("npx tsc --noEmit", "npm test", "npm run test:py", "npm run build"):
            self.assertIn(expected, self.box.calls())

    def test_a_failed_gate_still_exits_3_and_a_test_is_retried_once(self):
        name, base = self.box.branch("refactor-y", ("Change: new value", lambda b: b.edit("src/features/x/b.ts", "= 2", "= 7")))
        code, out = self.lane(name, base, fail="npm test")
        self.assertEqual(code, 3, out)
        self.assertIn("TESTS FAILED ONCE, retrying", out)
        self.assertIn("TEST FAIL", out)
        self.assertEqual(self.box.calls().count("npm test"), 2)

    def test_a_real_conflict_still_exits_2_with_the_pick_open(self):
        name, base = self.box.branch("refactor-z", ("Docs: one", docs_edit))
        self.box.edit("docs/note.md", "Text.", "Conflicting text.")
        self.box.commit("on the working branch")
        code, out = self.lane(name, base)
        self.assertEqual(code, 2, out)
        self.assertIn("REAL CONFLICT", out)
        self.assertTrue((self.box.root / ".git" / "CHERRY_PICK_HEAD").exists())

    def test_an_unclean_tree_still_exits_1(self):
        name, base = self.box.branch("refactor-w", ("Docs: one", docs_edit))
        self.box.write("docs/other.md", "dirty\n")
        code, out = self.lane(name, base)
        self.assertEqual(code, 1, out)
        self.assertIn("TREE NOT CLEAN", out)

    def test_the_pick_step_alone_lands_without_running_a_gate(self):
        name, base = self.box.branch("refactor-v", ("Docs: one", docs_edit))
        code, out = self.lane(name, base, stage="pick")
        self.assertEqual(code, 0, out)
        self.assertIn("== PICKED", out)
        self.assertEqual(self.box.calls(), [])

    def test_the_checks_it_starts_do_not_inherit_its_own_settings(self):
        # The repo's own tests run land_lane.sh again in a practice repo. With the outer run's step name still
        # set, the inner one thinks it is in the middle of a landing and does nothing.
        seen = self.box.logs / "seen.txt"
        (self.box.fakebin / "shim.py").write_text(
            "import os\n"
            f"with open({str(seen)!r}, 'a') as out:\n"
            "    out.write(os.environ.get('LAND_STAGE', 'unset') + ' ' + os.environ.get('LAND_LOG_NAME', 'unset') + '\\n')\n"
        )
        name, base = self.box.branch("refactor-t", ("Docs: one", docs_edit))
        with mock.patch.dict(os.environ, {"LAND_LOG_NAME": name}):
            code, out = self.lane(name, base, stage="gates")
        self.assertEqual(code, 0, out)
        self.assertEqual(set(seen.read_text().splitlines()), {"unset unset"})

    def test_a_wrong_stage_name_is_refused(self):
        name, base = self.box.branch("refactor-u", ("Docs: one", docs_edit))
        code, _ = self.lane(name, base, stage="nonsense")
        self.assertEqual(code, 1)


class TrialCopyTests(QueueTestCase):
    """The queue run from a trial copy: a git worktree lying deeper than the shared checkout, on its own branch."""

    def setUp(self):
        super().setUp()
        self.copy = self.box.logs / "deep" / "copy"
        self.copy.parent.mkdir()
        self.box.git("worktree", "add", "-q", "-b", "trial", str(self.copy))
        self.workshop = self.box.root.parent / "bonsAI-workshop"
        self.assertFalse(self.workshop.exists(), "a folder of that name already sits next to the practice repo")
        self.addCleanup(shutil.rmtree, self.workshop, True)

    def copy_git(self, *args: str) -> str:
        done = subprocess.run(["git", "-C", str(self.copy), *args], capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(done.returncode, 0, done.stderr)
        return done.stdout.strip()

    def land_link(self, link: str, *flags: str, doc: str = "docs/note.md") -> tuple[int, str]:
        """Add one line holding `link` to `doc` on a branch in the copy; land it with the copy's own queue."""
        base = self.copy_git("rev-parse", "HEAD")
        self.copy_git("checkout", "-q", "-b", "b-link")
        (self.copy / doc).parent.mkdir(parents=True, exist_ok=True)
        (self.copy / doc).write_text(f"# Note\n\nText. See [there]({link}).\n", encoding="utf-8", newline="\n")
        self.copy_git("add", doc)
        self.copy_git("commit", "-q", "-m", "Docs: a link")
        self.copy_git("checkout", "-q", "trial")
        done = subprocess.run(
            [sys.executable, str(self.copy / "scripts" / "land_queue.py"), "--log-dir", str(self.box.logs), *flags, "b-link", base],
            cwd=self.copy, env=self.box.env(), capture_output=True, text=True, encoding="utf-8", errors="replace",
        )
        return done.returncode, done.stdout + done.stderr

    def test_a_link_into_the_workshop_is_tried_from_the_shared_checkouts_place(self):
        self.workshop.mkdir()
        (self.workshop / "plan.md").write_text("# Plan\n", encoding="utf-8")
        code, out = self.land_link("../../bonsAI-workshop/plan.md", "--work-branch", "trial")
        self.assertEqual(code, 0, out)

    def test_a_workshop_link_with_more_levels_is_also_tried_from_there(self):
        self.workshop.mkdir()
        (self.workshop / "plan.md").write_text("# Plan\n", encoding="utf-8")
        code, out = self.land_link("../../../../bonsAI-workshop/plan.md", "--work-branch", "trial", doc="docs/planning/assets/note.md")
        self.assertEqual(code, 0, out)

    def test_a_workshop_link_that_opens_nothing_anywhere_still_fails(self):
        self.workshop.mkdir()
        code, out = self.land_link("../../bonsAI-workshop/missing.md", "--work-branch", "trial")
        self.assertEqual(code, 3, out)
        self.assertIn("missing.md opens nothing", out)

    def test_without_the_workshop_on_the_machine_the_link_is_reported_as_before(self):
        code, out = self.land_link("../../bonsAI-workshop/plan.md", "--work-branch", "trial")
        self.assertEqual(code, 3, out)
        self.assertIn("plan.md opens nothing", out)

    def test_any_other_link_out_of_the_copy_is_judged_as_before(self):
        self.workshop.mkdir()
        (self.workshop / "plan.md").write_text("# Plan\n", encoding="utf-8")
        (self.box.root.parent / "elsewhere-note.md").write_text("# x\n", encoding="utf-8")
        self.addCleanup((self.box.root.parent / "elsewhere-note.md").unlink)
        code, out = self.land_link("../../elsewhere-note.md", "--work-branch", "trial")
        self.assertEqual(code, 3, out)
        self.assertIn("elsewhere-note.md opens nothing", out)

    def test_the_wrong_branch_refusal_names_the_flag_to_add(self):
        code, out = self.land_link("note.md")
        self.assertEqual(code, 1, out)
        self.assertIn("REFUSED: not on the working branch experimental", out)
        self.assertIn("add --work-branch trial", out)


if __name__ == "__main__":
    unittest.main()
