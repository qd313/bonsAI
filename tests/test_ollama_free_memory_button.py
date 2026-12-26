"""Tests for the Ollama tab's memory bar (plan 108b, lane D2, board 7 card 2C): A on the bar lets the Deck's AI go.

Level: the calls the code makes to Ollama (the base address each one carries), what the two plugin methods hand
the screen, and the one waiting task, with the clock, the sleep, the probe, the busy sample and the unload call
handed in as stand-ins (the world of test_ollama_game_unload.py, with real sizes), so nothing touches a real Ollama.
Both directions: a press lets go only when no answer is being written, and otherwise leaves exactly one waiting
task that lets go when the answer ends; nothing here takes an address, so a press can only reach the Deck's own AI.
"""
from __future__ import annotations

import asyncio
import inspect
import unittest
from typing import Any

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()  # before anything below imports decky or main

from backend.core.constants import DEFAULT_OLLAMA_BASE_URL  # noqa: E402
from backend.ollama import ollama_game_unload as gu  # noqa: E402
from backend.ollama import ollama_keep_alive_rule as rule  # noqa: E402
from main import Plugin  # noqa: E402
from test_ollama_game_unload import _LOOPBACK, _MODEL, _World, _let_the_memory_watch_finish, _plugin  # noqa: E402

_EMBED = "nomic-embed-text"
_GB = 1_000_000_000
_SIZES = {_MODEL: int(5.9 * _GB), _EMBED: int(0.6 * _GB)}


class _SizedWorld(_World):
    """The same recorded world, with each loaded model's real size in its /api/ps row, counting the busy samples."""

    def __init__(self, loaded: list[str] | None = None) -> None:
        super().__init__(loaded)
        self.busy_samples = 0

    def probe(self, base: str, deadline: float) -> dict:
        self.probe_bases.append(base)
        if self.probe_error is not None:
            raise self.probe_error
        return {"ps_loaded": [{"name": n, "size_bytes": _SIZES.get(n, 1), "size_vram_bytes": 0} for n in self.loaded]}

    def busy(self, window: float, **kw: Any) -> float | None:
        self.busy_samples += 1
        return super().busy(window, **kw)


class _ButtonTestCase(unittest.IsolatedAsyncioTestCase):
    def setUp(self) -> None:
        rule.note_game_running(False)  # the bar works with no game running
        self.addCleanup(rule.note_game_running, False)
        self.world = _SizedWorld()
        for p in self.world.patches():
            p.start()
            self.addCleanup(p.stop)

    async def _finish(self, plugin: Any) -> None:
        task = getattr(plugin, "_game_unload_task", None)
        if task is not None:
            await task


class FreeMemoryNowTests(_ButtonTestCase):
    async def test_quiet_and_loaded_lets_go_now_and_says_how_much_was_freed(self) -> None:
        self.world.loaded = [_MODEL, _EMBED]
        plugin = _plugin()
        out = await gu.free_memory_now(plugin)
        self.assertEqual(out, {"state": "let_go", "freed_bytes": _SIZES[_MODEL] + _SIZES[_EMBED], "loaded_bytes": 0})
        self.assertEqual(self.world.unload_calls, [(_LOOPBACK, _MODEL), (_LOOPBACK, _EMBED)])
        self.assertIsNone(getattr(plugin, "_game_unload_task", None), "a quiet press leaves no waiting task")
        await _let_the_memory_watch_finish()
        self.assertIn("game_unload: button; let go gemma3:4b, nomic-embed-text; free 5000 -> 10900 MB", self.world.logs)

    async def test_the_press_answers_before_any_poll_and_the_late_rise_is_logged_after(self) -> None:
        self.world.mem = [6006, 6006, 6006, 10000]
        out = await gu.free_memory_now(_plugin())
        self.assertEqual(out["state"], "let_go")
        self.assertEqual(self.world.sleeps, [], "the press never waits for the memory watch")
        self.assertEqual(self.world.logs, [])
        await _let_the_memory_watch_finish()
        self.assertIn("game_unload: button; let go gemma3:4b; free 6006 -> 10000 MB", self.world.logs)
        self.assertLessEqual(sum(self.world.sleeps), gu.FREE_MEMORY_POLL_SECONDS)

    async def test_nothing_loaded_lets_nothing_go_and_says_so(self) -> None:
        self.world.loaded = []
        plugin = _plugin()
        out = await gu.free_memory_now(plugin)
        self.assertEqual(out, {"state": "nothing_loaded", "freed_bytes": 0, "loaded_bytes": 0})
        self.assertEqual(self.world.unload_calls, [])
        self.assertIsNone(getattr(plugin, "_game_unload_task", None))

    async def test_ollama_silent_reads_as_nothing_loaded_and_raises_nothing(self) -> None:
        self.world.probe_error = OSError("connection refused")
        out = await gu.free_memory_now(_plugin())
        self.assertEqual(out["state"], "nothing_loaded")
        self.assertEqual(self.world.unload_calls, [])

    async def test_while_an_answer_is_written_it_lets_nothing_go_and_returns_at_once(self) -> None:
        plugin = _plugin("pending")
        out = await gu.free_memory_now(plugin)
        self.assertEqual(out, {"state": "waiting", "freed_bytes": 0, "loaded_bytes": _SIZES[_MODEL]})
        self.assertEqual(self.world.unload_calls, [])
        self.assertEqual(self.world.busy_samples, 0, "a pending answer answers at once, without the 2 s sample")
        self.assertIsNotNone(plugin._game_unload_task)
        self.assertEqual(self.world.unload_calls, [])

    async def test_the_waiting_task_lets_go_when_the_answer_ends_with_no_game_running(self) -> None:
        plugin = _plugin("pending")
        await gu.free_memory_now(plugin)

        def answer_ends(world: _World) -> None:
            if len(world.sleeps) == 2:
                self.assertEqual(world.unload_calls, [], "nothing may be unloaded while the answer is written")
                plugin._background_state = {"status": "completed"}

        self.world.hooks.append(answer_ends)
        await self._finish(plugin)
        self.assertEqual(self.world.unload_calls, [(_LOOPBACK, _MODEL)])
        self.assertIsNone(plugin._game_unload_task)
        self.assertTrue(any(m.startswith("game_unload: button; let go gemma3:4b") for m in self.world.logs))

    async def test_a_busy_worker_also_holds_the_press_back(self) -> None:
        self.world.busy_until = 7.0  # busy at the press and at 5 s; quiet at 10 s
        plugin = _plugin()
        out = await gu.free_memory_now(plugin)
        self.assertEqual(out["state"], "waiting")
        self.assertEqual(self.world.unload_calls, [])
        await self._finish(plugin)
        self.assertEqual(self.world.unload_calls, [(_LOOPBACK, _MODEL)])

    async def test_a_question_asked_while_the_worker_is_measured_is_still_seen(self) -> None:
        plugin = _plugin()
        real_busy = self.world.busy

        def busy_then_ask(window: float, **kw: Any) -> float | None:
            plugin._background_state = {"status": "pending"}  # a question arrives during the 2 s sample
            return real_busy(window, **kw)

        self.world.busy = busy_then_ask  # type: ignore[method-assign]
        for p in self.world.patches():
            p.start()
            self.addCleanup(p.stop)
        out = await gu.free_memory_now(plugin)
        self.assertEqual(out["state"], "waiting")
        self.assertEqual(self.world.unload_calls, [])
        plugin._game_unload_task.cancel()

    async def test_two_presses_while_answering_leave_one_waiting_task_and_one_unload(self) -> None:
        plugin = _plugin("pending")
        await gu.free_memory_now(plugin)
        first = plugin._game_unload_task
        await gu.free_memory_now(plugin)
        second = plugin._game_unload_task
        await asyncio.sleep(0)
        alive = [t for t in (first, second) if not t.done()]
        self.assertEqual(len(alive), 1, "at most one waiting task")
        plugin._background_state = {"status": "completed"}
        await self._finish(plugin)
        self.assertEqual(self.world.unload_calls, [(_LOOPBACK, _MODEL)], "one unload, not two")

    async def test_a_press_while_a_game_start_task_waits_replaces_it_with_one_that_needs_no_game(self) -> None:
        plugin = _plugin("pending")
        rule.note_game_running(True)
        await gu.on_game_session(plugin, "1", True, True)
        game_task = plugin._game_unload_task
        await asyncio.sleep(0)
        await gu.free_memory_now(plugin)
        replacement = plugin._game_unload_task
        self.assertIsNot(replacement, game_task)
        await asyncio.sleep(0)
        self.assertTrue(game_task.done())
        rule.note_game_running(False)  # the game ends; the press's let-go still happens
        plugin._background_state = {"status": "completed"}
        await replacement
        self.assertEqual(self.world.unload_calls, [(_LOOPBACK, _MODEL)])

    async def test_with_ask_routed_to_a_pc_the_press_still_reaches_only_this_decks_ai(self) -> None:
        plugin = _plugin()  # its leftover PC address is 192.168.1.20
        await gu.free_memory_now(plugin)
        self.assertEqual({base for base, _m in self.world.unload_calls}, {DEFAULT_OLLAMA_BASE_URL})
        self.assertEqual(set(self.world.probe_bases), {DEFAULT_OLLAMA_BASE_URL})
        self.assertNotIn("192.168", repr(self.world.unload_calls) + repr(self.world.probe_bases))

    async def test_a_refused_unload_is_not_called_freed(self) -> None:
        self.world.unload_ok = False
        out = await gu.free_memory_now(_plugin())
        self.assertEqual(out, {"state": "refused", "freed_bytes": 0, "loaded_bytes": _SIZES[_MODEL]})

    async def test_it_never_raises_into_the_screen(self) -> None:
        def boom(*_a: Any, **_k: Any) -> bool:
            raise RuntimeError("boom")

        self.world.unload = boom  # type: ignore[method-assign]
        for p in self.world.patches():
            p.start()
            self.addCleanup(p.stop)
        out = await gu.free_memory_now(_plugin())
        self.assertEqual(out["state"], "failed")


class MemoryInUseTests(_ButtonTestCase):
    async def test_it_reads_how_much_the_decks_ai_holds_and_unloads_nothing(self) -> None:
        self.world.loaded = [_MODEL, _EMBED]
        out = await gu.memory_in_use(_plugin())
        self.assertEqual(out, {"reachable": True, "loaded_bytes": _SIZES[_MODEL] + _SIZES[_EMBED], "waiting": False})
        self.assertEqual(self.world.unload_calls, [])
        self.assertEqual(self.world.probe_bases, [_LOOPBACK])

    async def test_nothing_loaded_reads_zero(self) -> None:
        self.world.loaded = []
        self.assertEqual(await gu.memory_in_use(_plugin()), {"reachable": True, "loaded_bytes": 0, "waiting": False})

    async def test_ollama_silent_reads_unreachable_and_writes_no_log_line(self) -> None:
        self.world.probe_error = OSError("connection refused")
        out = await gu.memory_in_use(_plugin())
        self.assertEqual(out, {"reachable": False, "loaded_bytes": 0, "waiting": False})
        self.assertEqual(self.world.logs, [], "the bar's slow refresh must not fill the log while Ollama is off")

    async def test_it_says_a_let_go_is_waiting_while_the_task_waits(self) -> None:
        plugin = _plugin("pending")
        await gu.free_memory_now(plugin)
        out = await gu.memory_in_use(plugin)
        self.assertTrue(out["waiting"])
        plugin._background_state = {"status": "completed"}
        await self._finish(plugin)
        self.assertEqual(await gu.memory_in_use(plugin), {"reachable": True, "loaded_bytes": 0, "waiting": False})


class NoAddressTests(unittest.TestCase):
    def test_neither_function_nor_method_takes_an_address(self) -> None:
        for fn in (gu.free_memory_now, gu.memory_in_use):
            self.assertEqual(set(inspect.signature(fn).parameters), {"plugin"}, fn.__name__)
        for method in (Plugin.free_ollama_memory_now, Plugin.get_ollama_memory_in_use):
            self.assertEqual(list(inspect.signature(method).parameters), ["self"], method.__name__)
            self.assertTrue(inspect.iscoroutinefunction(method), method.__name__)


class PluginMethodTests(unittest.IsolatedAsyncioTestCase):
    async def test_the_two_methods_reach_this_decks_ai_through_the_plugin(self) -> None:
        world = _SizedWorld()
        for p in world.patches():
            p.start()
            self.addCleanup(p.stop)
        plugin = Plugin()
        self.assertEqual((await plugin.get_ollama_memory_in_use())["loaded_bytes"], _SIZES[_MODEL])
        out = await plugin.free_ollama_memory_now()
        self.assertEqual(out["state"], "let_go")
        self.assertEqual(world.unload_calls, [(_LOOPBACK, _MODEL)])


if __name__ == "__main__":
    unittest.main()
