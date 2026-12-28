"""Tests for why a chat summary call failed (plan 103 lane B2).

A chat of forty-odd questions once showed "Couldn't sum up the chat this time" after about 68
seconds and the log could not say why: every failure logged the same line, and an HTTP error's
own words never reached the log at all. These tests pin the reason each way a summary call can
end, at the three places a person or the log reader looks: the outcome, the log line, and the
text of the failure the plain-language classifier is given (built by the same reply builders the
streamed call uses, so a reworded builder breaks a test instead of silently falling to "unknown").
"""

import asyncio
import io
import json
import time
import unittest
from types import SimpleNamespace
from urllib.error import URLError
import urllib.error
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()

from backend.ask.ollama_stream_failures import failed_call_reply, http_error_reply
from backend.chats.chat_summary_failure import (
    REASON_CUT_OFF,
    REASON_EMPTY,
    REASON_MODEL_ERROR,
    REASON_NO_ROOM,
    REASON_TIMED_OUT,
    REASON_UNKNOWN,
    REASON_UNREACHABLE,
    explain_failed_call,
    failed_mark,
    normalize_summary_mark,
)
from backend.chats.chat_summary_service import (
    SummaryPlan,
    decide_and_write_chat_summary,
    write_chat_summary,
)
from backend.ollama.token_accounting_service import reset_token_accounting
from fake_ollama_stream import FakePlugin, ndjson_response, one_line_reply

_TURNS = [
    {"id": "q0", "role": "user", "text": "how do i beat the first boss", "app_name": "Hades"},
    {"id": "a0", "role": "assistant", "text": "Dash through the fire.", "app_name": "Hades"},
]
_RUNNER_STOPPED = "llama runner process has terminated: exit status 2"


def _decide_call(chat):
    """One question's summary decision, with the same plain arguments every test here uses."""
    return decide_and_write_chat_summary(
        FakePlugin(), chat=chat, chat_turns=None,
        system_content="system", question="and the next boss?", ask_mode="speed",
        think_effort="off", room_tokens=16384, model_name="gemma4:e2b-it-qat",
        url="http://127.0.0.1:11434/api/chat", keep_alive="5m", reply_language="english",
        active_request_id=None, app_name="Hades", character_enabled=False,
        character_preset_id=None,
    )


class _Slow:
    """A response whose first read outlasts the (patched, short) time limit."""

    def read1(self, _n):
        time.sleep(0.4)
        return b""

    def close(self):
        pass

    def __enter__(self):
        return self

    def __exit__(self, *_):
        pass


DECK = "http://127.0.0.1:11434/api/chat"


class ExplainFailedCallTests(unittest.TestCase):
    def _why(self, result, **kw):
        return explain_failed_call(result, **kw)[0]

    def test_each_reply_the_stream_builds_gets_its_own_reason(self):
        http = http_error_reply(DECK, 500, _RUNNER_STOPPED, "m", False)
        http["body"] = _RUNNER_STOPPED
        self.assertEqual(self._why(http), REASON_MODEL_ERROR)
        self.assertEqual(self._why(failed_call_reply(DECK, TimeoutError(), "m", 120)), REASON_TIMED_OUT)
        self.assertEqual(self._why(failed_call_reply(DECK, URLError(ConnectionRefusedError()), "m", 120)), REASON_UNREACHABLE)
        self.assertEqual(self._why(failed_call_reply(DECK, URLError(TimeoutError()), "m", 120)), REASON_UNREACHABLE)
        self.assertEqual(self._why(failed_call_reply(DECK, ConnectionResetError(), "m", 120)), REASON_CUT_OFF)
        self.assertEqual(self._why({"success": False, "response": "mystery"}), REASON_UNKNOWN)

    def test_the_servers_own_words_reach_the_detail(self):
        reply = http_error_reply(DECK, 500, _RUNNER_STOPPED, "m", False)
        reason, detail = explain_failed_call(reply)
        self.assertEqual(reason, REASON_MODEL_ERROR)
        self.assertIn("HTTP 500", detail)
        self.assertIn(_RUNNER_STOPPED, detail)

    def test_a_server_that_says_the_chat_did_not_fit_is_no_room(self):
        body = '{"error":"the input length exceeds the context length"}'
        self.assertEqual(self._why(http_error_reply(DECK, 400, body, "m", False)), REASON_NO_ROOM)

    def test_a_long_detail_is_cut_and_kept_on_one_line(self):
        reply = http_error_reply(DECK, 500, "line one\n" + "x" * 900, "m", False)
        _reason, detail = explain_failed_call(reply)
        self.assertNotIn("\n", detail)
        self.assertLessEqual(len(detail), 300)

    def test_a_good_call_with_nothing_left_after_cleaning_is_empty(self):
        reason, detail = explain_failed_call(
            {"success": True, "done_reason": "length", "eval_count": 400},
            reply_was_empty=True, reply_chars=0, kept_chars=0,
        )
        self.assertEqual(reason, REASON_EMPTY)
        self.assertIn("length", detail)


class WriteChatSummaryReasonTests(unittest.TestCase):
    def setUp(self) -> None:
        reset_token_accounting()
        self.plugin = FakePlugin()
        self.plan = SummaryPlan(
            needed=True, covered_turns=_TURNS, kept_turns=[], oldest_turns_unread=0, previous=None
        )

    def _run(self):
        """The summary call, and every line it logged (info and warning), formatted."""
        with patch("backend.chats.chat_summary_service.logger") as log:
            outcome = asyncio.run(
                write_chat_summary(
                    self.plugin, chat={"turns": _TURNS}, plan=self.plan,
                    model_name="gemma4:e2b-it-qat", url="http://127.0.0.1:11434/api/chat",
                    keep_alive="5m", window_tokens=16384, reply_language="english", request_id=1,
                )
            )
        lines = [c.args[0] % c.args[1:] for c in log.info.call_args_list + log.warning.call_args_list]
        return outcome, "\n".join(lines)

    @patch("backend.ask.ollama_chat_stream.open_reporting_socket")
    def test_a_server_error_logs_the_servers_own_words(self, mock_urlopen):
        """The commonest way a loaded Deck fails: the model's runner dies and Ollama answers HTTP
        500. The log used to say only "failed"; the body that names the cause was never written."""
        mock_urlopen.side_effect = urllib.error.HTTPError(
            "http://x/api/chat", 500, "err", {}, io.BytesIO(_RUNNER_STOPPED.encode())
        )

        outcome, log = self._run()

        self.assertEqual((outcome.status, outcome.reason), ("failed", REASON_MODEL_ERROR))
        self.assertIn("chat_summary: failed in", log)
        self.assertIn(REASON_MODEL_ERROR, log)
        self.assertIn(_RUNNER_STOPPED, log)
        self.assertIn("16384", log)  # the window, beside the input estimate

    @patch("backend.ask.ollama_chat_stream.open_reporting_socket")
    def test_an_error_streamed_mid_answer_is_a_model_error_with_its_words(self, mock_urlopen):
        mock_urlopen.return_value = ndjson_response([json.dumps({"error": "model runner has unexpectedly stopped"})])

        outcome, log = self._run()

        self.assertEqual(outcome.reason, REASON_MODEL_ERROR)
        self.assertIn("model runner has unexpectedly stopped", log)

    @patch("backend.ask.ollama_chat_stream.open_reporting_socket")
    def test_a_stream_that_ends_without_finishing_is_cut_off(self, mock_urlopen):
        mock_urlopen.return_value = ndjson_response(
            [json.dumps({"message": {"role": "assistant", "content": "Game: Hades"}})]
        )

        outcome, log = self._run()

        self.assertEqual((outcome.status, outcome.reason), ("failed", REASON_CUT_OFF))
        self.assertIn(REASON_CUT_OFF, log)

    @patch("backend.ask.ollama_chat_stream.open_reporting_socket")
    def test_no_connection_is_unreachable(self, mock_urlopen):
        mock_urlopen.side_effect = urllib.error.URLError(ConnectionRefusedError())

        outcome, _log = self._run()

        self.assertEqual(outcome.reason, REASON_UNREACHABLE)

    @patch("backend.chats.chat_summary_service.SUMMARY_TIME_LIMIT_SECONDS", 0.1)
    @patch("backend.ask.ollama_chat_stream.open_reporting_socket")
    def test_running_out_of_time_says_so_in_the_outcome_and_the_log(self, mock_urlopen):
        mock_urlopen.return_value = _Slow()

        outcome, log = self._run()

        self.assertEqual((outcome.status, outcome.reason), ("timed_out", REASON_TIMED_OUT))
        self.assertIn("chat_summary: timed_out in", log)
        self.assertIn("limit", log)

    @patch("backend.ask.ollama_chat_stream.open_reporting_socket")
    def test_an_empty_reply_says_how_the_model_ended(self, mock_urlopen):
        mock_urlopen.return_value = ndjson_response(
            [json.dumps({"message": {"role": "assistant", "content": ""}, "done": True, "done_reason": "length"})]
        )

        outcome, log = self._run()

        self.assertEqual((outcome.status, outcome.reason), ("failed", REASON_EMPTY))
        self.assertIn("length", log)

    @patch("backend.ask.ollama_chat_stream.open_reporting_socket")
    def test_a_written_summary_has_no_reason(self, mock_urlopen):
        mock_urlopen.return_value = one_line_reply("Player asked how to beat the first boss.")

        outcome, log = self._run()

        self.assertEqual((outcome.status, outcome.reason), ("written", ""))
        self.assertIn("chat_summary: written in", log)


class SummaryMarkTests(unittest.TestCase):
    """The mark saved on the answer (and read by the screen) carries the reason: "failed:<reason>"."""

    def test_a_failure_mark_carries_a_reason_the_screen_has_a_sentence_for(self):
        self.assertEqual(failed_mark(REASON_TIMED_OUT), "failed:timed_out")
        self.assertEqual(failed_mark(REASON_UNKNOWN), "failed")
        self.assertEqual(failed_mark(""), "failed")

    def test_only_the_marks_the_screen_understands_are_kept(self):
        for mark in ("written", "failed", "failed:empty", "failed:no_room"):
            self.assertEqual(normalize_summary_mark(mark), mark)
        self.assertEqual(normalize_summary_mark("failed:something_new"), "failed")
        for nothing in ("", None, "bogus", 7):
            self.assertEqual(normalize_summary_mark(nothing), "")

    @patch("backend.chats.chat_summary_service._title_to_second_guess", return_value="")
    @patch("backend.ask.ollama_chat_stream.open_reporting_socket")
    def test_a_summary_that_hit_a_server_error_is_marked_with_why_before_the_answer(
        self, mock_urlopen, _title
    ):
        """The level the Deck looks at: the mark the answer is saved with, which is what decides
        the line the player reads under their question."""
        mock_urlopen.side_effect = urllib.error.HTTPError(
            "http://x/api/chat", 500, "err", {}, io.BytesIO(_RUNNER_STOPPED.encode())
        )
        plan = SummaryPlan(needed=True, covered_turns=_TURNS, kept_turns=[], oldest_turns_unread=0, previous=None)
        with patch("backend.chats.chat_summary_service.plan_summary", return_value=plan):
            _turns, summary, mark, stopped = asyncio.run(
                _decide_call({"id": "c1", "turns": _TURNS})
            )
        self.assertEqual((summary, mark, stopped), (None, "failed:model_error", False))


class SummaryThatCannotBeSavedTests(unittest.TestCase):
    """A full disk must not cost the player the answer (plan 118)."""

    @patch("backend.chats.chat_summary_service._title_to_second_guess", return_value="")
    def test_the_question_is_still_answered_with_the_new_notes_and_marked_as_not_summed_up(self, _title):
        plan = SummaryPlan(needed=True, covered_turns=_TURNS, kept_turns=[], oldest_turns_unread=0, previous=None)
        written = SimpleNamespace(status="written", summary={"text": "They beat the first boss."})
        full = RuntimeError("Failed to save the chat: OSError: No space left on device")
        with patch("backend.chats.chat_summary_service.plan_summary", return_value=plan), \
                patch("backend.chats.chat_summary_service.write_chat_summary", return_value=written), \
                patch("backend.chats.chat_turn_recorder.save_chat_summary", side_effect=full):
            _turns, summary, mark, stopped = asyncio.run(_decide_call({"id": "c1", "turns": _TURNS}))
        self.assertEqual((summary, mark, stopped), (written.summary, "failed", False))


class NoSummaryDueLogTests(unittest.TestCase):
    """A question in a chat that needs no new summary leaves one line saying so (plan 104 B2),
    so the log tells "not due" apart from "failed" -- the level the driver reads."""

    def _decide(self, chat):
        with patch("backend.chats.chat_summary_service.logger") as log:
            result = asyncio.run(
                _decide_call(chat)
            )
        lines = [c.args[0] % c.args[1:] for c in log.info.call_args_list]
        return result, " | ".join(lines)

    def test_a_chat_with_a_saved_summary_and_room_left_logs_that_none_was_due(self):
        turns = _TURNS + [
            {"id": "q1", "role": "user", "text": "and the second boss", "app_name": "Hades"},
            {"id": "a1", "role": "assistant", "text": "Throw the spear.", "app_name": "Hades"},
            {"id": "q2", "role": "user", "text": "and the next boss?", "app_name": "Hades"},
        ]
        summary = {"text": "Asked about bosses.", "covers_through_turn_id": "a0", "turns_covered": 26}
        (_t, carried, mark, stopped), logged = self._decide({"id": "c1", "turns": turns, "summary": summary})
        self.assertEqual((carried, mark, stopped), (summary, "", False))
        self.assertIn("chat_summary: none due before this answer", logged)
        self.assertIn("the saved one covers 26 entries", logged)
        self.assertIn("2 newer entries", logged)

    def test_a_chat_with_no_summary_says_none_saved_yet(self):
        turns = _TURNS + [{"id": "q1", "role": "user", "text": "and the next boss?", "app_name": "Hades"}]
        _result, logged = self._decide({"id": "c1", "turns": turns})
        self.assertIn("none saved yet", logged)


if __name__ == "__main__":
    unittest.main()
