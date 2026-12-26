"""Title: What the memory bar is handed, over a made-up /proc folder and a made-up meminfo

Purpose: Plan 110c lane MA, as changed on 2026-12-11 (call c7, answer (a)): the bar's reading now carries the
Deck's total and free memory, the AI's share counted from the Ollama programs, and the rest, as numbers only;
the game is always inside "everything else". These drive the real ``Plugin.get_ollama_memory_in_use`` and pin
that the parts add up, that the AI's share is the Ollama tree's when it is found and Ollama's own number when
it is not, that nothing but numbers and fixed words leave, and that no file of another program is opened.
Used for: ``backend.ollama.memory_split`` and ``main.Plugin.get_ollama_memory_in_use``.
Does not: Touch a real /proc, a real Ollama or the network.
"""

from __future__ import annotations

import json
import os
import tempfile
import unittest
from pathlib import Path
from typing import Any
from unittest.mock import AsyncMock, patch

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()  # before anything below imports decky or main

from backend.ollama import memory_split, ollama_game_unload, ollama_tree_memory  # noqa: E402
from main import Plugin  # noqa: E402
from test_ollama_tree_memory import KB, Recorder, fake_proc  # noqa: E402

MARKER = "P110C-MARKER-NAME"
MEMINFO = "MemTotal:       {total} kB\nMemFree:         100 kB\nMemAvailable:   {free} kB\n"
TOTAL_KB = 14_000_000
FREE_KB = 9_000_000
TREE = {
    1: ("systemd", 0, 9000),
    50: ("ollama", 1, 100_000),
    51: ("ollama", 50, 2_350_000),
    77: (MARKER, 1, 3_000_000),
}


class _Case(unittest.IsolatedAsyncioTestCase):
    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.root = Path(self._tmp.name)
        self.meminfo = self.root / "meminfo.txt"
        self.meminfo.write_text(MEMINFO.format(total=TOTAL_KB, free=FREE_KB), encoding="ascii")
        uid = os.stat(self.root).st_uid
        for target in (
            patch.object(memory_split, "_MEMINFO", str(self.meminfo)),
            patch.object(memory_split, "_PROC_ROOT", str(self.root)),
            patch.object(ollama_tree_memory.os, "getuid", create=True, return_value=uid),
        ):
            target.start()
            self.addCleanup(target.stop)

    def lay_out(self, processes: dict | None = None) -> None:
        fake_proc(self.root, TREE if processes is None else processes)

    async def ask(self, loaded_bytes: int, **extra: Any) -> dict:
        reading = {"reachable": True, "loaded_bytes": loaded_bytes, "waiting": False, **extra}
        with patch.object(ollama_game_unload, "memory_in_use", AsyncMock(return_value=reading)):
            return await Plugin().get_ollama_memory_in_use()


class ThePartsAddUp(_Case):
    async def test_total_free_the_ai_and_the_rest_add_to_the_total(self) -> None:
        self.lay_out()
        out = await self.ask(720_000_000)
        self.assertEqual(out["total_bytes"], TOTAL_KB * KB)
        self.assertEqual(out["free_bytes"], FREE_KB * KB)
        self.assertEqual(out["loaded_bytes"] + out["other_bytes"] + out["free_bytes"], out["total_bytes"])
        self.assertEqual(out["other_bytes"], (TOTAL_KB - FREE_KB) * KB - out["loaded_bytes"])

    async def test_the_game_is_never_a_part_of_its_own(self) -> None:
        self.lay_out()
        out = await self.ask(720_000_000)
        self.assertIsNone(out["game_bytes"])
        self.assertEqual(out["game_state"], "off")

    async def test_the_readings_ollama_gave_are_kept(self) -> None:
        self.lay_out()
        out = await self.ask(720_000_000, waiting=True)
        self.assertTrue(out["reachable"])
        self.assertTrue(out["waiting"])

    async def test_the_rest_is_never_below_zero(self) -> None:
        self.lay_out({50: ("ollama", 1, 6_000_000)})
        out = await self.ask(720_000_000)
        self.assertEqual(out["other_bytes"], 0)

    async def test_an_unreadable_total_or_free_leaves_the_rest_unknown(self) -> None:
        self.lay_out()
        for body in ("MemFree: 1 kB\n", "MemTotal: 5 kB\n", ""):
            self.meminfo.write_text(body, encoding="ascii")
            out = await self.ask(720_000_000)
            self.assertIsNone(out["other_bytes"], body)
            self.assertEqual(out["loaded_bytes"], (100_000 + 2_350_000) * KB)

    async def test_a_missing_meminfo_leaves_total_free_and_the_rest_unknown(self) -> None:
        self.meminfo.unlink()
        out = await self.ask(720_000_000)
        self.assertEqual((out["total_bytes"], out["free_bytes"], out["other_bytes"]), (None, None, None))
        self.assertEqual(out["loaded_bytes"], 720_000_000)


class TheAisShare(_Case):
    async def test_with_ollama_found_it_is_the_servers_tree_not_ollamas_own_number(self) -> None:
        self.lay_out()
        out = await self.ask(720_000_000)
        self.assertEqual(out["loaded_bytes"], (100_000 + 2_350_000) * KB)

    async def test_with_ollama_not_found_it_is_ollamas_own_number(self) -> None:
        self.lay_out({1: ("systemd", 0, 9000), 77: (MARKER, 1, 3_000_000)})
        out = await self.ask(720_000_000)
        self.assertEqual(out["loaded_bytes"], 720_000_000)

    async def test_with_no_proc_folder_it_is_ollamas_own_number(self) -> None:
        out = await self.ask(720_000_000)  # nothing was laid out
        self.assertEqual(out["loaded_bytes"], 720_000_000)

    async def test_nothing_loaded_stays_nothing_and_no_program_is_looked_at(self) -> None:
        self.lay_out()
        recorder = Recorder()
        with patch.object(ollama_tree_memory, "open", recorder, create=True):
            out = await self.ask(0)
        self.assertEqual(out["loaded_bytes"], 0)
        self.assertEqual(out["other_bytes"], (TOTAL_KB - FREE_KB) * KB)
        self.assertEqual(recorder.paths, [])

    async def test_a_silent_ollama_reads_nothing_loaded(self) -> None:
        self.lay_out()
        out = await self.ask(0, reachable=False)
        self.assertFalse(out["reachable"])
        self.assertEqual(out["loaded_bytes"], 0)


class OnlyNumbersLeave(_Case):
    async def test_no_name_number_or_path_is_in_the_reply_or_the_log(self) -> None:
        self.lay_out()
        with self.assertNoLogs(level="DEBUG"):
            out = await self.ask(720_000_000)
        text = json.dumps(out)
        for needle in (MARKER, "ollama", "SECRET", str(self.root), "systemd"):
            self.assertNotIn(needle, text)
        allowed = {"reachable", "loaded_bytes", "waiting", "total_bytes", "free_bytes", "other_bytes", "game_bytes", "game_state"}
        self.assertEqual(set(out), allowed)
        for key, value in out.items():
            self.assertTrue(value is None or isinstance(value, (bool, int)) or value == "off", f"{key}: {value!r}")

    async def test_no_file_of_a_program_that_is_not_ollamas_is_opened_beyond_its_stat(self) -> None:
        self.lay_out()
        recorder = Recorder()
        with patch.object(ollama_tree_memory, "open", recorder, create=True):
            await self.ask(720_000_000)
        for stranger in (1, 77):
            self.assertEqual(recorder.opened(self.root, stranger), {"stat"}, f"process {stranger}")
        for member in (50, 51):
            self.assertEqual(recorder.opened(self.root, member), {"stat", "status"}, f"process {member}")

    async def test_a_failure_inside_the_reading_still_gives_the_reply_and_never_raises(self) -> None:
        with patch.object(memory_split, "_measure", side_effect=RuntimeError("boom")):
            out = await self.ask(720_000_000)
        self.assertEqual(out["loaded_bytes"], 720_000_000)
        self.assertEqual((out["total_bytes"], out["free_bytes"], out["other_bytes"]), (None, None, None))
        self.assertNotIn("boom", json.dumps(out))


class NoAddressStaysSo(unittest.TestCase):
    def test_the_method_still_takes_nothing_from_the_screen(self) -> None:
        import inspect

        self.assertEqual(list(inspect.signature(Plugin.get_ollama_memory_in_use).parameters), ["self"])
        self.assertEqual(list(inspect.signature(memory_split.add_memory_split).parameters), ["reading"])


if __name__ == "__main__":
    unittest.main()
