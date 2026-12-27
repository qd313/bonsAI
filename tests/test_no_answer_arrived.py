"""Title: Nothing of an answer arrived: plain words, and the real error under them

Purpose: Ask a real question, let the call fail before any word, and read what a person is left with in the chat
and in the chat file: the plain sentence, an empty line, the error's own name and words.
Used for: plan 118, package 18 (mock-up board 25, tab 2, "Plain words on top"); the Deck checks with a silent, a
broken and a far-away stand-in AI.
Solves: The chat said "Ollama request failed for model ...", and a busy AI read "The AI is not set up on this Deck
yet" although it was.
Does not: Draw the pair (noAnswerNotice.test.tsx does).

How it works: the harness of test_late_part_failure_keeps_the_answer.py: the real background Ask with only the HTTP
reply faked.
"""

from __future__ import annotations

import http.client
import io
import json
import unittest
import urllib.error
from pathlib import Path
from unittest.mock import patch

import test_late_part_failure_keeps_the_answer as late  # also installs the stubs
from test_auto_mode_join import MODEL, _RealAskHarness  # noqa: E402

from backend.ask.no_models_reply import no_models_message  # noqa: E402
from backend.core import failure_words as words  # noqa: E402
from backend.ollama import local_ollama_setup_service as setup  # noqa: E402
from backend.ollama.ollama_urls import normalize_ollama_base  # noqa: E402

_reply = late._reply
NOT_SET_UP = "The AI is not set up on this Deck yet."
RUNNER = "model runner has unexpectedly stopped, this may be due to resource limitations or an internal error"


def _http(body: bytes, status: int = 500) -> urllib.error.HTTPError:
    return urllib.error.HTTPError("http://x/api/chat", status, "Internal Server Error", {}, io.BytesIO(body))  # type: ignore[arg-type]


class TheChatSaysBoth(_RealAskHarness):
    _ask = late.ALaterPieceFails._ask

    async def _said(self, *replies) -> list[str]:
        self.chat = self.new_chat()
        with patch("backend.ask.ollama_ask_service.list_installed_ollama_tags", return_value=[MODEL]), patch(
            "backend.ask.ollama_chat_stream.OLLAMA_DELTA_PARSE_INTERVAL_S", 0
        ):
            done = await self._ask(*replies)
        self.assertEqual(done["status"], "failed", done["response"])
        saved = self.saved_answer(self.chat)
        self.assertEqual((saved["text"], saved["outcome"]), (done["response"], "failed"))
        return done["response"].split("\n\n")

    async def test_each_way_to_fail_has_its_own_plain_words_and_the_error_as_it_is(self) -> None:
        cases = {
            "dropped": (ConnectionResetError(104, "Connection reset by peer"),
                        "The connection to the AI was lost.", "ConnectionResetError: [Errno 104] Connection reset by peer"),
            "refused": (urllib.error.URLError(ConnectionRefusedError(111, "Connection refused")),
                        "The AI on this Deck did not answer.", "URLError: [Errno 111] Connection refused"),
            "the AI's own error": (_http(json.dumps({"error": RUNNER}).encode()),
                                   "The AI stopped with an error.", f"HTTP 500: {RUNNER}"),
            "too slow": (TimeoutError("timed out"), "The AI took too long.", "TimeoutError: timed out"),
        }
        for name, (error, plain, small) in cases.items():
            with self.subTest(name):
                said = await self._said(error)
                self.assertEqual(said[0], f"No answer arrived. {plain}")
                self.assertTrue(said[1].startswith(f"{small} · "), said[1])
                self.assertTrue(said[1].endswith(f" · {MODEL}"), said[1])

    async def test_a_closed_stream_says_so_too(self) -> None:
        self.assertEqual(await self._said(_reply("", None)), [
            "No answer arrived. The connection to the AI was lost.",
            f"The stream ended before the answer was complete · {MODEL}"])

    async def test_an_answer_that_had_begun_is_not_called_none(self) -> None:
        """The start is held back (it is the copied status sentence), so not one letter was handed on."""
        with patch("backend.ask.ollama_chat_stream.CopiedStatusExample") as held:
            held.return_value.feed.return_value = ""
            held.return_value.rest.return_value = ""
            said = await self._said(_reply("Looking into the boss", ConnectionResetError()))
        self.assertEqual(said[0], "The answer broke off. The connection to the AI was lost.")


class NoModelList(_RealAskHarness):
    """The list of models could not be read: only a Deck without an AI is told that it has none."""

    async def _said(self, error, *, set_up: bool, address: str = "127.0.0.1") -> str:
        def tags(req, *_a, **_k):
            raise error

        with patch.object(setup.urllib.request, "urlopen", tags), patch(
            "backend.ask.ollama_ask_service.probe_ollama_http_ok", return_value=True
        ), patch("backend.ask.no_models_reply.local_ollama_cli_home_ready", return_value=set_up):
            host, _port, base = normalize_ollama_base(address)
            self.assertEqual(setup.list_installed_ollama_tags(base), [])
            return no_models_message(host, base)

    async def test_a_busy_ai_is_not_called_missing(self) -> None:
        for set_up in (True, False):  # an answer that is only slow proves that an AI is there
            said = await self._said(TimeoutError("timed out"), set_up=set_up)
            self.assertEqual(said, "No answer arrived. The AI took too long.\n\nTimeoutError: timed out")

    async def test_nothing_there_is_not_set_up_only_where_it_never_was(self) -> None:
        refused = urllib.error.URLError(ConnectionRefusedError(111, "Connection refused"))
        self.assertTrue((await self._said(refused, set_up=False)).startswith(NOT_SET_UP))
        self.assertEqual(await self._said(refused, set_up=True),
                         "No answer arrived. The AI on this Deck did not answer.\n\nURLError: [Errno 111] Connection refused")

    async def test_a_pc_is_named_with_its_address(self) -> None:
        said = await self._said(urllib.error.URLError(OSError(113, "No route to host")), set_up=True, address="192.168.1.20")
        self.assertEqual(said, "No answer arrived. bonsAI could not reach your PC.\n\n"
                               "URLError: [Errno 113] No route to host · 192.168.1.20:11434")

    async def test_the_whole_question_says_it(self) -> None:
        with patch("backend.ask.ollama_ask_service.recover_loopback_ollama_listening"), patch(
            "backend.ask.ollama_ask_service.probe_ollama_http_ok", return_value=True
        ), patch("backend.ask.no_models_reply.local_ollama_cli_home_ready", return_value=True), patch.object(
            setup.urllib.request, "urlopen", side_effect=TimeoutError("timed out")
        ), patch("backend.ask.ollama_ask_service.list_installed_ollama_tags", setup.list_installed_ollama_tags):
            self.chat = self.new_chat()
            done = (await self.ask("How do I beat the boss?", "speed", self.chat))["done"]
        self.assertEqual(done["response"].split("\n\n")[0], "No answer arrived. The AI took too long.")


class TheSmallLine(unittest.TestCase):
    def test_it_is_one_short_line_without_code(self) -> None:
        long = words.real_error(ValueError("x" * 400), "gemma4:e2b")
        self.assertEqual((len(long.split(" · ")[0]), long.split(" · ")[1]), (words.MAX_ERROR_LETTERS, "gemma4:e2b"))
        self.assertEqual(words.http_error_words(502, "<html><style>p{}</style><h1>502 Bad\nGateway</h1></html>"), "HTTP 502: 502 Bad Gateway")
        self.assertEqual(words.real_error("Traceback (most recent call last):\n  File x\nKeyError: `a`"), "KeyError: a")
        self.assertEqual(words.real_error("a < b and c > d"), "a < b and c > d")

    def test_the_screen_looks_for_the_same_opening_words(self) -> None:
        notice = Path(__file__).parents[1] / "src/features/answer/transcript/noAnswerNotice.ts"
        for opening in (words.NO_ANSWER, words.BROKE_OFF):
            self.assertIn(f'= "{opening}";', notice.read_text(encoding="utf-8"))

    def test_a_password_in_the_address_stays_out(self) -> None:
        self.assertEqual(words.address_of("http://me:secret@10.0.0.2:11434/api/chat"), "10.0.0.2:11434")

    def test_a_reply_that_is_no_ollama_is_told_apart(self) -> None:
        for error in (http.client.BadStatusLine("SSH-2.0"), json.JSONDecodeError("no", "x", 0)):
            self.assertEqual(words.how_it_failed(error), words.BAD_REPLY)
        self.assertEqual(words.how_it_failed(http.client.RemoteDisconnected()), words.LOST)
        self.assertEqual(words.how_it_failed(KeyError("x")), words.OWN_ERROR)


if __name__ == "__main__":
    unittest.main()
