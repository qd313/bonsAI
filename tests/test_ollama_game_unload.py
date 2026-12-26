"""Tests for letting the Deck's AI go when a game starts (plan 108b, lane A) and after "Ask anyway" (lane A2).

Level: the calls the code makes to Ollama (the base address each one carries) and the log line it
writes, with the clock, the sleep, the probe, the busy sample and the unload call handed in as
stand-ins so a ten-minute wait runs instantly and nothing touches a real Ollama.
"""
from __future__ import annotations

import asyncio
import inspect
import types
import unittest
from typing import Any
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()  # before anything below imports decky or main

from backend.core.constants import DEFAULT_OLLAMA_BASE_URL  # noqa: E402
from backend.ollama import ollama_game_unload as gu  # noqa: E402
from backend.ollama import ollama_keep_alive_rule as rule  # noqa: E402
from backend.ollama import ollama_memory_guard as guard  # noqa: E402
from backend.ollama import ollama_pull_resume_service as resume  # noqa: E402
from main import Plugin  # noqa: E402
from plugin_settings_file_harness import PluginSettingsFileMixin  # noqa: E402

_LOOPBACK = "http://127.0.0.1:11434"
_PC = "192.168.1.20:11434"
_MODEL = "gemma3:4b"


def _plugin(status: str = "idle") -> Any:
    """A stand-in for the plugin: only what the unload reads (the lock, the answer's state), plus
    an address a PC-routed Ask would have left behind, to prove it is never used."""
    return types.SimpleNamespace(
        _background_lock=asyncio.Lock(),
        _background_state={"status": status},
        _active_ollama_chat_pc_ip=_PC,
    )


class _World:
    """Every outside call the unload makes, recorded, with a clock the fake sleep advances."""

    def __init__(self, loaded: list[str] | None = None) -> None:
        self.loaded = [_MODEL] if loaded is None else loaded
        self.now = 0.0
        self.sleeps: list[float] = []
        self.probe_bases: list[str] = []
        self.unload_calls: list[tuple[str, str]] = []
        self.unload_ok = True
        self.probe_error: Exception | None = None
        self.busy_cores: float | None = 0.0
        self.busy_until: float = 0.0  # worker reads busy while the fake clock is before this
        self.logs: list[str] = []
        self.hooks: list[Any] = []  # called on every sleep, so a test can change the world mid-wait
        self.mem = [5000, 10900]

    def clock(self) -> float:
        return self.now

    async def sleep(self, seconds: float) -> None:
        self.sleeps.append(seconds)
        self.now += seconds
        for hook in self.hooks:
            hook(self)

    def probe(self, base: str, deadline: float) -> dict:
        self.probe_bases.append(base)
        if self.probe_error is not None:
            raise self.probe_error
        return {"ps_loaded": [{"name": n, "size_bytes": 1, "size_vram_bytes": 0} for n in self.loaded]}

    def busy(self, window: float, **_kw: Any) -> float | None:
        if self.busy_cores is None:
            return None
        return 1.2 if self.now < self.busy_until else self.busy_cores

    def unload(self, base: str, model: str, _logger: Any, **_kw: Any) -> bool:
        self.unload_calls.append((base, model))
        if self.unload_ok and model in self.loaded:
            self.loaded.remove(model)
        return self.unload_ok

    def read_mb(self) -> int:
        return self.mem.pop(0) if len(self.mem) > 1 else self.mem[0]

    def patches(self) -> list[Any]:
        log = types.SimpleNamespace(
            info=lambda msg, *a, **k: self.logs.append(msg % a if a else msg),
            warning=lambda msg, *a, **k: self.logs.append(msg % a if a else msg),
            debug=lambda *a, **k: None,
            exception=lambda msg, *a, **k: self.logs.append(msg % a if a else msg),
        )
        return [
            patch.object(gu, "_clock", self.clock),
            patch.object(gu, "_sleep", self.sleep),
            patch.object(gu, "probe_ollama_health", self.probe),
            patch.object(gu, "sample_linux_ollama_runner_cpu_cores", self.busy),
            patch.object(gu, "request_ollama_stop_model_via_api", self.unload),
            patch.object(gu, "read_available_mb", self.read_mb),
            patch.object(gu, "logger", log),
        ]


async def _let_the_memory_watch_finish() -> None:
    """Run the small follow-up task that watches the memory come back (it ends within its cap)."""
    await asyncio.gather(*list(gu._follow_ups))


class _UnloadTestCase(unittest.IsolatedAsyncioTestCase):
    def setUp(self) -> None:
        rule.note_game_running(True)
        self.addCleanup(rule.note_game_running, False)
        self.world = _World()
        for p in self.world.patches():
            p.start()
            self.addCleanup(p.stop)


class LetGoWhenQuietTests(_UnloadTestCase):
    async def test_quiet_and_loaded_unloads_each_model_once_at_loopback(self) -> None:
        self.world.loaded = ["gemma3:4b", "nomic-embed-text"]
        result = await gu._let_go_when_quiet(_plugin(), "a game started")
        self.assertEqual(result, "let_go")
        self.assertEqual(
            self.world.unload_calls,
            [(_LOOPBACK, "gemma3:4b"), (_LOOPBACK, "nomic-embed-text")],
        )
        self.assertEqual(self.world.probe_bases, [_LOOPBACK])

    async def test_the_log_line_names_the_models_and_the_memory_before_and_after(self) -> None:
        await gu._let_go_when_quiet(_plugin(), "a game started")
        await _let_the_memory_watch_finish()
        self.assertIn(
            "game_unload: a game started; let go gemma3:4b; free 5000 -> 10900 MB", self.world.logs
        )

    async def test_the_call_returns_before_any_poll_has_happened(self) -> None:
        self.world.mem = [5000, 5000, 9000]
        result = await gu._let_go_when_quiet(_plugin(), "a game started")
        self.assertEqual(result, "let_go")
        self.assertEqual(self.world.sleeps, [], "the caller is not held for the memory watch")
        self.assertEqual(self.world.logs, [], "the line is written by the follow-up task, later")
        await _let_the_memory_watch_finish()

    async def test_a_reading_that_rises_after_two_polls_is_the_one_logged(self) -> None:
        self.world.mem = [5000, 5000, 5100, 9000]  # before, then three reads after the unload
        await gu._let_go_when_quiet(_plugin(), "a game started")
        await _let_the_memory_watch_finish()
        self.assertIn(
            "game_unload: a game started; let go gemma3:4b; free 5000 -> 9000 MB", self.world.logs
        )
        self.assertEqual(self.world.sleeps, [1.0, 1.0], "two waits between three reads, no real sleep")

    async def test_a_reading_that_never_rises_stops_at_the_cap_and_logs_what_it_has(self) -> None:
        self.world.mem = [6006]
        await gu._let_go_when_quiet(_plugin(), "a game started")
        await _let_the_memory_watch_finish()
        self.assertIn(
            "game_unload: a game started; let go gemma3:4b; free 6006 -> 6006 MB", self.world.logs
        )
        self.assertLessEqual(sum(self.world.sleeps), gu.FREE_MEMORY_POLL_SECONDS)
        self.assertGreater(len(self.world.sleeps), 0)

    async def test_a_memory_watch_that_fails_raises_nothing_and_leaves_no_task(self) -> None:
        def broken() -> int:
            raise OSError("meminfo gone")

        await gu._let_go_when_quiet(_plugin(), "a game started")
        self.world.mem = [1]
        with patch.object(gu, "read_available_mb", broken):
            await _let_the_memory_watch_finish()
        self.assertTrue(any("could not read the memory" in line for line in self.world.logs))
        self.assertEqual(len(gu._follow_ups), 0)

    async def test_the_first_look_is_at_once_not_after_a_wait(self) -> None:
        await gu._let_go_when_quiet(_plugin(), "a game started")
        self.assertEqual(self.world.sleeps, [])

    async def test_question_pending_unloads_nothing_until_it_clears_then_unloads(self) -> None:
        plugin = _plugin("pending")

        def clear_after_two_looks(world: _World) -> None:
            if len(world.sleeps) == 2:
                plugin._background_state = {"status": "done"}
                self.assertEqual(world.unload_calls, [], "nothing may be unloaded while pending")

        self.world.hooks.append(clear_after_two_looks)
        result = await gu._let_go_when_quiet(plugin, "a game started")
        self.assertEqual(result, "let_go")
        self.assertEqual(self.world.sleeps, [gu.CHECK_SECONDS, gu.CHECK_SECONDS])
        self.assertEqual(self.world.unload_calls, [(_LOOPBACK, _MODEL)])

    async def test_busy_worker_unloads_nothing_until_it_goes_quiet_then_unloads(self) -> None:
        self.world.busy_until = 12.0  # busy at 0, 5 and 10 s; quiet at 15 s
        result = await gu._let_go_when_quiet(_plugin(), "a game started")
        self.assertEqual(result, "let_go")
        self.assertEqual(len(self.world.sleeps), 3)
        self.assertEqual(self.world.unload_calls, [(_LOOPBACK, _MODEL)])

    async def test_a_worker_exactly_at_the_busy_line_counts_as_busy(self) -> None:
        self.world.busy_cores = gu.RUNNER_BUSY_CORES
        result = await gu._let_go_when_quiet(_plugin(), "a game started")
        self.assertEqual(result, "still_busy")
        self.assertEqual(self.world.unload_calls, [])

    async def test_busy_that_never_ends_gives_up_after_600_seconds(self) -> None:
        self.world.busy_until = 10_000.0
        result = await gu._let_go_when_quiet(_plugin(), "a game started")
        self.assertEqual(result, "still_busy")
        self.assertEqual(self.world.unload_calls, [])
        self.assertGreaterEqual(self.world.now, gu.MAX_WAIT_SECONDS)
        self.assertLessEqual(self.world.now, gu.MAX_WAIT_SECONDS + gu.CHECK_SECONDS)
        self.assertTrue(any("still busy after 600 s, nothing let go" in m for m in self.world.logs))

    async def test_the_game_ending_while_it_waits_means_no_unload(self) -> None:
        plugin = _plugin("pending")
        self.world.hooks.append(lambda world: rule.note_game_running(False))
        result = await gu._let_go_when_quiet(plugin, "a game started")
        self.assertEqual(result, "game_ended")
        self.assertEqual(self.world.unload_calls, [])
        self.assertTrue(any("the game ended first, nothing let go" in m for m in self.world.logs))

    async def test_only_while_game_false_goes_on_with_no_game_running(self) -> None:
        rule.note_game_running(False)
        result = await gu._let_go_when_quiet(_plugin(), "a button", only_while_game=False)
        self.assertEqual(result, "let_go")
        self.assertEqual(self.world.unload_calls, [(_LOOPBACK, _MODEL)])

    async def test_nothing_loaded_means_no_unload_and_no_error(self) -> None:
        self.world.loaded = []
        result = await gu._let_go_when_quiet(_plugin(), "a game started")
        self.assertEqual(result, "nothing_loaded")
        self.assertEqual(self.world.unload_calls, [])

    async def test_ollama_silent_means_no_unload_and_no_error(self) -> None:
        self.world.probe_error = OSError("connection refused")
        result = await gu._let_go_when_quiet(_plugin(), "a game started")
        self.assertEqual(result, "nothing_loaded")
        self.assertEqual(self.world.unload_calls, [])

    async def test_a_worker_that_cannot_be_measured_does_not_block_the_unload(self) -> None:
        self.world.busy_cores = None  # not Linux: no way to measure
        result = await gu._let_go_when_quiet(_plugin(), "a game started")
        self.assertEqual(result, "let_go")

    async def test_a_refused_unload_is_tried_again_and_never_called_let_go(self) -> None:
        self.world.unload_ok = False
        result = await gu._let_go_when_quiet(_plugin(), "a game started")
        self.assertEqual(result, "still_busy")
        self.assertGreater(len(self.world.unload_calls), 1)
        self.assertFalse(any(m.startswith("game_unload: a game started; let go") for m in self.world.logs))

    async def test_with_ask_routed_to_a_pc_the_unload_still_goes_to_loopback_only(self) -> None:
        plugin = _plugin()  # its leftover PC address is _PC
        await gu._let_go_when_quiet(plugin, "a game started")
        for base, _model in self.world.unload_calls:
            self.assertEqual(base, DEFAULT_OLLAMA_BASE_URL)
        self.assertEqual(set(self.world.probe_bases), {DEFAULT_OLLAMA_BASE_URL})
        self.assertNotIn("192.168", repr(self.world.unload_calls) + repr(self.world.probe_bases))

    async def test_no_function_takes_an_address(self) -> None:
        for fn in (gu.on_game_session, gu._let_go_when_quiet):
            names = set(inspect.signature(fn).parameters)
            self.assertFalse(
                names & {"base", "base_http", "host", "address", "pc_ip", "url"}, f"{fn.__name__}: {names}"
            )


class OnGameSessionTests(_UnloadTestCase):
    async def test_a_stop_with_no_game_left_sets_the_rule_false(self) -> None:
        out = await gu.on_game_session(_plugin(), "2321470", False, False)
        self.assertEqual(out, {"acted": "noted"})
        self.assertFalse(rule.game_running())

    async def test_a_stop_with_a_game_left_keeps_the_rule_true(self) -> None:
        rule.note_game_running(False)
        out = await gu.on_game_session(_plugin(), "2321470", False, True)
        self.assertEqual(out, {"acted": "noted"})
        self.assertTrue(rule.game_running())

    async def test_a_stop_schedules_no_unload(self) -> None:
        plugin = _plugin()
        await gu.on_game_session(plugin, "2321470", False, False)
        await asyncio.sleep(0)
        self.assertEqual(self.world.probe_bases, [])
        self.assertIsNone(getattr(plugin, "_game_unload_task", None))

    async def test_a_start_notes_the_game_schedules_one_task_and_returns_at_once(self) -> None:
        rule.note_game_running(False)
        plugin = _plugin()
        out = await gu.on_game_session(plugin, "2321470", True, True)
        self.assertEqual(out, {"acted": "scheduled"})
        self.assertTrue(rule.game_running())
        # Returned before the waiting task did anything.
        self.assertEqual(self.world.probe_bases, [])
        await plugin._game_unload_task
        self.assertEqual(self.world.unload_calls, [(_LOOPBACK, _MODEL)])

    async def test_two_starts_make_one_waiting_task(self) -> None:
        plugin = _plugin("pending")
        first = await gu.on_game_session(plugin, "1", True, True)
        task = plugin._game_unload_task
        second = await gu.on_game_session(plugin, "2", True, True)
        self.assertEqual((first, second), ({"acted": "scheduled"}, {"acted": "scheduled"}))
        self.assertIs(plugin._game_unload_task, task)
        plugin._background_state = {"status": "done"}
        await task
        self.assertEqual(len(self.world.unload_calls), 1)

    async def test_a_start_after_the_first_task_finished_may_wait_again(self) -> None:
        plugin = _plugin()
        await gu.on_game_session(plugin, "1", True, True)
        first = plugin._game_unload_task
        await first
        self.world.loaded = [_MODEL]
        await gu.on_game_session(plugin, "2", True, True)
        self.assertIsNot(plugin._game_unload_task, first)
        await plugin._game_unload_task
        self.assertEqual(len(self.world.unload_calls), 2)

    async def test_cancelling_the_waiting_task_ends_it_cleanly_and_leaves_no_task_behind(self) -> None:
        plugin = _plugin("pending")
        await gu.on_game_session(plugin, "1", True, True)
        task = plugin._game_unload_task
        await asyncio.sleep(0)
        task.cancel()
        with self.assertRaises(asyncio.CancelledError):
            await task
        self.assertEqual(self.world.unload_calls, [])
        self.assertIsNone(plugin._game_unload_task)


async def _ask_anyway_ask_ends() -> None:
    """What an "Ask anyway" Ask leaves behind: armed by the row, used up by the Ask's memory check."""
    guard.arm_ask_anyway()
    with patch.object(guard, "check_memory_for_model", return_value=None):
        await guard.ask_memory_warning("127.0.0.1:11434", _MODEL, {}, {})


class LetGoAfterAskAnywayTests(_UnloadTestCase):
    def setUp(self) -> None:
        super().setUp()
        guard.reset_for_tests()
        self.addCleanup(guard.reset_for_tests)

    async def test_an_ask_not_asked_anyway_schedules_nothing(self) -> None:
        plugin = _plugin()
        await gu.let_go_after_ask_anyway(plugin)
        await asyncio.sleep(0)
        self.assertIsNone(getattr(plugin, "_game_unload_task", None))
        self.assertEqual(self.world.probe_bases, [])
        self.assertEqual(self.world.unload_calls, [])

    async def test_asked_anyway_schedules_one_task_that_unloads_once_all_is_quiet(self) -> None:
        await _ask_anyway_ask_ends()
        plugin = _plugin()
        await gu.let_go_after_ask_anyway(plugin)
        task = plugin._game_unload_task
        self.assertEqual(self.world.probe_bases, [], "returned before the task did anything")
        await task
        self.assertEqual(self.world.unload_calls, [(_LOOPBACK, _MODEL)])
        self.assertTrue(any(m.startswith("game_unload: asked anyway; let go gemma3:4b") for m in self.world.logs))

    async def test_the_mark_is_used_up_so_a_second_call_schedules_nothing_more(self) -> None:
        await _ask_anyway_ask_ends()
        plugin = _plugin()
        await gu.let_go_after_ask_anyway(plugin)
        await plugin._game_unload_task
        await gu.let_go_after_ask_anyway(plugin)
        self.assertIsNone(plugin._game_unload_task, "the finished task forgot itself; nothing new was made")
        self.assertEqual(len(self.world.unload_calls), 1)

    async def test_a_game_need_not_be_running(self) -> None:
        rule.note_game_running(False)
        await _ask_anyway_ask_ends()
        plugin = _plugin()
        await gu.let_go_after_ask_anyway(plugin)
        await plugin._game_unload_task
        self.assertEqual(self.world.unload_calls, [(_LOOPBACK, _MODEL)])

    async def test_while_the_answer_still_counts_as_pending_nothing_is_unloaded(self) -> None:
        await _ask_anyway_ask_ends()
        plugin = _plugin("pending")  # the Ask has just ended; the screen's state is not finished yet

        def finish_after_two_looks(world: _World) -> None:
            if len(world.sleeps) == 2:
                plugin._background_state = {"status": "completed"}
                self.assertEqual(world.unload_calls, [], "unloaded while the answer was still pending")

        self.world.hooks.append(finish_after_two_looks)
        await gu.let_go_after_ask_anyway(plugin)
        await plugin._game_unload_task
        self.assertEqual(self.world.sleeps, [gu.CHECK_SECONDS, gu.CHECK_SECONDS])
        self.assertEqual(self.world.unload_calls, [(_LOOPBACK, _MODEL)])

    async def test_a_busy_worker_also_holds_the_unload_back(self) -> None:
        await _ask_anyway_ask_ends()
        self.world.busy_until = 7.0
        plugin = _plugin()
        await gu.let_go_after_ask_anyway(plugin)
        await plugin._game_unload_task
        self.assertEqual(len(self.world.sleeps), 2)
        self.assertEqual(self.world.unload_calls, [(_LOOPBACK, _MODEL)])

    async def test_a_game_start_task_already_waiting_is_replaced_by_one_that_needs_no_game(self) -> None:
        plugin = _plugin("pending")
        await gu.on_game_session(plugin, "1", True, True)
        waiting = plugin._game_unload_task
        await asyncio.sleep(0)
        rule.note_game_running(False)  # the next Ask carried no game id, which would end the old task
        await _ask_anyway_ask_ends()
        await gu.let_go_after_ask_anyway(plugin)
        replacement = plugin._game_unload_task
        self.assertIsNot(replacement, waiting)
        await asyncio.sleep(0)
        self.assertTrue(waiting.done())
        plugin._background_state = {"status": "completed"}
        await replacement
        self.assertEqual(self.world.unload_calls, [(_LOOPBACK, _MODEL)], "one unload, not two")
        self.assertIsNone(plugin._game_unload_task)

    async def test_the_old_task_ending_does_not_forget_the_replacement(self) -> None:
        plugin = _plugin("pending")
        await gu.on_game_session(plugin, "1", True, True)
        waiting = plugin._game_unload_task
        await asyncio.sleep(0)
        await _ask_anyway_ask_ends()
        await gu.let_go_after_ask_anyway(plugin)
        replacement = plugin._game_unload_task
        with self.assertRaises(asyncio.CancelledError):
            await waiting
        self.assertIs(plugin._game_unload_task, replacement)
        replacement.cancel()
        with self.assertRaises(asyncio.CancelledError):
            await replacement

    async def test_it_never_raises_into_the_ask(self) -> None:
        with patch.object(gu, "take_asked_anyway", side_effect=RuntimeError("boom")):
            await gu.let_go_after_ask_anyway(_plugin())

    async def test_the_address_is_still_only_this_decks_own(self) -> None:
        await _ask_anyway_ask_ends()
        plugin = _plugin()  # its leftover PC address is _PC
        await gu.let_go_after_ask_anyway(plugin)
        await plugin._game_unload_task
        self.assertEqual({base for base, _m in self.world.unload_calls}, {DEFAULT_OLLAMA_BASE_URL})
        self.assertEqual(set(self.world.probe_bases), {DEFAULT_OLLAMA_BASE_URL})
        self.assertEqual(set(inspect.signature(gu.let_go_after_ask_anyway).parameters), {"plugin"})


class _AskPlugin(types.SimpleNamespace):
    """Just enough plugin for ``run_game_ai_request``, with the unload's lock and state added."""

    DEFAULT_REQUEST_TIMEOUT_SECONDS = 45

    async def load_settings(self) -> dict:
        return {"latency_timeouts_custom_enabled": False, "input_sanitizer_user_disabled": False, "capabilities": {}}

    async def _try_handle_sanitizer_keyword_command(self, question: str, app_id: str) -> None:
        return None

    def _active_request_id(self) -> int:
        return 99

    def _publish_asked_entity(self, request_id: int, entity: Any) -> None:
        return None

    async def _persist_input_transparency(self, payload: Any) -> None:
        return None

    async def ask_ollama(self, *args: Any, **kwargs: Any) -> dict:
        if self.asked_anyway:
            await _ask_anyway_ask_ends()  # the memory check, inside the Ask, as the real one runs
        return await self.answer()


def _ask_plugin(answer: Any, asked_anyway: bool = True) -> _AskPlugin:
    return _AskPlugin(
        _background_lock=asyncio.Lock(),
        _background_state={"status": "pending"},
        _active_ollama_chat_pc_ip="",
        answer=answer,
        asked_anyway=asked_anyway,
    )


async def _good_answer() -> dict:
    return {"success": True, "response": "Dodge left.", "model": _MODEL}


class AtTheAsksEndTests(_UnloadTestCase):
    """Through the real ``run_game_ai_request``: success, failure and Stop all reach the same call."""

    def setUp(self) -> None:
        super().setUp()
        guard.reset_for_tests()
        self.addCleanup(guard.reset_for_tests)

    async def _run(self, plugin: Any) -> dict:
        from backend.ask.game_ai_request import run_game_ai_request

        return await run_game_ai_request(plugin, "How do I beat the boss?", "127.0.0.1:11434", app_id="123")

    async def _finish(self, plugin: Any) -> None:
        task = plugin._game_unload_task
        plugin._background_state = {"status": "completed"}
        await task

    async def test_after_a_success_asked_anyway_lets_go_once_the_state_is_finished(self) -> None:
        plugin = _ask_plugin(_good_answer)
        out = await self._run(plugin)
        self.assertTrue(out["success"])
        self.assertEqual(self.world.unload_calls, [], "the Ask has not been marked finished yet")
        await self._finish(plugin)
        self.assertEqual(self.world.unload_calls, [(_LOOPBACK, _MODEL)])

    async def test_after_a_failure_asked_anyway_still_lets_go(self) -> None:
        async def answer() -> dict:
            raise RuntimeError("the AI fell over")

        plugin = _ask_plugin(answer)
        out = await self._run(plugin)
        self.assertFalse(out["success"])
        await self._finish(plugin)
        self.assertEqual(self.world.unload_calls, [(_LOOPBACK, _MODEL)])

    async def test_after_a_stop_asked_anyway_still_lets_go(self) -> None:
        started = asyncio.Event()

        async def answer() -> dict:
            started.set()
            await asyncio.Event().wait()
            return {}

        plugin = _ask_plugin(answer)
        run = asyncio.create_task(self._run(plugin))
        await started.wait()
        run.cancel()  # what a Stop does to the background task
        with self.assertRaises(asyncio.CancelledError):
            await run
        await self._finish(plugin)
        self.assertEqual(self.world.unload_calls, [(_LOOPBACK, _MODEL)])

    async def test_an_ordinary_ask_schedules_nothing(self) -> None:
        plugin = _ask_plugin(_good_answer, asked_anyway=False)
        await self._run(plugin)
        await asyncio.sleep(0)
        self.assertIsNone(getattr(plugin, "_game_unload_task", None))
        self.assertEqual(self.world.probe_bases, [])

    async def test_the_mark_does_not_reach_the_next_ask(self) -> None:
        first = _ask_plugin(_good_answer)
        await self._run(first)
        await self._finish(first)
        unloads = len(self.world.unload_calls)
        second = _ask_plugin(_good_answer, asked_anyway=False)
        await self._run(second)
        await asyncio.sleep(0)
        self.assertIsNone(getattr(second, "_game_unload_task", None))
        self.assertEqual(len(self.world.unload_calls), unloads)


class PluginUnloadTests(PluginSettingsFileMixin, unittest.IsolatedAsyncioTestCase):
    async def test_the_plugin_going_away_cancels_a_waiting_game_unload_task(self) -> None:
        self.start_plugin_with_settings_file()
        self.addCleanup(resume.mark_unloading, False)
        waiting = asyncio.create_task(asyncio.Event().wait())
        self.plugin._game_unload_task = waiting
        await asyncio.sleep(0)
        await self.plugin._unload()
        self.assertTrue(waiting.cancelled())

    async def test_the_plugin_going_away_with_no_such_task_is_fine(self) -> None:
        self.start_plugin_with_settings_file()
        self.addCleanup(resume.mark_unloading, False)
        await self.plugin._unload()


class PluginMethodTests(unittest.IsolatedAsyncioTestCase):
    async def test_the_method_exists_with_the_planned_signature(self) -> None:
        sig = inspect.signature(Plugin.note_ollama_game_session)
        self.assertEqual(list(sig.parameters), ["self", "app_id", "running", "any_game_running"])
        self.assertEqual(sig.parameters["app_id"].default, "")
        self.assertIs(sig.parameters["running"].default, False)
        self.assertIs(sig.parameters["any_game_running"].default, False)
        self.assertTrue(inspect.iscoroutinefunction(Plugin.note_ollama_game_session))

    async def test_the_method_returns_before_the_waiting_task_has_done_anything(self) -> None:
        world = _World()
        for p in world.patches():
            p.start()
            self.addCleanup(p.stop)
        self.addCleanup(rule.note_game_running, False)
        plugin = Plugin()
        out = await plugin.note_ollama_game_session("2321470", True, True)
        self.assertEqual(out, {"acted": "scheduled"})
        self.assertEqual(world.probe_bases, [])
        self.assertEqual(world.unload_calls, [])
        await plugin._game_unload_task
        self.assertEqual(world.unload_calls, [(_LOOPBACK, _MODEL)])

    async def test_the_method_turns_hostile_values_into_plain_ones(self) -> None:
        world = _World()
        for p in world.patches():
            p.start()
            self.addCleanup(p.stop)
        self.addCleanup(rule.note_game_running, False)
        rule.note_game_running(True)
        plugin = Plugin()
        out = await plugin.note_ollama_game_session(None, "yes", 1)  # type: ignore[arg-type]
        # Only a real True counts: "yes" and 1 are not a start, and not a running game.
        self.assertEqual(out, {"acted": "noted"})
        self.assertFalse(rule.game_running())


if __name__ == "__main__":
    unittest.main()
