"""The low-memory warning (plan 104 lane G1): free memory is read before the Deck's own AI loads.

Two levels. The check on its own (memory and Ollama stood in), and the real ``run_ask_ollama``, which is
the level the Deck check looks at: a short Deck gets the warning and the model is never called; a model
that is already loaded answers; "Ask anyway" answers once and the next question warns again; the AI on a
PC is never checked; an unreadable ``/proc/meminfo`` never warns.
"""

from __future__ import annotations

import json
import os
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

from backend.ask.low_memory_saved import saved_low_memory  # noqa: E402
from backend.ask.ollama_ask_service import run_ask_ollama  # noqa: E402
from backend.ollama import ollama_memory_guard as guard  # noqa: E402
from backend.ollama.graphics_memory import GraphicsReading, read_graphics_memory  # noqa: E402
from backend.ollama.ollama_keep_alive_rule import note_game_running  # noqa: E402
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
        self.graphics = GraphicsReading(problem="missing")  # a test that is not about graphics memory has none
        note_game_running(False)
        self.addCleanup(note_game_running, False)
        for target, value in (
            ("read_available_mb", lambda *a, **k: self.available_mb),
            ("read_graphics_memory", lambda *a, **k: self.graphics),
            ("probe_ollama_health", self._probe),
        ):
            patcher = patch.object(guard, target, side_effect=value)
            patcher.start()
            self.addCleanup(patcher.stop)
        for switch in (guard.MEMORY_LIMIT_ENV, guard.GRAPHICS_LIMIT_ENV):
            self.addCleanup(os.environ.pop, switch, None)
            os.environ.pop(switch, None)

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
        self.assertEqual(verdict.needed_mb, 4100)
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

    def test_a_reported_size_plus_the_extra_wins_when_it_is_bigger_than_the_row(self) -> None:
        self.health = _health(loaded={MODEL: 4000})
        guard.check_memory_for_model(f"http://{DECK}", MODEL)  # remembers 4,000 MB
        self.health = _health()  # unloaded since
        self.available_mb = 7100
        verdict = guard.check_memory_for_model(f"http://{DECK}", MODEL)
        assert verdict is not None
        self.assertEqual(verdict.needed_mb, 5100)
        self.assertEqual(verdict.need_from, "loaded size seen earlier + 1100")
        self.assertFalse(verdict.short)  # 7,100 - 5,100 = 2,000: exactly the limit, not under it

    def test_a_reported_size_plus_the_extra_loses_to_a_bigger_row(self) -> None:
        """The Deck's own reading: Ollama said 2.2 GB loaded; with the extra that is 3,289 MB, under the row's 4,100."""
        self.health = _health(installed_mb=DECK_INSTALLED_MB, loaded={MODEL: DECK_REPORTED_MB})
        guard.check_memory_for_model(f"http://{DECK}", MODEL)  # Ollama reports 2,189 MB; remembered
        self.health = _health(installed_mb=DECK_INSTALLED_MB)  # unloaded since
        self.available_mb = DECK_GOD_OF_WAR_MB
        verdict = guard.check_memory_for_model(f"http://{DECK}", MODEL)
        assert verdict is not None
        self.assertEqual(verdict.needed_mb, 4100)
        self.assertEqual(verdict.need_from, "measured on the Deck")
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
            self.assertEqual(verdict.needed_mb, 4100, game)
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
            self.assertEqual(guard.graphics_limit_mb(folder), guard.GRAPHICS_LIMIT_MB)  # each file moves its own line

    def test_the_graphics_test_switch_is_the_same_kind_of_file_and_ignores_nonsense(self) -> None:
        with tempfile.TemporaryDirectory() as folder:
            self.assertEqual(guard.graphics_limit_mb(folder), guard.GRAPHICS_LIMIT_MB)
            for text, limit in (("8000\n", 8000), ("abc", 1300), ("-5", 1300), ("0", 1300), ("99999999", 1300), ("", 1300)):
                Path(folder, guard.GRAPHICS_LIMIT_FILE).write_text(text, encoding="utf-8")
                self.assertEqual(guard.graphics_limit_mb(folder), limit, text)
            self.assertEqual(guard.memory_limit_mb(folder), guard.MEMORY_LIMIT_MB)
        self.assertEqual(guard.GRAPHICS_LIMIT_FILE, "ask_graphics_memory_limit_mb")


# The Deck's own reading beside Deep Rock Galactic: Survivor (workshop test-evidence plan110b-P110B-S0-MODEL-A.json): qwen3:1.7b is 1,359,293,444
# bytes installed (1,296 MB) and Ollama reported 5,106 MB loaded; installed size x 1.42 would have said 1,840.
# The need is that report plus 1,100, because Ollama's figure runs short of what the Deck loses; with no report, the row.
SMALL = "qwen3:1.7b"
SMALL_INSTALLED_BYTES = 1_359_293_444
SMALL_LOADED_MB = 5106
SMALL_NEED_MB = 6206
SMALL_ROW_MB = 5700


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
        self.assertEqual(verdict.needed_mb, SMALL_NEED_MB)
        self.assertNotEqual(verdict.needed_mb, SMALL_ROW_MB)
        self.assertEqual(verdict.need_from, "loaded size seen earlier + 1100")
        self.assertEqual(guard.low_memory_marker(verdict)["needed_mb"], SMALL_NEED_MB)  # the bar's "needs"

    def test_the_file_keeps_ollamas_own_number_and_the_extra_is_added_once(self) -> None:
        """The extra is worked out at each check, not saved: five reloads later the need has not crept up."""
        for _ in range(5):
            self._learn_then_reload()
            verdict = guard.check_memory_for_model(f"http://{DECK}", SMALL)
            assert verdict is not None
            self.assertEqual(verdict.needed_mb, SMALL_NEED_MB)
        saved = json.loads(Path(self.folder, "ollama_loaded_sizes.json").read_text(encoding="utf-8"))
        self.assertEqual(saved["sizes"][SMALL]["loaded_mb"], SMALL_LOADED_MB)

    def test_without_the_saved_file_the_first_check_after_a_reload_uses_the_row(self) -> None:
        self._learn_then_reload()
        os.remove(os.path.join(self.folder, "ollama_loaded_sizes.json"))
        guard.reset_for_tests()
        guard.save_sizes_in_for_tests(self.folder)
        verdict = guard.check_memory_for_model(f"http://{DECK}", SMALL)
        assert verdict is not None
        self.assertEqual(verdict.needed_mb, SMALL_ROW_MB)

    def test_a_model_downloaded_again_with_another_size_drops_its_old_number(self) -> None:
        self._learn_then_reload()
        same = guard.check_memory_for_model(f"http://{DECK}", SMALL)
        assert same is not None
        self.assertEqual(same.needed_mb, SMALL_NEED_MB)  # the saved number is there for the same build
        self.health = _small_health(loaded=False, installed_bytes=SMALL_INSTALLED_BYTES + 4096)
        verdict = guard.check_memory_for_model(f"http://{DECK}", SMALL)
        assert verdict is not None
        self.assertEqual(verdict.needed_mb, SMALL_ROW_MB)
        self.health = _small_health(loaded=False)  # the old build is back: the number was dropped, not kept for it
        again = guard.check_memory_for_model(f"http://{DECK}", SMALL)
        assert again is not None
        self.assertEqual(again.needed_mb, SMALL_ROW_MB)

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
            self.assertEqual(verdict.needed_mb, SMALL_ROW_MB, raw[:20])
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
        self.assertEqual(verdict.needed_mb, SMALL_NEED_MB)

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


# The Deck's readings of 2026-12-15 (workshop test-evidence plan111-P111-M8-NOGAME-LOADS.json and -GAME-LOADS.json), in MB.
IDLE_FREE_MB = 11601
GAME_FREE_MB = 7989  # Deep Rock Galactic: Survivor running, the AI not loaded
CRASHER = "qwen3.5:0.8b"  # the model whose load took Steam and the game down on 2026-12-10
CRASHER_INSTALLED_MB = 1260
CRASH_FREE_MB = 1797  # free memory read beside that load


class NeedTests(_Standins):
    """What a load takes: the measured row, Ollama's own report plus an extra, and a worst case when neither is known."""

    def _need(self, model: str, installed_mb: int, reported_mb: int = 0) -> tuple[int, str]:
        guard.reset_for_tests()
        self.available_mb = IDLE_FREE_MB
        sizes = {model: installed_mb * MB}
        if reported_mb:
            row = {"name": model, "size_bytes": reported_mb * MB, "size_vram_bytes": 0}
            self.health = {"models": [model], "model_sizes": sizes, "ps_loaded": [row]}
            guard.check_memory_for_model(f"http://{DECK}", model)
        self.health = {"models": [model], "model_sizes": sizes, "ps_loaded": []}
        verdict = guard.check_memory_for_model(f"http://{DECK}", model)
        assert verdict is not None
        return verdict.needed_mb, verdict.need_from

    def test_each_measured_model_needs_its_rows_number(self) -> None:
        for model, installed, need in (
            ("gemma4:e2b-it-qat", 4135, 4100), ("qwen2.5:1.5b", 940, 2900),
            ("qwen3:1.7b", 1296, 5700), ("qwen3.5:0.8b", 1260, 7300),
        ):
            self.assertEqual(self._need(model, installed), (need, "measured on the Deck"), model)

    def test_a_row_needs_the_exact_name_and_an_installed_size_within_five_percent(self) -> None:
        self.assertEqual(self._need(MODEL, 4341)[0], 4100)  # 4.98 percent more
        self.assertEqual(self._need(MODEL, 4342)[0], 6400)  # 5.01 percent more: another build, so the worst case
        self.assertEqual(self._need(MODEL, 3929)[0], 4100)
        self.assertEqual(self._need(MODEL, 3928)[0], 6400)
        self.assertEqual(self._need("gemma4:e2b", 4135)[0], 6400)

    def test_the_report_plus_the_extra_is_used_when_there_is_no_row_even_under_the_worst_case(self) -> None:
        self.assertEqual(self._need("other:1b", 1000, reported_mb=1500), (2600, "loaded size seen earlier + 1100"))

    def test_the_larger_of_the_row_and_the_report_plus_the_extra(self) -> None:
        self.assertEqual(self._need("qwen3:1.7b", 1296, reported_mb=5075)[0], 6175)
        self.assertEqual(self._need(CRASHER, CRASHER_INSTALLED_MB, reported_mb=4408)[0], 7300)

    def test_a_model_nobody_measured_and_never_loaded_needs_a_worst_case(self) -> None:
        self.assertEqual(self._need("other:1b", 1000), (6400, "worst case, never measured"))
        self.assertEqual(self._need("other:8b", 5000), (7100, "installed size x 1.42"))

    def test_the_table_is_read_by_the_guard_itself_without_the_auto_file_ever_being_imported(self) -> None:
        with patch.dict(sys.modules):
            sys.modules.pop("backend.ollama.auto_small_model", None)
            with patch.dict(guard.NEED_BY_TAG, {"other:1b": (1000, 3333)}):
                self.assertEqual(self._need("other:1b", 1000)[0], 3333)
            self.assertNotIn("backend.ollama.auto_small_model", sys.modules)

    def _short(self, free_mb: int, model: str, installed_mb: int) -> bool:
        self.available_mb = free_mb
        self.health = {"models": [model], "model_sizes": {model: installed_mb * MB}, "ps_loaded": []}
        verdict = guard.check_memory_for_model(f"http://{DECK}", model)
        assert verdict is not None
        return verdict.short

    def test_the_load_that_took_steam_down_is_refused_beside_the_light_game_and_at_the_crashs_own_reading(self) -> None:
        self.assertTrue(self._short(GAME_FREE_MB, CRASHER, CRASHER_INSTALLED_MB))
        self.assertTrue(self._short(CRASH_FREE_MB, CRASHER, CRASHER_INSTALLED_MB))

    def test_the_everyday_model_passes_on_an_idle_deck_and_beside_the_light_game(self) -> None:
        self.assertFalse(self._short(IDLE_FREE_MB, MODEL, DECK_INSTALLED_MB))
        self.assertFalse(self._short(GAME_FREE_MB, MODEL, DECK_INSTALLED_MB))
        self.assertFalse(self._short(6100, MODEL, DECK_INSTALLED_MB))  # exactly the line
        self.assertTrue(self._short(6099, MODEL, DECK_INSTALLED_MB))


GRAPHICS_TOTAL_MB = 8192
IDLE_GRAPHICS_MB = 219  # in use with no game
GAME_GRAPHICS_MB = 1889  # in use beside Deep Rock Galactic: Survivor
UNLISTED = "other:8b"  # 5,000 MB installed: nobody measured it, so it needs 5,000 x 1.42 = 7,100


class _GraphicsStandins(_Standins):
    def _check(self, free_mb: int, used_mb: Optional[int], model: str, installed_mb: int) -> guard.MemoryVerdict:
        self.available_mb = free_mb
        if used_mb is not None:
            self.graphics = GraphicsReading(GRAPHICS_TOTAL_MB, used_mb, "")
        self.health = {"models": [model], "model_sizes": {model: installed_mb * MB}, "ps_loaded": []}
        verdict = guard.check_memory_for_model(f"http://{DECK}", model)
        assert verdict is not None
        return verdict


class GraphicsRuleTests(_GraphicsStandins):
    """A load that fits the Deck's ordinary memory but not its graphics memory is short too."""

    def test_the_readings_of_the_night_give_the_verdicts_the_rules_say(self) -> None:
        for free, used, model, installed, short in (
            (IDLE_FREE_MB, IDLE_GRAPHICS_MB, MODEL, DECK_INSTALLED_MB, False),
            (GAME_FREE_MB, GAME_GRAPHICS_MB, MODEL, DECK_INSTALLED_MB, False),
            (GAME_FREE_MB, GAME_GRAPHICS_MB, CRASHER, CRASHER_INSTALLED_MB, True),
            (CRASH_FREE_MB, GAME_GRAPHICS_MB, CRASHER, CRASHER_INSTALLED_MB, True),
            # 7,989 - 5,700 leaves 2,289, enough; 8,192 - 1,889 - 5,700 leaves 603 of graphics memory, under 1,300.
            (GAME_FREE_MB, GAME_GRAPHICS_MB, SMALL, 1296, True),
            (6100, 2500, MODEL, DECK_INSTALLED_MB, False),
        ):
            for game in (False, True):
                note_game_running(game)
                verdict = self._check(free, used, model, installed)
                self.assertEqual(verdict.short, short, f"{free} free, {used} graphics in use, {model}, game {game}")

    def test_the_line_itself(self) -> None:
        self.assertFalse(self._check(IDLE_FREE_MB, 8192 - 4100 - 1300, MODEL, DECK_INSTALLED_MB).short)
        self.assertTrue(self._check(IDLE_FREE_MB, 8192 - 4100 - 1299, MODEL, DECK_INSTALLED_MB).short)

    def test_unreadable_graphics_memory_leaves_the_decision_to_ordinary_memory(self) -> None:
        note_game_running(True)
        for problem in ("missing", "two cards", "not a number"):
            self.graphics = GraphicsReading(problem=problem)
            self.assertFalse(self._check(GAME_FREE_MB, None, SMALL, 1296).short, problem)
            self.assertFalse(self._check(GAME_FREE_MB, None, MODEL, DECK_INSTALLED_MB).short, problem)
            self.assertTrue(self._check(GAME_FREE_MB, None, CRASHER, CRASHER_INSTALLED_MB).short, problem)

    def test_unreadable_ordinary_memory_never_warns_however_full_graphics_memory_is(self) -> None:
        self.available_mb = None
        self.graphics = GraphicsReading(GRAPHICS_TOTAL_MB, 8000, "")
        self.assertIsNone(guard.check_memory_for_model(f"http://{DECK}", MODEL))

    def test_a_model_already_loaded_is_never_short_of_graphics_memory(self) -> None:
        self.graphics = GraphicsReading(GRAPHICS_TOTAL_MB, 8000, "")
        self.available_mb = IDLE_FREE_MB
        self.health = _health(loaded={MODEL: 2460})
        verdict = guard.check_memory_for_model(f"http://{DECK}", MODEL)
        assert verdict is not None
        self.assertFalse(verdict.short)

    def test_the_ai_on_a_pc_never_reads_graphics_memory(self) -> None:
        with patch.object(guard, "read_graphics_memory", side_effect=AssertionError("must not read it")):
            self.assertIsNone(guard.check_memory_for_model("http://192.168.1.20:11434", MODEL))


class WhenGraphicsMemoryCountsTests(_GraphicsStandins):
    """An unmeasured model's worst case counts against graphics memory only when a game is up; a measured need always does."""

    def test_an_unmeasured_model_on_an_idle_deck_is_judged_on_ordinary_memory_alone(self) -> None:
        verdict = self._check(11600, IDLE_GRAPHICS_MB, UNLISTED, 5000)
        self.assertEqual(verdict.needed_mb, 7100)
        self.assertFalse(verdict.short)

    def test_the_plugins_own_game_flag_brings_graphics_memory_in(self) -> None:
        note_game_running(True)
        self.assertTrue(self._check(11600, 600, UNLISTED, 5000).short)  # 492 left of the 1,300 kept

    def test_without_the_flag_a_thousand_in_use_is_a_game(self) -> None:
        self.assertFalse(self._check(11600, 999, UNLISTED, 5000).short)
        self.assertTrue(self._check(11600, 1000, UNLISTED, 5000).short)

    def test_a_measured_model_is_checked_with_no_game_too(self) -> None:
        self.assertTrue(self._check(IDLE_FREE_MB, IDLE_GRAPHICS_MB, CRASHER, CRASHER_INSTALLED_MB).short)
        for model, installed in ((MODEL, DECK_INSTALLED_MB), ("qwen2.5:1.5b", 940), (SMALL, 1296)):
            self.assertFalse(self._check(IDLE_FREE_MB, IDLE_GRAPHICS_MB, model, installed).short, model)

    def test_another_build_under_a_measured_name_is_an_unmeasured_model(self) -> None:
        self.assertFalse(self._check(IDLE_FREE_MB, IDLE_GRAPHICS_MB, CRASHER, 5000).short)


class TheTighterMemoryIsShownTests(_GraphicsStandins):
    """The warning's four numbers are those of the memory further under its own line, and they add up."""

    def _marker(self, free: int, used: int, model: str, installed: int) -> dict[str, int]:
        verdict = self._check(free, used, model, installed)
        self.assertTrue(verdict.short)
        marker = guard.low_memory_marker(verdict)
        self.assertEqual(saved_low_memory(marker), marker, "the chat file's own checker keeps it whole")
        return marker

    def test_graphics_memory_further_under_its_line_gives_its_own_numbers(self) -> None:
        # Ordinary: 689 left, 1,311 under 2,000. Graphics: 997 past the end, 2,297 under 1,300.
        self.assertEqual(
            self._marker(GAME_FREE_MB, GAME_GRAPHICS_MB, CRASHER, CRASHER_INSTALLED_MB),
            {"available_mb": 6303, "needed_mb": 7300, "left_mb": -997, "limit_mb": 1300},
        )

    def test_short_of_graphics_memory_alone(self) -> None:
        self.assertEqual(
            self._marker(GAME_FREE_MB, GAME_GRAPHICS_MB, SMALL, 1296),
            {"available_mb": 6303, "needed_mb": 5700, "left_mb": 603, "limit_mb": 1300},
        )

    def test_ordinary_memory_further_under_its_line_keeps_its_numbers(self) -> None:
        self.assertEqual(
            self._marker(CRASH_FREE_MB, GAME_GRAPHICS_MB, CRASHER, CRASHER_INSTALLED_MB),
            {"available_mb": 1797, "needed_mb": 7300, "left_mb": -5503, "limit_mb": 2000},
        )

    def test_graphics_memory_that_had_no_say_is_never_shown(self) -> None:
        marker = self._marker(9000, 219, UNLISTED, 5000)  # 100 short of ordinary; graphics would be 427 short
        self.assertEqual((marker["available_mb"], marker["limit_mb"]), (9000, 2000))

    def test_the_checks_own_free_number_stays_ordinary_memory(self) -> None:
        """The diagnostics and the log say "free" for ordinary memory; only the warning's marker changes over."""
        verdict = self._check(GAME_FREE_MB, GAME_GRAPHICS_MB, SMALL, 1296)
        self.assertEqual((verdict.available_mb, verdict.left_mb, verdict.limit_mb), (GAME_FREE_MB, 2289, 2000))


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
    def test_the_warning_is_the_one_short_sentence_picked_on_board_10(self) -> None:
        self.assertEqual(
            guard.LOW_MEMORY_MESSAGE,
            "Not enough free memory to start the AI, and asking anyway may freeze the Deck.",
        )

    def test_the_screen_knows_this_sentence_and_the_opening_older_chats_saved(self) -> None:
        """The "Ask anyway" button finds the warning by its words; the two sides must not drift, and a chat saved
        before plan 111 still holds the longer warning, which began differently."""
        ts = (Path(__file__).resolve().parent.parent / "src" / "features" / "answer" / "transcript"
              / "lowMemoryNotice.ts").read_text(encoding="utf-8")
        self.assertIn(f'const LOW_MEMORY_MESSAGE = "{guard.LOW_MEMORY_MESSAGE}";', ts)
        self.assertIn('const OLD_WARNING_START = "Not enough free memory to start the AI.";', ts)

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
        self.assertEqual(out["response"], "Not enough free memory to start the AI, and asking anyway may freeze the Deck.")
        self.assertEqual(calls, [])
        self.assertIsNone(out["model_policy_disclosure"])
        check = out["ask_diagnostics"]["memory_check"]
        self.assertEqual((check["available_mb"], check["short"]), (3500, True))
        self.assertIn("elapsed_seconds", out["ask_diagnostics"])  # the warning ends the turn like the other early returns

    async def test_the_warning_carries_the_real_marker_with_the_checks_numbers(self) -> None:
        """Plan 110b lane AB: a refusal has a ``low_memory`` marker, and the sentence beside it holds no numbers."""
        out, _ = await self._ask()
        marker = out["low_memory"]
        self.assertEqual(set(marker), {"available_mb", "needed_mb", "left_mb", "limit_mb"})
        self.assertEqual(marker["available_mb"], 3500)
        self.assertEqual(marker["needed_mb"], 4100)
        self.assertEqual(marker["left_mb"], marker["available_mb"] - marker["needed_mb"])
        self.assertEqual(marker["limit_mb"], guard.MEMORY_LIMIT_MB)
        self.assertEqual(out["response"], guard.LOW_MEMORY_MESSAGE)

    async def test_short_of_graphics_memory_alone_warns_and_calls_no_model(self) -> None:
        """What the Deck check looks at: plenty of ordinary memory, too little graphics memory, and nothing loads."""
        self.available_mb = IDLE_FREE_MB
        self.graphics = GraphicsReading(GRAPHICS_TOTAL_MB, 6000, "")  # 8,192 - 6,000 - 4,100 is below 0
        out, calls = await self._ask()
        self.assertFalse(out["success"])
        self.assertEqual(out["response"], guard.LOW_MEMORY_MESSAGE)
        self.assertEqual(out["low_memory"], {"available_mb": 2192, "needed_mb": 4100, "left_mb": -1908, "limit_mb": 1300})
        self.assertEqual(calls, [])
        guard.arm_ask_anyway()
        out, calls = await self._ask()
        self.assertTrue(out["success"])
        self.assertEqual(calls, [MODEL])

    async def test_the_graphics_test_switch_shows_the_warning_on_an_idle_deck_and_nothing_shows_without_it(self) -> None:
        """The rig's check: no game, the everyday model; the file alone brings the warning, with its bar's numbers."""
        self.available_mb = IDLE_FREE_MB
        self.graphics = GraphicsReading(GRAPHICS_TOTAL_MB, IDLE_GRAPHICS_MB, "")
        with tempfile.TemporaryDirectory() as folder, patch.object(guard.decky, "DECKY_PLUGIN_SETTINGS_DIR", folder):
            out, calls = await self._ask()
            self.assertTrue(out["success"])
            self.assertEqual(calls, [MODEL])
            switch = Path(folder, "ask_graphics_memory_limit_mb")
            switch.write_text("5000", encoding="utf-8")
            out, calls = await self._ask()
            self.assertEqual((out["response"], calls), (guard.LOW_MEMORY_MESSAGE, []))
            self.assertEqual(out["low_memory"], {"available_mb": 7973, "needed_mb": 4100, "left_mb": 3873, "limit_mb": 5000})
            switch.unlink()
            out, _calls = await self._ask()
            self.assertTrue(out["success"])

    async def _logged(self, pc_ip: str = DECK) -> list[str]:
        lines: list[str] = []
        with patch.object(guard.logger, "info", side_effect=lambda msg, *a, **_k: lines.append(msg % a if a else msg)):
            await self._ask(pc_ip)
        return [line for line in lines if line.startswith("ask_memory")]

    async def test_both_readings_are_logged_at_the_question_and_after_the_answer(self) -> None:
        self.available_mb = GAME_FREE_MB
        self.graphics = GraphicsReading(GRAPHICS_TOTAL_MB, GAME_GRAPHICS_MB, "")
        self.assertEqual(await self._logged(), [
            f"ask_memory [ask]: {MODEL} free=7989 MB need=4100 MB (measured on the Deck) left=3889 MB limit=2000 MB "
            "graphics_used=1889 of 8192 MB graphics_left=2203 MB graphics_limit=1300 MB -> ok",
            f"ask_memory [after the answer]: {MODEL} free=7989 MB graphics_used=1889 of 8192 MB",
        ])

    async def test_a_refused_question_logs_its_readings_and_nothing_after(self) -> None:
        self.graphics = GraphicsReading(GRAPHICS_TOTAL_MB, GAME_GRAPHICS_MB, "")
        lines = await self._logged()
        self.assertEqual(len(lines), 1)
        self.assertTrue(lines[0].endswith("-> SHORT"), lines)

    async def test_asked_anyway_already_loaded_and_unreadable_all_log_both_readings(self) -> None:
        self.graphics = GraphicsReading(GRAPHICS_TOTAL_MB, GAME_GRAPHICS_MB, "")
        guard.arm_ask_anyway()
        anyway = await self._logged()
        self.assertEqual(
            anyway[0],
            f"ask_memory [ask]: asked anyway, check skipped for {MODEL}; free=3500 MB graphics_used=1889 of 8192 MB",
        )
        self.assertEqual(len(anyway), 2)
        self.health = _health(loaded={MODEL: 2460})
        self.assertIn("graphics_used=1889 of 8192 MB", (await self._logged())[0])
        self.health = _health()
        self.available_mb = IDLE_FREE_MB
        self.graphics = GraphicsReading(problem="two cards")
        self.assertIn("graphics unreadable (two cards) -> ok", (await self._logged())[0])
        self.available_mb = None
        self.assertEqual(
            (await self._logged())[0],
            f"ask_memory [ask]: cannot tell for {MODEL}; free unreadable graphics unreadable (two cards)",
        )

    async def test_graphics_memory_reading_over_full_warns_and_the_log_says_so(self) -> None:
        self.available_mb = IDLE_FREE_MB
        with tempfile.TemporaryDirectory() as folder:
            device = Path(folder, "drm", "card0", "device")
            device.mkdir(parents=True)
            (device / "mem_info_gtt_total").write_text(str(8192 * MB), encoding="utf-8")
            (device / "mem_info_gtt_used").write_text(str(8200 * MB), encoding="utf-8")
            self.graphics = read_graphics_memory(str(Path(folder, "drm")), folder)
        line = (await self._logged())[0]
        self.assertIn("graphics_used=8192 of 8192 MB (more in use than in all) graphics_left=-4100 MB", line)
        self.assertTrue(line.endswith("-> SHORT"), line)

    async def test_an_unmeasured_model_with_no_game_says_graphics_memory_was_not_counted(self) -> None:
        self.graphics = GraphicsReading(GRAPHICS_TOTAL_MB, IDLE_GRAPHICS_MB, "")
        self.available_mb = IDLE_FREE_MB
        self.health = {"models": [MODEL], "model_sizes": {MODEL: 5000 * MB}, "ps_loaded": []}  # not the measured build
        self.assertIn("graphics_used=219 of 8192 MB (not counted: no game, need not measured) -> ok", (await self._logged())[0])

    async def test_the_ai_on_a_pc_reads_and_logs_no_memory(self) -> None:
        with patch.object(guard, "read_graphics_memory", side_effect=AssertionError("must not read it")):
            self.assertEqual(await self._logged("192.168.1.20:11434"), [])

    async def test_a_reading_that_fails_after_the_answer_never_costs_the_answer(self) -> None:
        self.available_mb = IDLE_FREE_MB
        with patch.object(guard, "read_available_mb", side_effect=[IDLE_FREE_MB, RuntimeError("the second read")]):
            out, calls = await self._ask()
        self.assertTrue(out["success"])
        self.assertEqual(calls, [MODEL])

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
