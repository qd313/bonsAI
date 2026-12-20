"""Title: Tests for the comments-only proof

Purpose: Proves that `scripts/comment_only_check.py` passes a change that touches only comments and
fails by file name a change to code, including a change that touches only TypeScript types.
Used for: `python -m unittest tests.test_comment_only_check`.
Solves: A type-only change used to pass as "comments only", because the types were erased before the
two versions were compared.
Does not: Run the real repo's history. It builds one small practice repo and points the tool at it.
"""

from __future__ import annotations

import contextlib
import io
import os
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

from tests.script_loader import load_script

TOOL = load_script("comment_only_check", "comment_only_check_under_test")

BEFORE = """/** Docs. */
export interface Row { name: string; size: number }
export const first = (rows: Row[]): string => rows[0].name; // old note
export const el = <div>{/* gone soon */}hi</div>;
export const css = `a { color: red; /* keep */ }`;
export const n = Number("1") as number;
"""


def check_pair(before: str, after: str, name: str = "sample.tsx") -> tuple[int, str]:
    """Commit `before`, then `after`, in a practice repo and run the tool's main() on the two commits."""
    root = tempfile.mkdtemp(prefix="commentonly-")
    old_root = TOOL.REPO_ROOT
    try:
        def git(*args: str) -> str:
            return subprocess.run(["git", *args], cwd=root, capture_output=True, text=True, check=True).stdout.strip()

        git("init", "-q", "-b", "main")
        for key, value in (("user.email", "t@example.com"), ("user.name", "t"), ("core.autocrlf", "false")):
            git("config", key, value)
        Path(root, name).write_text(before, encoding="utf-8", newline="\n")
        git("add", name)
        git("commit", "-q", "-m", "start")
        base = git("rev-parse", "HEAD")
        Path(root, name).write_text(after, encoding="utf-8", newline="\n")
        git("commit", "-q", "-am", "change")
        TOOL.REPO_ROOT = root
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            code = TOOL.main([base, "HEAD"])
        return code, out.getvalue()
    finally:
        TOOL.REPO_ROOT = old_root
        shutil.rmtree(root, ignore_errors=True)


@unittest.skipUnless(shutil.which("node") and (Path(TOOL.REPO_ROOT) / "node_modules" / "typescript").exists(), "needs node and typescript")
class TypeScriptCases(unittest.TestCase):
    def passes(self, after: str) -> None:
        code, out = check_pair(BEFORE, after)
        self.assertEqual(code, 0, out)
        self.assertIn("PASS: comments only.", out)

    def fails(self, after: str) -> None:
        code, out = check_pair(BEFORE, after)
        self.assertEqual(code, 1, out)
        self.assertIn("CODE CHANGED: sample.tsx", out)

    def test_comment_changes_alone_pass(self):
        self.passes(BEFORE.replace("// old note", "// a better note, longer\n// and on two lines").replace("/** Docs. */", "/** More docs. */"))

    def test_empty_jsx_comment_removed_passes(self):
        self.passes(BEFORE.replace("{/* gone soon */}", ""))

    def test_interface_member_type_changed_fails(self):
        self.fails(BEFORE.replace("size: number", "size: string"))

    def test_return_type_changed_fails(self):
        self.fails(BEFORE.replace("): string =>", "): string | undefined =>"))

    def test_cast_changed_fails(self):
        self.fails(BEFORE.replace('Number("1") as number', 'Number("1") as unknown as number'))

    def test_optional_mark_added_fails(self):
        self.fails(BEFORE.replace("name: string;", "name?: string;"))

    def test_readonly_added_fails(self):
        self.fails(BEFORE.replace("{ name: string;", "{ readonly name: string;"))

    def test_generic_argument_changed_fails(self):
        self.fails(BEFORE.replace("rows: Row[]", "rows: Array<Row>"))

    def test_comment_inside_template_string_changed_fails(self):
        self.fails(BEFORE.replace("/* keep */", "/* drop */"))

    def test_code_changed_fails(self):
        self.fails(BEFORE.replace("rows[0]", "rows[1]"))


class PythonCases(unittest.TestCase):
    def test_docstring_change_passes_and_code_change_fails(self):
        before = 'def f():\n    """Old."""\n    return 1\n'
        code, _ = check_pair(before, before.replace("Old.", "New, longer."), "m.py")
        self.assertEqual(code, 0)
        code, out = check_pair(before, before.replace("return 1", "return 2"), "m.py")
        self.assertEqual(code, 1)
        self.assertIn("CODE CHANGED: m.py", out)


if __name__ == "__main__":
    unittest.main()
