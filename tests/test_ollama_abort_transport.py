"""Unit tests for the Stop-button transport helpers (backend.ask.ollama_service).

`abort_background_game_ai` decides *when* to abort — that is plugin-level and stays in main.py.
These two helpers are *how*: close the live HTTP handle from another thread, and run the after-Stop
watch without blocking the UI. Both were inline in the RPC with no test.
"""

import asyncio
import threading
import time
import unittest
from unittest import mock

from backend.ask import ollama_stop_service
from backend.ask.ollama_service import close_ollama_chat_response, spawn_ollama_stop_thread


class RecordingLogger:
    def __init__(self):
        self.info_calls = []
        self.warning_calls = []
        self.exception_calls = []

    def info(self, *args, **kwargs):
        self.info_calls.append(args)

    def warning(self, *args, **kwargs):
        self.warning_calls.append(args)

    def exception(self, *args, **kwargs):
        self.exception_calls.append(args)


class FakeResponse:
    def __init__(self, raises=None):
        self.raises = raises
        self.closed = False

    def close(self):
        if self.raises is not None:
            raise self.raises
        self.closed = True


class TestCloseOllamaChatResponse(unittest.TestCase):
    def test_none_response_is_a_no_op(self):
        log = RecordingLogger()
        self.assertIs(close_ollama_chat_response(None, log), False)
        self.assertEqual(log.info_calls, [])
        self.assertEqual(log.warning_calls, [])

    def test_closes_a_live_response(self):
        log = RecordingLogger()
        resp = FakeResponse()
        self.assertIs(close_ollama_chat_response(resp, log), True)
        self.assertTrue(resp.closed)
        self.assertEqual(len(log.info_calls), 1)

    def test_close_failure_is_logged_not_raised(self):
        """Stop must still complete if the handle is already dead — a common race."""
        log = RecordingLogger()
        resp = FakeResponse(raises=OSError("already closed"))
        self.assertIs(close_ollama_chat_response(resp, log), False)
        self.assertEqual(len(log.warning_calls), 1)

    def test_a_response_that_raises_on_close_does_not_propagate_any_exception_type(self):
        log = RecordingLogger()
        for exc in (ValueError("x"), RuntimeError("y"), AttributeError("z")):
            self.assertIs(close_ollama_chat_response(FakeResponse(raises=exc), log), False)


class TestSpawnOllamaStopThread(unittest.TestCase):
    def test_calls_the_abort_helper_with_the_host_and_model(self):
        seen = {}

        def fake_abort(*, pc_ip_field, model_name, logger, newer_request_started=None):
            seen["pc_ip_field"] = pc_ip_field
            seen["model_name"] = model_name
            seen["newer_request_started"] = newer_request_started

        def newer():
            return False

        log = RecordingLogger()
        with mock.patch.object(ollama_stop_service, "best_effort_abort_ollama_inference", fake_abort):
            spawn_ollama_stop_thread(
                "192.168.1.50", "qwen2.5:7b", log, newer_request_started=newer
            ).join(timeout=5)
        self.assertEqual(
            seen,
            {"pc_ip_field": "192.168.1.50", "model_name": "qwen2.5:7b", "newer_request_started": newer},
        )

    def test_non_string_model_becomes_none(self):
        seen = {}

        def fake_abort(*, pc_ip_field, model_name, logger, newer_request_started=None):
            seen["model_name"] = model_name

        log = RecordingLogger()
        with mock.patch.object(ollama_stop_service, "best_effort_abort_ollama_inference", fake_abort):
            spawn_ollama_stop_thread("host", object(), log).join(timeout=5)
        self.assertIsNone(seen["model_name"])

    def test_helper_failure_is_logged_not_raised(self):
        """A background thread that raises would be silently lost; it must be logged instead."""

        def boom(**_kwargs):
            raise RuntimeError("unload failed")

        log = RecordingLogger()
        with mock.patch.object(ollama_stop_service, "best_effort_abort_ollama_inference", boom):
            spawn_ollama_stop_thread("host", "model", log).join(timeout=5)
        self.assertEqual(len(log.exception_calls), 1)

    def test_thread_is_a_named_daemon(self):
        """Daemon so a slow unload cannot block plugin shutdown."""
        log = RecordingLogger()
        with mock.patch.object(ollama_stop_service, "best_effort_abort_ollama_inference", lambda **_k: None):
            thread = spawn_ollama_stop_thread("host", "model", log)
        self.assertIsInstance(thread, threading.Thread)
        self.assertTrue(thread.daemon)
        self.assertEqual(thread.name, "bonsai-ollama-stop")
        thread.join(timeout=5)

    def test_returns_before_the_helper_finishes(self):
        """Stop must return to the UI immediately; the unload can take seconds."""
        release = threading.Event()
        started = threading.Event()

        def slow(**_kwargs):
            started.set()
            release.wait(timeout=5)

        log = RecordingLogger()
        with mock.patch.object(ollama_stop_service, "best_effort_abort_ollama_inference", slow):
            thread = spawn_ollama_stop_thread("host", "model", log)
            self.assertTrue(started.wait(timeout=5))
            self.assertTrue(thread.is_alive(), "spawn blocked until the unload finished")
            release.set()
            thread.join(timeout=5)


class _ReaderBlockedResponse(FakeResponse):
    """A reply whose reader sits in a read: close() waits for that read, as a real one waits on the reader's lock."""

    def __init__(self):
        super().__init__()
        self.read_returned = threading.Event()
        self.socket_shut_before_close = None
        self.fp = mock.Mock()
        self.fp.raw._sock = mock.Mock()
        self.fp.raw._sock.shutdown.side_effect = lambda _how: self.read_returned.set()

    def close(self):
        self.socket_shut_before_close = self.read_returned.is_set()
        if not self.read_returned.wait(timeout=5):  # the stalled read only ends when the socket is shut
            raise OSError("read never ended")
        self.closed = True


class TestCloseChatResponseWithoutWaiting(unittest.TestCase):
    def test_returns_at_once_with_a_stalled_reader_and_the_socket_is_shut_before_the_close(self):
        resp = _ReaderBlockedResponse()
        # The close is held until the call has come back: a call that waited for it could not come back first.
        let_go = threading.Event()
        real_close = resp.close

        def held_close() -> None:
            let_go.wait(20)
            real_close()

        resp.close = held_close
        thread = ollama_stop_service.close_chat_response_without_waiting(resp, RecordingLogger())
        self.assertFalse(resp.closed, "Stop waited on the stalled reader")
        let_go.set()
        thread.join(timeout=20)
        self.assertTrue(resp.socket_shut_before_close)
        self.assertTrue(resp.closed)

    def test_the_closing_thread_is_a_daemon_that_ends_by_itself(self):
        thread = ollama_stop_service.close_chat_response_without_waiting(FakeResponse(), RecordingLogger())
        self.assertTrue(thread.daemon)
        thread.join(timeout=5)
        self.assertFalse(thread.is_alive())

    def test_the_recorded_socket_is_shut_too(self):
        sock = mock.Mock()
        ollama_stop_service.close_chat_response_without_waiting(FakeResponse(), RecordingLogger(), sock).join(timeout=5)
        sock.shutdown.assert_called()

    def test_nothing_ever_raises_into_the_caller(self):
        class Hostile:
            @property
            def fp(self):
                raise RuntimeError("no socket for you")

            def close(self):
                raise ValueError("no close either")

        log = RecordingLogger()
        thread = ollama_stop_service.close_chat_response_without_waiting(Hostile(), log, mock.Mock(side_effect=OSError))
        thread.join(timeout=5)
        with mock.patch.object(ollama_stop_service.threading, "Thread", side_effect=RuntimeError("no more threads")):
            self.assertIsNone(ollama_stop_service.close_chat_response_without_waiting(FakeResponse(), log))
        self.assertTrue(log.exception_calls)


class TestChatSummaryDeadlineWithAStalledReply(unittest.TestCase):
    """The summary's time limit ends the call even when the reply stalls mid-read (the deadline's own close)."""

    def test_the_time_limit_ends_a_summary_whose_reply_went_quiet(self):
        from test_stop_never_blocks_the_loop import StalledReplyServer  # installs the decky stubs first
        from backend.chats import chat_summary_service as css
        from fake_ollama_stream import FakePlugin

        server = StalledReplyServer()
        self.addCleanup(server.close)
        real_stream = css._stream_ollama_chat_once

        def long_read_limit(url, model, messages, _timeout, *args, **kwargs):
            # The read limit stays far past the (patched, short) summary limit, so only the deadline can end it.
            return real_stream(url, model, messages, 60, *args, **kwargs)

        turns = [
            {"id": "q0", "role": "user", "text": "how do i beat the first boss", "app_name": "Hades"},
            {"id": "a0", "role": "assistant", "text": "Dash through the fire.", "app_name": "Hades"},
        ]
        plan = css.SummaryPlan(needed=True, covered_turns=turns, kept_turns=[], oldest_turns_unread=0, previous=None)
        started = time.monotonic()
        with (
            mock.patch.object(css, "SUMMARY_TIME_LIMIT_SECONDS", 0.5),
            mock.patch.object(css, "_stream_ollama_chat_once", long_read_limit),
        ):
            outcome = asyncio.run(
                css.write_chat_summary(
                    FakePlugin(), chat={"turns": turns}, plan=plan, model_name="gemma4:e2b-it-qat",
                    url=f"http://127.0.0.1:{server.port}/api/chat", keep_alive="5m", window_tokens=16384,
                    reply_language="english", request_id=1,
                )
            )
        took = time.monotonic() - started
        self.assertEqual(outcome.status, "timed_out")
        self.assertLess(took, 20, "the deadline's close waited on the stalled read")


if __name__ == "__main__":
    unittest.main()
