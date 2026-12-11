"""Title: Counting the Deck's AI from its own programs, over a made-up /proc folder

Purpose: The memory bar's AI part is the working memory of the Ollama server and everything started under it
(plan 110c lane MA, checked on the Deck 2026-12-11 as P110C-S0-AI-2). These pin that the sum is the server's
tree and nothing else, and that no file of a program that is not Ollama's is ever opened beyond its one-line
``stat``, which is where its short name and its parent are written.
Used for: ``backend.ollama.ollama_tree_memory.read_ollama_tree_bytes``; ``fake_proc`` and ``Recorder`` are
shared with ``test_memory_split.py``.
Does not: Touch a real /proc, a real Ollama or the network.
"""

from __future__ import annotations

import builtins
import os
import tempfile
import unittest
from pathlib import Path
from typing import Any, Optional
from unittest.mock import patch

from backend.ollama import ollama_tree_memory as tree

KB = 1024


def fake_proc(root: Path, processes: dict[int, tuple[str, int, Optional[int]]]) -> None:
    """One folder per process: number -> (short name, parent, VmRSS in kB or None for no line).

    Every folder also holds files a walk must never open for a program that is not Ollama's (``cmdline``,
    ``environ``, ``smaps_rollup``) so a test can see whether they were touched.
    """
    for pid, (name, parent, rss_kb) in processes.items():
        folder = root / str(pid)
        folder.mkdir(parents=True)
        (folder / "stat").write_text(f"{pid} ({name}) S {parent} {pid} 0 0 0\n", encoding="utf-8")
        lines = f"Name:\t{name}\nUid:\t1000\t1000\t1000\t1000\n"
        if rss_kb is not None:
            lines += f"VmRSS:\t{rss_kb} kB\n"
        (folder / "status").write_text(lines, encoding="utf-8")
        for secret in ("cmdline", "environ", "smaps_rollup"):
            (folder / secret).write_text("SECRET-" + name, encoding="utf-8")
    (root / "self").mkdir(exist_ok=True)
    (root / "meminfo").write_text("MemTotal:  1000 kB\n", encoding="utf-8")


class Recorder:
    """Records every path the walk opens, while still opening it."""

    def __init__(self) -> None:
        self.paths: list[str] = []
        self._real = builtins.open

    def __call__(self, file: Any, *args: Any, **kwargs: Any) -> Any:
        self.paths.append(str(file).replace("\\", "/"))
        return self._real(file, *args, **kwargs)

    def opened(self, root: Path, pid: int) -> set[str]:
        prefix = str(root).replace("\\", "/") + f"/{pid}/"
        return {p[len(prefix) :] for p in self.paths if p.startswith(prefix)}


class TheTreeSum(unittest.TestCase):
    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.root = Path(self._tmp.name)
        self.uid = os.stat(self.root).st_uid

    def read(self, **kw: Any) -> Optional[int]:
        return tree.read_ollama_tree_bytes(str(self.root), self.uid, **kw)

    def test_the_server_and_everything_under_it_add_up(self) -> None:
        fake_proc(
            self.root,
            {
                1: ("systemd", 0, 9000),
                50: ("ollama", 1, 100),
                51: ("ollama_llama_se", 50, 2000),
                52: ("worker", 51, 300),
                77: ("game", 1, 777777),
            },
        )
        self.assertEqual(self.read(), (100 + 2000 + 300) * KB)

    def test_a_runner_that_is_also_named_ollama_counts_once(self) -> None:
        fake_proc(self.root, {1: ("init", 0, 5), 50: ("ollama", 1, 100), 51: ("ollama", 50, 2000)})
        self.assertEqual(self.read(), 2100 * KB)

    def test_no_server_gives_none(self) -> None:
        fake_proc(self.root, {1: ("init", 0, 5), 77: ("game", 1, 777777)})
        self.assertIsNone(self.read())

    def test_a_server_of_another_user_is_not_counted(self) -> None:
        fake_proc(self.root, {50: ("ollama", 1, 100)})
        self.assertIsNone(tree.read_ollama_tree_bytes(str(self.root), self.uid + 1))

    def test_no_proc_folder_gives_none(self) -> None:
        self.assertIsNone(tree.read_ollama_tree_bytes(str(self.root / "missing"), self.uid))

    def test_a_machine_without_a_user_number_gives_none(self) -> None:
        with patch.object(tree.os, "getuid", create=True, side_effect=AttributeError):
            self.assertIsNone(tree.read_ollama_tree_bytes(str(self.root)))

    def test_a_parent_loop_ends(self) -> None:
        fake_proc(self.root, {10: ("ollama", 11, 100), 11: ("helper", 10, 200), 12: ("ollama", 12, 50)})
        self.assertEqual(self.read(), 300 * KB)

    def test_a_name_with_brackets_and_spaces_is_read_whole(self) -> None:
        self.assertEqual(tree._name_and_parent("5 (a) b (c) S 42 5 0"), ("a) b (c", 42))
        fake_proc(self.root, {50: ("ollama", 1, 100), 51: ("x) y (z", 50, 400)})
        self.assertEqual(self.read(), 500 * KB)

    def test_a_process_with_no_memory_line_adds_nothing(self) -> None:
        fake_proc(self.root, {50: ("ollama", 1, 100), 51: ("ghost", 50, None)})
        self.assertEqual(self.read(), 100 * KB)

    def test_a_status_file_that_vanished_is_skipped(self) -> None:
        fake_proc(self.root, {50: ("ollama", 1, 100), 51: ("runner", 50, 400)})
        (self.root / "51" / "status").unlink()
        self.assertEqual(self.read(), 100 * KB)

    def test_a_server_that_holds_nothing_gives_none(self) -> None:
        fake_proc(self.root, {50: ("ollama", 1, None)})
        self.assertIsNone(self.read())

    def test_too_many_processes_gives_none(self) -> None:
        fake_proc(self.root, {n: ("p", 1, 1) for n in range(100, 106)} | {50: ("ollama", 1, 100)})
        with patch.object(tree, "MAX_PROCESSES", 5):
            self.assertIsNone(self.read())


class WhatTheWalkOpens(unittest.TestCase):
    def test_only_the_one_line_stat_of_a_program_that_is_not_ollamas(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            fake_proc(
                root,
                {1: ("systemd", 0, 9000), 50: ("ollama", 1, 100), 51: ("runner", 50, 2000), 77: ("game", 1, 777777)},
            )
            recorder = Recorder()
            with patch.object(tree, "open", recorder, create=True):
                self.assertEqual(tree.read_ollama_tree_bytes(str(root), os.stat(root).st_uid), 2100 * KB)
            for stranger in (1, 77):
                self.assertEqual(recorder.opened(root, stranger), {"stat"}, f"process {stranger}")
            for member in (50, 51):
                self.assertEqual(recorder.opened(root, member), {"stat", "status"}, f"process {member}")


if __name__ == "__main__":
    unittest.main()
