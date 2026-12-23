"""Title: Every back-end test file sets up the pretend Decky module before it needs it

Purpose: `decky` exists only on a Deck. A test file that imports back-end code which imports it, without
first putting a stand-in in place, cannot be loaded by itself. In a full run it still passes, because an
earlier file left its stand-in behind, so nobody notices until the order of the files changes.
Used for: every tests/test_*.py, including ones not written yet.
Solves: a test file that failed to load ("No module named 'decky'") once new test files moved the groups.
Does not: import anything. It reads the source: what each file imports at the top, followed through our
own modules, against where a stand-in is set up (backend_module_stubs, or `sys.modules["decky"]` set or
`setdefault`ed by hand).
It looks at `decky` only.
"""

from __future__ import annotations

import ast
import unittest
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SEARCH = (ROOT / "tests", ROOT / "py_modules", ROOT)
STUB_CALL = "install_fcntl_and_decky_stubs"


@lru_cache(maxsize=None)
def _source_of(module: str) -> Path | None:
    """The file our own module `module` is read from, or None when it is not ours."""
    for base in SEARCH:
        path = base.joinpath(*module.split("."))
        for candidate in (path.with_suffix(".py"), path / "__init__.py"):
            if candidate.is_file():
                return candidate
    return None


def _sets_up_decky(node: ast.AST) -> bool:
    for part in ast.walk(node):
        if isinstance(part, ast.Call) and (
            getattr(part.func, "id", getattr(part.func, "attr", "")) == STUB_CALL
            or ast.unparse(part).startswith("sys.modules.setdefault('decky'")
        ):
            return True
        if isinstance(part, ast.Assign) and any(
            isinstance(t, ast.Subscript) and ast.unparse(t) == "sys.modules['decky']" for t in part.targets
        ):
            return True
    return False


def _imported(node: ast.stmt) -> list[str]:
    """Every module an import line loads, parent packages first."""
    if isinstance(node, ast.Import):
        named = [alias.name for alias in node.names]
    elif isinstance(node, ast.ImportFrom) and node.module and not node.level:
        named = [node.module, *(f"{node.module}.{a.name}" for a in node.names if _source_of(f"{node.module}.{a.name}"))]
    else:
        return []
    return [".".join(name.split(".")[: i + 1]) for name in named for i in range(name.count(".") + 1)]


@lru_cache(maxsize=None)
def _walk_module(module: str) -> tuple[str, bool]:
    """(what needs `decky` before any stand-in exists, or "", and whether loading `module` leaves one behind)."""
    path = _source_of(module)
    if path is None:
        return "", False
    return _walk(ast.parse(path.read_text(encoding="utf-8-sig")).body)


def _walk(statements: list[ast.stmt], have: bool = False) -> tuple[str, bool]:
    for node in statements:
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            continue
        if _sets_up_decky(node):
            have = True
        elif isinstance(node, (ast.If, ast.With)):
            need, have = _walk(node.body, have)
            if need:
                return need, have
        else:
            for name in _imported(node):
                if name == "decky":
                    if not have:
                        return "decky", have
                    continue
                need, leaves = _walk_module(name)
                if need and not have:
                    return f"{name} -> {need}", have
                have = have or leaves
    return "", have


class EveryTestFileLoadsAlone(unittest.TestCase):
    def test_no_test_file_needs_another_files_decky_stand_in(self) -> None:
        bad = []
        for path in sorted((ROOT / "tests").glob("test_*.py")):
            need, _ = _walk_module(path.stem)
            if need:
                bad.append(f"{path.name} imports {need}")
        self.assertEqual(
            bad,
            [],
            "call backend_module_stubs.install_fcntl_and_decky_stubs() before the first back-end import",
        )

    def test_it_would_catch_a_file_that_forgets(self) -> None:
        forgets = "from backend.ask.game_ai_request import run_game_ai_request"
        stubs = f"from backend_module_stubs import {STUB_CALL}\n{STUB_CALL}()\n"
        self.assertTrue(_walk(ast.parse(forgets).body)[0])
        self.assertEqual(_walk(ast.parse(stubs + forgets).body)[0], "")


if __name__ == "__main__":
    unittest.main()
