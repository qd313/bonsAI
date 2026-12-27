"""Stop pressed before the first word must answer at once, not after a 1.5 second wait.

With no connection to the AI open yet (the model is loading, or reading the question), the Stop
call used to wait up to 1.5 seconds for one to open. That wait ran on the back end's one event loop,
so the status check that brings the "stopped" result, and any new question, queued behind it.
These tests pin that Stop returns and the request reads "cancelled" straight away, that a
connection opening shortly after Stop is still closed, and that a newer question's connection never is.
"""

import asyncio
import threading
import time
import unittest

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()

from backend.ask import ollama_stop_service as svc  # noqa: E402
from backend.ask.background_request_state import pending_background_state  # noqa: E402
from backend.ask.ollama_ask_service import run_ask_ollama  # noqa: E402
from main import Plugin  # noqa: E402
from unittest.mock import patch  # noqa: E402

import test_stop_before_first_word_ends_the_ai_work as first_word  # noqa: E402
from silent_ollama_server import SilentOllamaServer  # noqa: E402


class FakeResponse:
    def __init__(self) -> None:
        self.closed = False

    def close(self) -> None:
        self.closed = True


class QuietLogger:
    def _rec(self, *_args, **_kwargs) -> None:
        pass

    info = warning = debug = exception = _rec


class HeldReadyEvent(threading.Event):
    """The ready-event of a connection that has not opened. A wait on it ends only when the test lets go (or after
    20 s, so that a Stop which does wait fails instead of hanging), and each wait notes which thread it was."""

    def __init__(self) -> None:
        super().__init__()
        self.let_go = threading.Event()
        self.waiting_threads: list = []
        self.waits_ended = 0

    def wait(self, timeout=None):
        self.waiting_threads.append(threading.current_thread())
        self.let_go.wait(20)
        self.waits_ended += 1
        return self.is_set()


class StopBeforeTheConnectionOpens(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self) -> None:
        self.plugin = Plugin()
        self.request_id = 5
        self.plugin._background_state = pending_background_state(
            request_id=self.request_id,
            question="how do I beat this boss",
            app_id="",
            app_context="none",
            started_at=0.0,
        )
        self.plugin._reset_partial_stream_snapshot(self.request_id)
        # Model call started, connection not open, ready-event never set.
        self.stopped_evt = HeldReadyEvent()
        self.plugin._chat_resp_ready_evt = self.stopped_evt
        self.plugin._active_ollama_chat_http_response = None
        self.plugin._active_ollama_chat_pc_ip = ""
        self.plugin._active_ollama_chat_model = None

    async def asyncTearDown(self) -> None:
        self.stopped_evt.set()
        self.stopped_evt.let_go.set()  # lets any waiting helper thread end

    async def test_stop_returns_at_once_and_the_status_reads_cancelled(self) -> None:
        result = await self.plugin.abort_background_game_ai()

        self.assertEqual(result, {"ok": True})
        self.assertEqual(self.stopped_evt.waits_ended, 0, "Stop waited for a connection that was never going to open")
        self.assertEqual(self.plugin._background_state.get("status"), "cancelled")

    async def test_the_event_loop_keeps_running_while_stop_is_handled(self) -> None:
        ticks = 0

        async def ticker() -> None:
            nonlocal ticks
            for _ in range(5):
                ticks += 1
                await asyncio.sleep(0)

        tick_task = asyncio.create_task(ticker())
        await asyncio.sleep(0)  # let the first tick happen before Stop starts
        await self.plugin.abort_background_game_ai()
        await tick_task
        self.assertEqual(ticks, 5)
        self.assertNotIn(threading.current_thread(), self.stopped_evt.waiting_threads,
                         "the loop was held while Stop waited")
        self.assertEqual(self.stopped_evt.waits_ended, 0, "Stop waited for the connection to open")

    async def test_a_connection_that_opens_after_stop_is_closed(self) -> None:
        late = FakeResponse()

        await self.plugin.abort_background_game_ai()
        self.assertFalse(late.closed, "nothing was open at Stop time")
        self.plugin._active_ollama_chat_http_response = late
        self.stopped_evt.set()
        self.stopped_evt.let_go.set()
        for _ in range(500):  # ends as soon as it is closed
            if late.closed:
                break
            await asyncio.sleep(0.02)
        self.assertTrue(late.closed, "the late connection was left open")


class LateConnectionGuard(unittest.TestCase):
    def test_a_newer_questions_connection_is_never_closed(self) -> None:
        plugin = Plugin()
        stopped_evt = threading.Event()
        plugin._chat_resp_ready_evt = stopped_evt
        plugin._active_ollama_chat_http_response = None

        thread = svc.close_stopped_chat_connection(plugin, stopped_evt, QuietLogger(), wait_seconds=1.0)
        self.assertIsNotNone(thread)

        # The player asks again: a fresh ready-event, and the new question's own connection.
        newer = FakeResponse()
        plugin._chat_resp_ready_evt = threading.Event()
        plugin._active_ollama_chat_http_response = newer
        stopped_evt.set()
        thread.join(timeout=3)

        self.assertFalse(thread.is_alive())
        self.assertFalse(newer.closed)

    def test_an_open_connection_is_closed_on_a_small_thread_that_ends_by_itself(self) -> None:
        plugin = Plugin()
        evt = threading.Event()
        evt.set()
        plugin._chat_resp_ready_evt = evt
        resp = FakeResponse()
        plugin._active_ollama_chat_http_response = resp

        thread = svc.close_stopped_chat_connection(plugin, evt, QuietLogger())
        self.assertIsNotNone(thread)
        self.assertTrue(thread.daemon)
        thread.join(timeout=3)
        self.assertFalse(thread.is_alive())
        self.assertTrue(resp.closed)


class _SpeaksWhenSet(threading.Event):
    """The silent server sets this once it has read a chat request in full; that is the moment to speak."""

    def __init__(self, speak) -> None:
        super().__init__()
        self._speak = speak

    def set(self) -> None:
        self._speak()
        super().set()


class StalledReplyServer(SilentOllamaServer):
    """A stand-in Ollama that sends the headers and one streamed word, then goes quiet mid-answer."""

    WORD = "Hello there, brave"

    def __init__(self) -> None:
        super().__init__()
        self.sent_first_word = threading.Event()
        self.got_request = _SpeaksWhenSet(self._send_first_word)

    def _send_first_word(self) -> None:
        first = ('{"message":{"role":"assistant","content":"%s"},"done":false}' % self.WORD + '\n').encode()
        head = b"HTTP/1.1 200 OK\r\nContent-Type: application/x-ndjson\r\nTransfer-Encoding: chunked\r\n\r\n"
        self._conns[-1].sendall(head + b"%x" % len(first) + b"\r\n" + first + b"\r\n")
        self.sent_first_word.set()


class StopWhileTheReplyStalls(unittest.IsolatedAsyncioTestCase):
    """Stop in the middle of an answer, the server gone quiet: Stop returns at once, the words so far stay."""

    RID = 7

    async def asyncSetUp(self) -> None:
        await first_word.StopBeforeTheFirstWord.asyncSetUp(self)  # the real ask's settings stubs (its silent server goes unused)
        self.stalled = StalledReplyServer()
        self.addCleanup(self.stalled.close)
        self.plugin._background_state = pending_background_state(
            request_id=self.RID, question="hello", app_id="", app_context="none", started_at=0.0
        )
        self.plugin._reset_partial_stream_snapshot(self.RID)

    async def _ask_then_stop(self):
        with (
            patch("backend.ask.ollama_ask_service.list_installed_ollama_tags", return_value=["gemma4:e2b-it-qat"]),
            patch("backend.ask.ollama_ask_service.probe_ollama_http_ok", return_value=True),
            patch("backend.media.screenshot_media.prepare_attachment_images", return_value=([], [], [])),
            patch("main.spawn_ollama_stop_thread"),
            patch("backend.ask.ollama_service.choose_window_tokens", return_value=4096),
        ):
            # A 60 second read limit, the wait Stop has to cut short: without the fix Stop waits for it.
            task = asyncio.create_task(
                run_ask_ollama(self.plugin, "hello", f"127.0.0.1:{self.stalled.port}", "", "",
                               request_timeout_seconds=60, token_stream_request_id=self.RID)
            )
            try:
                self.assertTrue(await asyncio.to_thread(self.stalled.sent_first_word.wait, 5), "no word was sent")
                for _ in range(100):  # the first word reaches the partial answer
                    if "brave" in str(self.plugin._partial_stream_snapshot.get("partial_response") or ""):
                        break
                    await asyncio.sleep(0.02)
                await asyncio.sleep(0.3)  # the reader is now parked in its next read
                pressed = time.monotonic()
                await self.plugin.abort_background_game_ai()
                returned = time.monotonic() - pressed
                result = await asyncio.wait_for(task, 10)
            finally:
                if not task.done():
                    self.stalled.close()
                    await asyncio.wait({task}, timeout=8)
        return result, returned, pressed

    async def test_stop_returns_without_waiting_while_the_reply_is_stalled(self) -> None:
        _, returned, _ = await self._ask_then_stop()
        self.assertLess(returned, 20, "Stop waited on the stalled reply's read")

    async def test_the_stalled_ask_ends_as_cancelled_without_the_read_limit(self) -> None:
        result, _, pressed = await self._ask_then_stop()
        self.assertTrue(result.get("cancelled"), result)
        self.assertLess(time.monotonic() - pressed, 20)

    async def test_the_words_received_before_stop_are_kept(self) -> None:
        await self._ask_then_stop()
        kept = self.plugin._cancelled_response_text(self.RID, "")
        self.assertIn("Hello there, brave", kept)


if __name__ == "__main__":
    unittest.main()
