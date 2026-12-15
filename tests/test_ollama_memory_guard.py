"""The low-memory warning (plan 104 lane G1): free memory is read before the Deck's own AI loads.

Two levels. The check on its own (memory and Ollama stood in), and the real ``run_ask_ollama``, which is
the level the Deck check looks at: a short Deck gets the warning and the model is never called; a model
that is already loaded answers; "Ask anyway" answers once and the next question warns again; the AI on a
PC is never checked; an unreadable ``/proc/meminfo`` never warns.
"""

from __future__ import annotations

import json
import os
import re
import sys
import tempfile
import threading
import time
import unittest
from pathlib import Path
from typing import Any, Optional
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()

from backend.ask.ollama_ask_service import run_ask_ollama  # noqa: E402
from backend.ollama import ollama_memory_guard as guard  # noqa: E402
from test_chat_sum_up_job import (  # noqa: E402  (the neighbouring tests' set-up, reused)
    _FIXED_MODEL_AND_WINDOW,
    ChatSlotJobTestCase,
    SummaryOutcome,
    _seed_chat,
)
from test_ollama_ask_service import _FakePlugin  # noqa: E402

DECK = "127.0.0.1:11434"
MODEL = "gemma4:e2b-it-qat"
MB = 1024 * 1024
# The Deck's own readings (plan 104 block D0a, 2026-11-15, plan104-P104-M-MEMORY-try2.json), in MB.
DECK_INSTALLED_MB = 4135  # gemma4:e2b-it-qat in /api/tags: 4,336,358,185 bytes
DECK_REPORTED_MB = 2189  # what /api/ps said was loaded: 2,295,311,891 bytes
DECK_GOD_OF_WAR_MB = 4885  # MemAvailable with God of War running, the AI unloaded
DECK_DRG_SURVIVOR_MB = 8682  # the same with Deep Rock Galactic: Survivor running


def _health(installed_mb: int = 4336, loaded: Optional[dict[str, int]] = None) -> dict[str, Any]:
    """What ``probe_ollama_health`` hands back: the installed sizes and the loaded rows."""
    ps = [{"name": n, "size_bytes": mb * MB, "size_vram_bytes": 0} for n, mb in (loaded or {}).items()]
    return {"version": "0", "models": [MODEL], "model_sizes": {MODEL: installed_mb * MB}, "ps_loaded": ps}


class _Standins(unittest.TestCase):
    """Memory and Ollama stood in; the armed mark and the remembered sizes start clean."""

    def setUp(self) -> None:
        guard.reset_for_tests()
        self.addCleanup(guard.reset_for_tests)
        self.available_mb: Optional[int] = 3500
        self.health: Any = _health()
        for target, value in (
            ("read_available_mb", lambda *a, **k: self.available_mb),
            ("probe_ollama_health", self._probe),
        ):
            patcher = patch.object(guard, target, side_effect=value)
            patcher.start()
            self.addCleanup(patcher.stop)
        self.addCleanup(lambda: os.environ.pop(guard.MEMORY_LIMIT_ENV, None))
        os.environ.pop(guard.MEMORY_LIMIT_ENV, None)

    def _probe(self, *_a: Any, **_k: Any) -> dict[str, Any]:
        if isinstance(self.health, Exception):
            raise self.health
        return self.health


class CheckTests(_Standins):
    def test_short_when_loading_would_leave_less_than_the_limit(self) -> None:
        verdict = guard.check_memory_for_model(f"http://{DECK}", MODEL)
        assert verdict is not None
        self.assertTrue(verdict.short)
        self.assertEqual(verdict.available_mb, 3500)
        self.assertEqual(verdict.needed_mb, round(4336 * guard.LOAD_SIZE_FACTOR))
        self.assertLess(verdict.left_mb, guard.MEMORY_LIMIT_MB)

    def test_not_short_on_an_idle_deck(self) -> None:
        self.available_mb = 12000
        verdict = guard.check_memory_for_model(f"http://{DECK}", MODEL)
        assert verdict is not None
        self.assertFalse(verdict.short)

    def test_a_model_already_loaded_is_never_short(self) -> None:
        self.health = _health(loaded={MODEL: 5800})
        self.available_mb = 900
        verdict = guard.check_memory_for_model(f"http://{DECK}", MODEL)
        assert verdict is not None
        self.assertTrue(verdict.loaded_already)
        self.assertFalse(verdict.short)

    def test_a_reported_size_bigger_than_the_estimate_wins(self) -> None:
        self.health = _health(loaded={MODEL: 7000})
        guard.check_memory_for_model(f"http://{DECK}", MODEL)  # remembers 7,000 MB
        self.health = _health()  # unloaded since
        self.available_mb = 9000
        verdict = guard.check_memory_for_model(f"http://{DECK}", MODEL)
        assert verdict is not None
        self.assertEqual(verdict.needed_mb, 7000)
        self.assertEqual(verdict.need_from, "loaded size seen earlier")
        self.assertFalse(verdict.short)  # 9,000 - 7,000 = 2,000: exactly the limit, not under it

    def test_a_reported_size_smaller_than_the_estimate_loses_to_it(self) -> None:
        """The Deck's own reading: Ollama said 2.3 GB loaded, the Deck's memory fell by about 5.9 GB."""
        self.health = _health(installed_mb=DECK_INSTALLED_MB, loaded={MODEL: DECK_REPORTED_MB})
        guard.check_memory_for_model(f"http://{DECK}", MODEL)  # Ollama reports 2,189 MB; remembered
        self.health = _health(installed_mb=DECK_INSTALLED_MB)  # unloaded since
        self.available_mb = DECK_GOD_OF_WAR_MB
        verdict = guard.check_memory_for_model(f"http://{DECK}", MODEL)
        assert verdict is not None
        self.assertEqual(verdict.needed_mb, round(DECK_INSTALLED_MB * guard.LOAD_SIZE_FACTOR))
        self.assertEqual(verdict.need_from, f"installed size x {guard.LOAD_SIZE_FACTOR}")
        self.assertTrue(verdict.short)

    def test_the_decks_numbers_god_of_war_warns_and_drg_survivor_does_not(self) -> None:
        """Plan 104 block D0a, 2026-11-15 (plan104-P104-M-MEMORY-try2.json): free memory with each game running."""
        self.health = _health(installed_mb=DECK_INSTALLED_MB)
        for game, available, short in (
            ("God of War", DECK_GOD_OF_WAR_MB, True),
            ("Deep Rock Galactic: Survivor", DECK_DRG_SURVIVOR_MB, False),
        ):
            self.available_mb = available
            verdict = guard.check_memory_for_model(f"http://{DECK}", MODEL)
            assert verdict is not None
            self.assertGreaterEqual(verdict.needed_mb, 5800, game)
            self.assertEqual(verdict.short, short, f"{game}: {available} MB free, need {verdict.needed_mb}")

    def test_the_ai_on_a_pc_is_never_checked(self) -> None:
        with patch.object(guard, "read_available_mb", side_effect=AssertionError("must not read memory")):
            self.assertIsNone(guard.check_memory_for_model("http://192.168.1.20:11434", MODEL))

    def test_an_unreadable_meminfo_never_warns(self) -> None:
        self.available_mb = None
        self.assertIsNone(guard.check_memory_for_model(f"http://{DECK}", MODEL))

    def test_a_silent_ollama_never_warns(self) -> None:
        self.health = OSError("connection refused")
        self.assertIsNone(guard.check_memory_for_model(f"http://{DECK}", MODEL))

    def test_a_model_with_no_installed_size_never_warns(self) -> None:
        self.health = {"version": "0", "models": [], "model_sizes": {}, "ps_loaded": []}
        self.assertIsNone(guard.check_memory_for_model(f"http://{DECK}", MODEL))

    def test_the_test_switch_raises_the_limit_and_off_by_default_changes_nothing(self) -> None:
        self.available_mb = 12000
        self.assertEqual(guard.memory_limit_mb(), guard.MEMORY_LIMIT_MB)
        self.assertFalse(guard.check_memory_for_model(f"http://{DECK}", MODEL).short)  # type: ignore[union-attr]
        os.environ[guard.MEMORY_LIMIT_ENV] = "11000"
        self.assertEqual(guard.memory_limit_mb(), 11000)
        self.assertTrue(guard.check_memory_for_model(f"http://{DECK}", MODEL).short)  # type: ignore[union-attr]

    def test_nonsense_in_the_test_switch_is_ignored(self) -> None:
        for bad in ("", "abc", "-5", "0", "99999999"):
            os.environ[guard.MEMORY_LIMIT_ENV] = bad
            self.assertEqual(guard.memory_limit_mb(), guard.MEMORY_LIMIT_MB, bad)

    def test_the_test_switch_can_be_a_file_in_the_settings_folder(self) -> None:
        with tempfile.TemporaryDirectory() as folder:
            self.assertEqual(guard.memory_limit_mb(folder), guard.MEMORY_LIMIT_MB)
            Path(folder, guard.MEMORY_LIMIT_FILE).write_text("11000\n", encoding="utf-8")
            self.assertEqual(guard.memory_limit_mb(folder), 11000)


# The Deck's own reading beside Deep Rock Galactic: Survivor (workshop test-evidence plan110b-P110B-S0-MODEL-A.json): qwen3:1.7b is 1,359,293,444
# bytes installed (1,296 MB) and Ollama reported 5,106 MB loaded; installed size x 1.42 would have said 1,840.
SMALL = "qwen3:1.7b"
SMALL_INSTALLED_BYTES = 1_359_293_444
SMALL_LOADED_MB = 5106


def _small_health(loaded: bool, installed_bytes: int = SMALL_INSTALLED_BYTES) -> dict[str, Any]:
    ps = [{"name": SMALL, "size_bytes": SMALL_LOADED_MB * MB, "size_vram_bytes": 0}] if loaded else []
    return {"version": "0", "models": [SMALL], "model_sizes": {SMALL: installed_bytes}, "ps_loaded": ps}


class SavedSizeTests(_Standins):
    """The sizes the guard learned are kept in the settings folder, so a plugin reload does not forget them."""

    def setUp(self) -> None:
        super().setUp()
        self._folder = tempfile.TemporaryDirectory()
        self.addCleanup(self._folder.cleanup)
        self.folder = self._folder.name
        guard.save_sizes_in_for_tests(self.folder)
        self.available_mb = 9000

    def _learn_then_reload(self) -> None:
        """A question asked while the model is loaded teaches the size; then the plugin reloads and the AI is unloaded."""
        self.health = _small_health(loaded=True)
        guard.check_memory_for_model(f"http://{DECK}", SMALL)
        guard.reset_for_tests()  # a reload: nothing in memory
        guard.save_sizes_in_for_tests(self.folder)
        self.health = _small_health(loaded=False)

    def test_after_a_reload_the_next_check_uses_the_size_ollama_reported_not_installed_times_1_42(self) -> None:
        """The Deck check: two questions, a plugin reload and the AI unloaded; the warning's "AI needs about" is Ollama's number."""
        self._learn_then_reload()
        verdict = guard.check_memory_for_model(f"http://{DECK}", SMALL)
        assert verdict is not None
        self.assertEqual(verdict.needed_mb, SMALL_LOADED_MB)
        self.assertNotEqual(verdict.needed_mb, round(1296 * guard.LOAD_SIZE_FACTOR))
        self.assertEqual(verdict.need_from, "loaded size seen earlier")
        self.assertIn(f"the AI needs about {SMALL_LOADED_MB:,} MB", guard.low_memory_message(verdict))

    def test_without_the_saved_file_the_first_check_after_a_reload_still_guesses_from_the_installed_size(self) -> None:
        self._learn_then_reload()
        os.remove(os.path.join(self.folder, "ollama_loaded_sizes.json"))
        guard.reset_for_tests()
        guard.save_sizes_in_for_tests(self.folder)
        verdict = guard.check_memory_for_model(f"http://{DECK}", SMALL)
        assert verdict is not None
        self.assertEqual(verdict.needed_mb, round(1296 * guard.LOAD_SIZE_FACTOR))

    def test_a_model_downloaded_again_with_another_size_drops_its_old_number(self) -> None:
        self._learn_then_reload()
        same = guard.check_memory_for_model(f"http://{DECK}", SMALL)
        assert same is not None
        self.assertEqual(same.needed_mb, SMALL_LOADED_MB)  # the saved number is there for the same build
        self.health = _small_health(loaded=False, installed_bytes=SMALL_INSTALLED_BYTES + 4096)
        verdict = guard.check_memory_for_model(f"http://{DECK}", SMALL)
        assert verdict is not None
        self.assertEqual(verdict.needed_mb, round((SMALL_INSTALLED_BYTES + 4096) // MB * guard.LOAD_SIZE_FACTOR))
        self.health = _small_health(loaded=False)  # the old build is back: the number was dropped, not kept for it
        again = guard.check_memory_for_model(f"http://{DECK}", SMALL)
        assert again is not None
        self.assertEqual(again.needed_mb, round(1296 * guard.LOAD_SIZE_FACTOR))

    def test_a_broken_hostile_or_huge_file_never_warns_wrongly_and_never_raises(self) -> None:
        path = os.path.join(self.folder, "ollama_loaded_sizes.json")
        loud = {"version": 1, "sizes": {SMALL: {"installed_bytes": SMALL_INSTALLED_BYTES, "loaded_mb": 10**9}}}
        for raw in (
            b"", b"{not json", b"\xff\xfe\x00", b"[]", b'{"version": 2, "sizes": {}}', b"[" * 5000,
            json.dumps(loud).encode(), b" " * 100_000 + json.dumps(loud).encode(),
        ):
            Path(path).write_bytes(raw)
            guard.reset_for_tests()
            guard.save_sizes_in_for_tests(self.folder)
            self.health = _small_health(loaded=False)
            verdict = guard.check_memory_for_model(f"http://{DECK}", SMALL)
            assert verdict is not None
            self.assertEqual(verdict.needed_mb, round(1296 * guard.LOAD_SIZE_FACTOR), raw[:20])
            self.assertFalse(verdict.short)

    def test_the_file_holds_only_names_and_numbers(self) -> None:
        self.health = _small_health(loaded=True)
        guard.check_memory_for_model(f"http://{DECK}", SMALL)
        document = json.loads(Path(self.folder, "ollama_loaded_sizes.json").read_text(encoding="utf-8"))
        self.assertEqual(
            document, {"version": 1, "sizes": {SMALL: {"installed_bytes": SMALL_INSTALLED_BYTES, "loaded_mb": SMALL_LOADED_MB}}}
        )
        self.assertEqual(os.listdir(self.folder), ["ollama_loaded_sizes.json"])

    def test_a_folder_that_cannot_be_written_never_stops_a_question(self) -> None:
        blocker = Path(self.folder, "blocker")
        blocker.write_text("a file where a folder should be", encoding="utf-8")
        guard.save_sizes_in_for_tests(str(blocker / "inside"))
        self.health = _small_health(loaded=True)
        verdict = guard.check_memory_for_model(f"http://{DECK}", SMALL)
        assert verdict is not None
        self.assertTrue(verdict.loaded_already)

    def test_the_plugins_own_settings_folder_is_the_one_used_when_nothing_overrides_it(self) -> None:
        """The real path: no switch set, the Deck's settings folder (the decky stand-in) points at a temp folder."""
        guard.reset_for_tests()
        guard._folder_override = None  # what production runs with
        with patch.object(guard.decky, "DECKY_PLUGIN_SETTINGS_DIR", self.folder):
            self.health = _small_health(loaded=True)
            guard.check_memory_for_model(f"http://{DECK}", SMALL)
            self.assertTrue(os.path.isfile(os.path.join(self.folder, "ollama_loaded_sizes.json")))
            guard.reset_for_tests()  # a reload
            guard._folder_override = None
            self.health = _small_health(loaded=False)
            verdict = guard.check_memory_for_model(f"http://{DECK}", SMALL)
        assert verdict is not None
        self.assertEqual(verdict.needed_mb, SMALL_LOADED_MB)

    def test_a_second_check_during_the_first_read_waits_for_the_saved_numbers(self) -> None:
        self._learn_then_reload()
        saw: list[bool] = []
        real_read = guard.read_sizes

        def slow_read(folder: str) -> Any:
            other = threading.Thread(target=lambda: (guard._merge_saved_sizes(), saw.append(SMALL in guard._remembered)))
            other.start()
            other.join(0.3)  # the other check is held at the lock while this read is still going
            found = real_read(folder)
            self.assertEqual(saw, [])
            return found

        with patch.object(guard, "read_sizes", side_effect=slow_read):
            guard._merge_saved_sizes()
        for _ in range(100):
            if saw:
                break
            time.sleep(0.01)
        self.assertEqual(saw, [True])

    def test_tests_do_not_write_the_real_settings_folder_unless_pointed_elsewhere(self) -> None:
        guard.reset_for_tests()
        self.health = _small_health(loaded=True)
        guard.check_memory_for_model(f"http://{DECK}", SMALL)
        self.assertEqual(os.listdir(self.folder), [])


class LoadFactorTableTests(_Standins):
    """The per-model table is read by the guard itself, not handed over by another file."""

    def test_a_factor_in_the_guards_own_table_is_used_without_the_auto_file_ever_being_imported(self) -> None:
        self.available_mb = 9000
        with patch.dict(sys.modules):
            sys.modules.pop("backend.ollama.auto_small_model", None)
            with patch.dict(guard.LOAD_FACTOR_BY_TAG, {MODEL: 3.9}):
                verdict = guard.check_memory_for_model(f"http://{DECK}", MODEL)
            self.assertNotIn("backend.ollama.auto_small_model", sys.modules)
        assert verdict is not None
        self.assertEqual(verdict.needed_mb, round(4336 * 3.9))
        self.assertEqual(verdict.need_from, "installed size x 3.9")

    def test_the_table_has_no_hand_over_and_a_model_not_in_it_keeps_the_general_factor(self) -> None:
        self.assertFalse(hasattr(guard, "use_load_factors"))
        verdict = guard.check_memory_for_model(f"http://{DECK}", MODEL)
        assert verdict is not None
        self.assertEqual(verdict.needed_mb, round(4336 * guard.LOAD_SIZE_FACTOR))


class MeminfoTests(unittest.TestCase):
    def test_meminfo_is_read_as_available_not_free(self) -> None:
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder, "meminfo")
            path.write_text("MemTotal: 16000000 kB\nMemFree: 100000 kB\nMemAvailable: 3584000 kB\n")
            self.assertEqual(guard.read_available_mb(str(path)), 3500)
            path.write_text("MemTotal: 1 kB\n")
            self.assertIsNone(guard.read_available_mb(str(path)))
            self.assertIsNone(guard.read_available_mb(str(Path(folder, "nope"))))


class ArmedMarkTests(unittest.TestCase):
    def setUp(self) -> None:
        guard.reset_for_tests()
        self.addCleanup(guard.reset_for_tests)

    def test_armed_lasts_sixty_seconds_and_is_used_up_by_the_next_ask(self) -> None:
        guard.arm_ask_anyway(now=100.0)
        self.assertTrue(guard.consume_ask_anyway(now=130.0))
        self.assertFalse(guard.consume_ask_anyway(now=131.0))

    def test_an_old_mark_has_lapsed(self) -> None:
        guard.arm_ask_anyway(now=100.0)
        self.assertFalse(guard.consume_ask_anyway(now=100.0 + guard.ASK_ANYWAY_SECONDS + 1))

    def test_nothing_armed_means_not_armed(self) -> None:
        self.assertFalse(guard.consume_ask_anyway(now=1.0))

    def test_a_mark_armed_before_a_sleep_has_expired_when_the_deck_wakes(self) -> None:
        """The clock keeps counting while the Deck sleeps, so an unused mark cannot look fresh after a long sleep."""
        clock = iter([1000.0, 1000.0 + 8 * 3600])  # armed, then the first ask after eight hours of sleep
        with patch.object(guard, "_now", side_effect=lambda: next(clock)):
            guard.arm_ask_anyway()
            self.assertFalse(guard.consume_ask_anyway())

    def test_the_clock_is_the_one_that_counts_sleep_and_falls_back_to_wall_time(self) -> None:
        with patch.object(time, "clock_gettime", create=True, side_effect=lambda which: 42.5 if which == 7 else -1.0),                 patch.object(time, "CLOCK_BOOTTIME", 7, create=True):
            self.assertEqual(guard._now(), 42.5)
        with patch.object(time, "clock_gettime", create=True, side_effect=OSError("no such clock")),                 patch.object(time, "CLOCK_BOOTTIME", 7, create=True), patch.object(time, "time", return_value=9.0):
            self.assertEqual(guard._now(), 9.0)
        with patch.object(time, "clock_gettime", create=True, side_effect=AttributeError("none")),                 patch.object(time, "time", return_value=11.0):
            self.assertEqual(guard._now(), 11.0)


class ArmMethodTests(unittest.IsolatedAsyncioTestCase):
    async def test_the_plugin_method_the_row_calls_arms_the_one_shot(self) -> None:
        guard.reset_for_tests()
        self.addCleanup(guard.reset_for_tests)
        from main import Plugin

        self.assertFalse(guard.consume_ask_anyway())
        await Plugin().arm_ollama_ask_anyway()
        self.assertTrue(guard.consume_ask_anyway())
        self.assertFalse(guard.consume_ask_anyway())


class AskedAnywayMarkTests(unittest.IsolatedAsyncioTestCase):
    """Plan 108b lane A2: the Ask in flight remembers it was asked anyway, and the Ask's end reads it once."""

    def setUp(self) -> None:
        guard.reset_for_tests()
        self.addCleanup(guard.reset_for_tests)

    async def _warn(self, base: str = DECK) -> Optional[dict[str, Any]]:
        with patch.object(guard, "check_memory_for_model", return_value=None):
            return await guard.ask_memory_warning(base, MODEL, {}, {})

    def test_nothing_is_marked_before_any_ask(self) -> None:
        self.assertFalse(guard.take_asked_anyway())

    async def test_an_ask_that_was_asked_anyway_is_marked_and_the_mark_is_read_once(self) -> None:
        guard.arm_ask_anyway()
        self.assertIsNone(await self._warn())
        self.assertTrue(guard.take_asked_anyway())
        self.assertFalse(guard.take_asked_anyway())

    async def test_an_ordinary_ask_is_never_marked(self) -> None:
        self.assertIsNone(await self._warn())
        self.assertFalse(guard.take_asked_anyway())

    async def test_the_mark_does_not_survive_into_the_next_ask(self) -> None:
        guard.arm_ask_anyway()
        await self._warn()
        self.assertTrue(guard.take_asked_anyway())
        await self._warn()  # the next Ask, not asked anyway
        self.assertFalse(guard.take_asked_anyway())

    async def test_an_asked_anyway_ask_with_the_ai_on_a_pc_is_not_marked(self) -> None:
        guard.arm_ask_anyway()
        await self._warn("192.168.1.20:11434")
        self.assertFalse(guard.take_asked_anyway())

    async def test_an_old_arming_that_lapsed_is_not_marked(self) -> None:
        guard.arm_ask_anyway(now=1.0)
        with patch.object(guard, "_now", return_value=1.0 + guard.ASK_ANYWAY_SECONDS + 5):
            await self._warn()
        self.assertFalse(guard.take_asked_anyway())

    async def test_reset_for_tests_clears_the_mark(self) -> None:
        guard.arm_ask_anyway()
        await self._warn()
        guard.reset_for_tests()
        self.assertFalse(guard.take_asked_anyway())


class WarningWordsTests(unittest.TestCase):
    def test_the_screens_opening_words_match_the_back_end(self) -> None:
        """The "Ask anyway" row finds the warning by its opening; the two must not drift."""
        ts = (Path(__file__).resolve().parent.parent / "src" / "features" / "answer" / "transcript"
              / "lowMemoryNotice.ts").read_text(encoding="utf-8")
        found = re.search(r'LOW_MEMORY_MESSAGE_START\s*=\s*"([^"]+)"', ts)
        self.assertIsNotNone(found)
        self.assertEqual(found.group(1), guard.LOW_MEMORY_MESSAGE_START)  # type: ignore[union-attr]

    def test_the_screens_room_bar_reads_the_four_numbers_back_out_of_the_words(self) -> None:
        """Plan 110c lane MC: the room bar in the warning reads its numbers from these words. Its pattern is read out of
        lowMemoryRoomBar.tsx and run over both endings; the numbers it finds must be the marker's, so a reworded
        sentence fails here instead of quietly dropping the bar from the screen."""
        ts = (Path(__file__).resolve().parent.parent / "src" / "features" / "answer" / "transcript"
              / "lowMemoryRoomBar.tsx").read_text(encoding="utf-8")
        found = re.search(r"const WARNING_NUMBERS =\s*/(.+)/;", ts)
        self.assertIsNotNone(found, "the room bar's pattern is not where this test looks for it")
        pattern = re.compile(found.group(1))  # type: ignore[union-attr]
        for free, need, kept in ((3500, 5872, 2000), (6601, 5872, 2000), (12_345, 11_000, 2000)):
            marker = {"available_mb": free, "needed_mb": need, "left_mb": free - need, "limit_mb": kept}
            words = guard.low_memory_words(marker)
            got = pattern.search(words)
            self.assertIsNotNone(got, words)
            numbers = [None if g is None else int(g.replace(",", "")) for g in got.groups()]  # type: ignore[union-attr]
            left = marker["left_mb"] if marker["left_mb"] > 0 else None  # "more than is free" carries no number
            self.assertEqual(numbers, [free, need, left, kept], words)

    def test_the_warning_says_what_is_free_what_is_needed_what_helps_and_the_risk(self) -> None:
        verdict = guard.MemoryVerdict(
            short=True, available_mb=3500, needed_mb=5800, left_mb=-2300, limit_mb=2000, model=MODEL,
            loaded_already=False, need_from="installed size x 1.42",
        )
        text = guard.low_memory_message(verdict)
        self.assertTrue(text.startswith(guard.LOW_MEMORY_MESSAGE_START))
        for part in ("3,500 MB", "5,800 MB", "close the game", "smaller model", "Ollama tab", "on a PC", "freeze"):
            self.assertIn(part, text)


    def test_the_words_built_from_the_marker_are_exactly_todays_words(self) -> None:
        """Plan 110b lane AB: the warning's words now come from four numbers, and read the same as before."""
        short = guard.MemoryVerdict(
            short=True, available_mb=3500, needed_mb=5800, left_mb=-2300, limit_mb=2000, model=MODEL,
            loaded_already=False, need_from="installed size x 1.42",
        )
        tight = guard.MemoryVerdict(
            short=True, available_mb=7000, needed_mb=5872, left_mb=1128, limit_mb=2000, model=MODEL,
            loaded_already=False, need_from="installed size x 1.42",
        )
        self.assertEqual(
            guard.low_memory_words(guard.low_memory_marker(short)),
            "Not enough free memory to start the AI. The Deck has about 3,500 MB free and the AI needs about 5,800 MB, "
            "so loading it would use more than is free (bonsAI keeps at least 2,000 MB back). "
            "To make room, close the game, pick a smaller model on the Ollama tab, or use the AI on a PC. "
            "Asking anyway may freeze the Deck.",
        )
        self.assertIn("loading it would leave only about 1,128 MB", guard.low_memory_words(guard.low_memory_marker(tight)))
        self.assertEqual(guard.low_memory_message(short), guard.low_memory_words(guard.low_memory_marker(short)))

    def test_the_marker_is_four_whole_numbers_and_no_words(self) -> None:
        verdict = guard.MemoryVerdict(
            short=True, available_mb=3500, needed_mb=5872, left_mb=-2372, limit_mb=2000, model=MODEL,
            loaded_already=False, need_from="installed size x 1.42",
        )
        marker = guard.low_memory_marker(verdict)
        self.assertEqual(marker, {"available_mb": 3500, "needed_mb": 5872, "left_mb": -2372, "limit_mb": 2000})
        self.assertTrue(all(type(value) is int for value in marker.values()))


class AskLevelTests(_Standins, unittest.IsolatedAsyncioTestCase):
    """Through the real ``run_ask_ollama``: what the Deck check looks at."""

    async def _ask(self, pc_ip: str = DECK) -> tuple[dict[str, Any], list[str]]:
        model_calls: list[str] = []

        def fake_post(url: str, model_name: str, *args: Any, **kwargs: Any) -> dict[str, Any]:
            model_calls.append(model_name)
            return {"success": True, "status": 200, "model": model_name, "response": "ok", "assistant_raw": "ok"}

        with (
            patch("backend.ask.ollama_ask_service.list_installed_ollama_tags", return_value=[MODEL]),
            patch("backend.ask.ollama_ask_service.probe_ollama_http_ok", return_value=True),
            patch("backend.media.screenshot_media.prepare_attachment_images", return_value=([], [], [])),
            patch("backend.ask.ollama_ask_service.post_ollama_chat", side_effect=fake_post),
            patch("backend.chats.chat_memory_step.choose_window_tokens", return_value=4096),
        ):
            out = await run_ask_ollama(_FakePlugin(), "hello", pc_ip, "", "", request_timeout_seconds=30)
        return out, model_calls

    async def test_short_and_not_loaded_warns_and_calls_no_model(self) -> None:
        out, calls = await self._ask()
        self.assertFalse(out["success"])
        self.assertTrue(str(out["response"]).startswith(guard.LOW_MEMORY_MESSAGE_START))
        self.assertEqual(calls, [])
        self.assertIsNone(out["model_policy_disclosure"])
        check = out["ask_diagnostics"]["memory_check"]
        self.assertEqual((check["available_mb"], check["short"]), (3500, True))
        self.assertIn("elapsed_seconds", out["ask_diagnostics"])  # the warning ends the turn like the other early returns

    async def test_the_warning_carries_the_real_marker_with_the_checks_numbers(self) -> None:
        """Plan 110b lane AB: a refusal has a ``low_memory`` marker, so nothing finds the warning by its opening words."""
        out, _ = await self._ask()
        marker = out["low_memory"]
        self.assertEqual(set(marker), {"available_mb", "needed_mb", "left_mb", "limit_mb"})
        self.assertEqual(marker["available_mb"], 3500)
        self.assertEqual(marker["needed_mb"], round(4336 * guard.LOAD_SIZE_FACTOR))
        self.assertEqual(marker["left_mb"], marker["available_mb"] - marker["needed_mb"])
        self.assertEqual(marker["limit_mb"], guard.MEMORY_LIMIT_MB)
        self.assertEqual(out["response"], guard.low_memory_words(marker))

    async def test_an_answer_has_no_marker(self) -> None:
        self.available_mb = 12000
        out, _ = await self._ask()
        self.assertNotIn("low_memory", out)

    async def test_already_loaded_answers(self) -> None:
        self.health = _health(loaded={MODEL: 5800})
        self.available_mb = 900
        out, calls = await self._ask()
        self.assertTrue(out["success"])
        self.assertEqual(calls, [MODEL])

    async def test_plenty_of_memory_answers(self) -> None:
        self.available_mb = 12000
        out, calls = await self._ask()
        self.assertTrue(out["success"])
        self.assertEqual(calls, [MODEL])
        self.assertFalse(out["ask_diagnostics"]["memory_check"]["short"])

    async def test_ask_anyway_answers_once_and_the_next_ask_warns_again(self) -> None:
        guard.arm_ask_anyway()
        first, first_calls = await self._ask()
        self.assertTrue(first["success"])
        self.assertEqual(first_calls, [MODEL])
        self.assertTrue(first["ask_diagnostics"]["memory_check"]["asked_anyway"])
        second, second_calls = await self._ask()
        self.assertFalse(second["success"])
        self.assertEqual(second_calls, [])

    async def test_the_ai_on_a_pc_is_never_checked(self) -> None:
        with patch.object(guard, "read_available_mb", side_effect=AssertionError("must not read memory")):
            out, _calls = await self._ask("192.168.1.20:11434")
        self.assertTrue(out["success"])
        self.assertNotIn("memory_check", out["ask_diagnostics"])

    async def test_an_unreadable_meminfo_never_blocks_an_answer(self) -> None:
        self.available_mb = None
        out, calls = await self._ask()
        self.assertTrue(out["success"])
        self.assertEqual(calls, [MODEL])


class SumUpButtonTests(ChatSlotJobTestCase):
    """The Sum up this chat button: with the Deck short on memory its job refuses and starts nothing."""

    def _short(self, short: Optional[bool]) -> Any:
        verdict = None if short is None else guard.MemoryVerdict(
            short=short, available_mb=3500, needed_mb=5800, left_mb=-2300, limit_mb=2000, model="test-model",
            loaded_already=False, need_from="installed size x 1.42",
        )
        guard.reset_for_tests()
        self.addCleanup(guard.reset_for_tests)
        written: list[int] = []

        async def _write(*_a: Any, **_k: Any) -> SummaryOutcome:
            written.append(1)
            return SummaryOutcome(status="failed", summary=None, seconds=0.0, error="stub")

        for target in (
            patch.object(guard, "check_memory_for_model", return_value=verdict),
            patch("backend.chats.chat_sum_up_job.write_chat_summary", _write),
            patch("backend.chats.chat_sum_up_job._pick_model_and_window", return_value=_FIXED_MODEL_AND_WINDOW),
            patch.object(type(self.plugin), "load_settings", return_value={}),
        ):
            target.start()
            self.addCleanup(target.stop)
        return written

    async def test_short_memory_refuses_with_low_memory_and_starts_no_job(self) -> None:
        written = self._short(True)
        result = await self.plugin.sum_up_chat_slot(_seed_chat(self.tmp, turns=60))
        self.assertEqual(result, {"accepted": False, "status": "low_memory"})
        self.assertIsNone(self.plugin._background_task)
        self.assertEqual(written, [])

    async def test_enough_memory_starts_the_job_as_before(self) -> None:
        self._short(False)
        result = await self.plugin.sum_up_chat_slot(_seed_chat(self.tmp, turns=60))
        self.assertTrue(result["accepted"])
        await self.plugin._background_task

    async def test_a_check_that_cannot_tell_never_refuses(self) -> None:
        self._short(None)
        result = await self.plugin.sum_up_chat_slot(_seed_chat(self.tmp, turns=60))
        self.assertTrue(result["accepted"])
        await self.plugin._background_task

    async def test_a_chat_with_nothing_to_sum_up_still_says_so_when_memory_is_short(self) -> None:
        self._short(True)
        result = await self.plugin.sum_up_chat_slot(_seed_chat(self.tmp, turns=1))
        self.assertEqual(result, {"accepted": False, "status": "nothing_to_do"})


if __name__ == "__main__":
    sys.exit(unittest.main())
