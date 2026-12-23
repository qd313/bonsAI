"""Title: A long answer whose later part fails keeps what had arrived

Purpose: Ask a real question with a fake model that hits the length wall once, writes half of the second
piece, and then times out, loses the connection or reports an error. Then read what a person is left with: the
answer the screen is handed, the one-word reason its line is drawn from, the saved chat, and whether the screen
is told the words are in it (the pop-up says "kept" only then).
Used for: plan 111, row P111-LATE-FAILURE-KEEPS-TEXT (mock-up board 11, tab 8, pick A).
Solves: The failed piece's error alone used to come back, so the finished pieces vanished and the technical
error took their place, and after a time-out the next model started the answer over.
Does not: Draw the line (MainTabChatTranscript.replyBlock.test.tsx does).

How it works: the background Ask runs whole (the harness of test_auto_mode_join.py), with only the HTTP reply
faked and two models installed, so a second model being asked would show in the list of requests.
"""

from __future__ import annotations

import asyncio
import http.client
import io
import json
import time
import unittest
import urllib.error
from typing import Any, Callable
from unittest.mock import patch

from test_auto_mode_join import MODEL, _RealAskHarness  # noqa: E402  (also installs the stubs)

from backend.ask import ollama_service  # noqa: E402
from backend.ask.ollama_stream_failures import why_it_broke  # noqa: E402
from backend.chats import chat_turn_recorder  # noqa: E402
from backend.chats.chat_memory_service import strip_fenced_blocks  # noqa: E402
from backend.chats.chat_slot_service import append_turn, load_slot  # noqa: E402

SECOND_MODEL = "qwen2.5:1.5b"
QUESTION = "how do i get to the tree"
F = "`" * 3
FIRST = "Go left to the bridge, then cross it and turn right at the tree."
HALF = " Then wait for the guard to walk away and"
_REAL_POST = ollama_service.post_ollama_chat


def _line(text: str, **more: Any) -> bytes:
    return (json.dumps({"message": {"role": "assistant", "content": text}, **more}) + "\n").encode()


def _reply(text: str, end: Any):
    """One streamed reply: the text in small lines, then ``end``: a done reason, an error to raise, a raw line,
    or None for a connection that closes with no end mark."""
    body: list[Any] = [_line(text[at:at + 7]) for at in range(0, len(text), 7)]
    if isinstance(end, str):
        body.append(_line("", done=True, done_reason=end))
    elif end is not None:
        body.append(end)

    class _Rsp:
        def read1(self, _n: int) -> bytes:
            if not body:
                return b""
            if isinstance(body[0], BaseException):
                raise body[0]
            return body.pop(0)

        def close(self) -> None:
            pass

        def __enter__(self):
            return self

        def __exit__(self, *_):
            pass

    return _Rsp()


def _http_500() -> urllib.error.HTTPError:
    return urllib.error.HTTPError("http://x/api/chat", 500, "no", {}, io.BytesIO(b"runner stopped"))  # type: ignore[arg-type]


class ALaterPieceFails(_RealAskHarness):
    async def asyncSetUp(self) -> None:
        await super().asyncSetUp()
        for how in (
            patch("backend.ask.ollama_ask_service.list_installed_ollama_tags", return_value=[MODEL, SECOND_MODEL]),
            patch("backend.ask.ollama_chat_stream.OLLAMA_DELTA_PARSE_INTERVAL_S", 0),
        ):
            how.start()
            self.addCleanup(how.stop)
        self.chat = self.new_chat()

    async def _ask(self, *replies: Any, on_text: Callable[[str], None] | None = None, question: str = QUESTION, mode: str = "speed") -> dict:
        """Ask with these replies in order (an error in the list is raised instead); the finished status."""
        waiting, self.asked = list(replies), []
        self.assertTrue(waiting)

        def fake_urlopen(req: Any, *_a: Any, **_k: Any):
            self.asked.append(json.loads(req.data)["model"])
            reply = waiting.pop(0)
            if isinstance(reply, BaseException):
                raise reply
            return reply

        def real_post(*args: Any, **kwargs: Any) -> dict[str, Any]:
            kwargs.update(choose_window=False, on_connection_opened=None)  # the real call would open its own socket
            if on_text and kwargs.get("on_delta"):
                real = kwargs["on_delta"]
                kwargs["on_delta"] = lambda text, *a, **kw: (real(text, *a, **kw), on_text(text))[0]
            return _REAL_POST(*args, **kwargs)

        with patch("backend.ask.ollama_service.urllib.request.urlopen", side_effect=fake_urlopen), patch(
            "backend.ask.ollama_ask_service.post_ollama_chat", side_effect=real_post
        ):
            return (await self.ask(question, mode, self.chat))["done"]

    def _assert_kept(self, done: dict, why: str, *words: str) -> str:
        shown = str(done["response"])
        self.assertTrue(shown.startswith(FIRST), shown)
        for said in words:
            self.assertIn(said, shown)
        for never in ("Ollama", "Continuing", "did not arrive", "Request"):
            self.assertNotIn(never, shown)
        self.assertEqual(done["rest_missing"], why)
        self.assertEqual(self.asked, [self.asked[0]] * 2, "two pieces of one model, and no second model")
        saved = self.saved_answer(self.chat)
        self.assertEqual((saved["text"], saved["outcome"], saved["rest_missing"]), (shown, "stopped", why))
        self.assertIs(done["kept_in_chat"], True)
        return shown

    async def test_each_failure_in_the_second_piece_keeps_the_answer_and_says_why(self) -> None:
        # The line the Deck check looks at: the words being read are still the answer, with the reason beside them.
        broken = json.dumps({"error": "model runner has unexpectedly stopped"}).encode() + b"\n"
        cases = {
            "read time-out": (TimeoutError("timed out"), "too_slow"),
            "closed with no end": (None, "lost"),
            "reset": (ConnectionResetError("reset"), "lost"),
            "cut chunk": (http.client.IncompleteRead(b""), "lost"),
            "streamed error": (broken, "error"),
        }
        for name, (end, why) in cases.items():
            with self.subTest(name):
                self.chat = self.new_chat()
                done = await self._ask(_reply(FIRST, "length"), _reply(HALF, end))
                self._assert_kept(done, why, "Then wait for the guard to walk")
                self.assertTrue(done["error"], "the technical reason is not lost")

    async def test_a_second_request_that_never_opens_keeps_the_first_piece(self) -> None:
        cases: list[tuple[BaseException, str]] = [
            (_http_500(), "error"),
            (urllib.error.URLError(ConnectionRefusedError()), "lost"),
            (urllib.error.URLError(TimeoutError()), "too_slow"),
        ]
        for failure, why in cases:
            with self.subTest(why):
                self.chat = self.new_chat()
                done = await self._ask(_reply(FIRST, "length"), failure)
                self.assertEqual(self._assert_kept(done, why), FIRST)

    async def test_the_words_are_not_called_kept_when_they_did_not_get_into_a_chat(self) -> None:
        def cannot_write(*_a: Any, **_k: Any) -> None:
            raise RuntimeError("disk full")

        real_append = chat_turn_recorder.chat_append_turn
        cases = {
            "the save fails": cannot_write,
            "the chat is gone": lambda *a, **k: None,
            "no chat was made": None,
        }
        for name, instead in cases.items():
            with self.subTest(name):
                self.chat = self.new_chat() if instead else ""

                def only_the_answer(*args: Any, **kwargs: Any) -> Any:
                    return (instead if kwargs["role"] == "assistant" else real_append)(*args, **kwargs)

                with patch.object(chat_turn_recorder, "chat_append_turn", only_the_answer if instead else real_append):
                    done = await self._ask(_reply(FIRST, "length"), _reply(HALF, TimeoutError()))
                self.assertEqual((done["status"], done["rest_missing"]), ("cancelled", "too_slow"))
                self.assertTrue(done["response"].startswith(FIRST), "the words stay on screen")
                self.assertIs(done["kept_in_chat"], False)

    async def test_a_poll_that_arrives_while_the_answer_is_being_saved_hears_that_it_was(self) -> None:
        # The watch behind the pop-up stops at the first finished status, so that one has to know.
        real_append, loop, polls = chat_turn_recorder.chat_append_turn, asyncio.get_running_loop(), []

        def slow_append(*args: Any, **kwargs: Any) -> Any:
            if kwargs["role"] == "assistant":
                polls.append(asyncio.run_coroutine_threadsafe(self.plugin.get_background_game_ai_status(), loop))
                time.sleep(0.2)
            return real_append(*args, **kwargs)

        with patch.object(chat_turn_recorder, "chat_append_turn", slow_append):
            await self._ask(_reply(FIRST, "length"), _reply(HALF, TimeoutError()))
        heard = await asyncio.wrap_future(polls[0])
        self.assertEqual((heard["rest_missing"], heard["kept_in_chat"]), ("too_slow", True))

    async def test_nothing_being_read_leaves_the_screen_at_the_failure(self) -> None:
        texts: list[str] = []
        await self._ask(_reply(FIRST, "length"), _reply(HALF, TimeoutError()), on_text=texts.append)
        self.assertIn("Then wait for the guard to walk away", texts[-1])
        self.assertNotIn("Continuing", texts[-1])

    async def test_a_failure_in_the_first_piece_is_as_before(self) -> None:
        done = await self._ask(_reply(HALF, TimeoutError()), _reply("The second model answers.", "stop"))
        self.assertEqual(len(set(self.asked)), 2, "after a time-out the next model is still tried")
        self.assertEqual((done["status"], done["response"], done["rest_missing"]), ("completed", "The second model answers.", None))
        self.chat = self.new_chat()
        done = await self._ask(_reply(HALF, ConnectionResetError()))
        self.assertEqual((done["status"], done["rest_missing"]), ("failed", None))
        self.assertIn("Ollama request failed", done["response"])
        saved = self.saved_answer(self.chat)
        self.assertEqual(saved["outcome"], "failed")
        self.assertNotIn("rest_missing", saved)

    async def test_a_first_piece_with_no_words_to_keep_is_an_ordinary_failure(self) -> None:
        only_a_menu = f'{F}bonsai-strategy-branches\n{{"question": "Where are you'
        done = await self._ask(_reply(only_a_menu, "length"), _reply("", ConnectionResetError()))
        self.assertEqual((done["status"], done["rest_missing"]), ("failed", None))

    async def test_a_cover_or_a_choice_block_cut_in_the_middle_never_shows_its_inside(self) -> None:
        cover = f"\n\nAfter that:\n{F}bonsai-spoiler\nThe boss is your father and he is blind."
        done = await self._ask(_reply(FIRST, "length"), _reply(cover, TimeoutError()))
        shown = self._assert_kept(done, "too_slow", "After that", F + "bonsai-spoiler")
        self.assertNotIn("father", strip_fenced_blocks(shown)[0])
        self.chat = self.new_chat()
        menu = f'\n\nAfter that:\n{F}bonsai-strategy-branches\n{{"question": "Where are you stuck'
        done = await self._ask(_reply(FIRST, "length"), _reply(menu, TimeoutError()))
        shown = self._assert_kept(done, "too_slow", "After that")
        self.assertNotIn("stuck", shown)
        self.assertNotIn(F, shown)

    async def test_an_ending_answer_stays_inside_its_one_cover(self) -> None:
        done = await self._ask(
            _reply(FIRST, "length"), _reply(HALF, TimeoutError()), question="How does Hollow Knight end?"
        )
        shown = str(done["response"])
        self.assertEqual(done["rest_missing"], "too_slow")
        self.assertIn("Then wait", shown)
        outside = strip_fenced_blocks(shown)[0]
        self.assertNotIn("bridge", outside)
        self.assertNotIn("guard", outside)

    async def test_words_all_behind_an_open_cover_leave_an_ordinary_failure(self) -> None:
        # A protected name in play: the live cover holds back every word of a cover still open, so nothing is kept.
        self.plugin._build_system_prompt = lambda *_a, **_k: "[Hollow Knight / boss: Soul Master]\nHe slams the floor."
        start = self.plugin.start_background_game_ai
        self.plugin.start_background_game_ai = lambda p: start({**p, "appId": "367520", "appName": "Hollow Knight"})
        ending = "How does Hollow Knight end?"
        for question, first in ((ending, FIRST), ("how do i beat the caster", f"{F}bonsai-spoiler\n{FIRST}")):
            with self.subTest(question, ends="time-out"):
                self.chat = self.new_chat()
                done = await self._ask(_reply(first, "length"), _reply(HALF, TimeoutError()),
                                       _reply("The second model answers.", "stop"), question=question, mode="strategy")
                self.assertEqual((done["status"], done["rest_missing"]), ("completed", None))
                self.assertIn("The second model answers.", done["response"])
                self.assertEqual(len(set(self.asked)), 2, "the next model is tried, as after any time-out")
                self.assertNotIn("rest_missing", self.saved_answer(self.chat))
            with self.subTest(question, ends="connection lost"):
                self.chat = self.new_chat()
                done = await self._ask(_reply(first, "length"), _reply(HALF, ConnectionResetError()),
                                       question=question, mode="strategy")
                self.assertEqual((done["status"], done["rest_missing"]), ("failed", None))
                self.assertIn("Ollama request failed", done["response"])
                saved = self.saved_answer(self.chat)
                self.assertEqual((saved["outcome"], saved["text"]), ("failed", done["response"]))

    async def test_a_stop_at_the_same_moment_is_a_stop(self) -> None:
        def press(text: str) -> None:
            if "walk away" in text:
                self.plugin._abort_current_ollama_chat.set()

        done = await self._ask(_reply(FIRST, "length"), _reply(HALF, TimeoutError()), on_text=press)
        self.assertEqual((done["status"], done["rest_missing"]), ("cancelled", None))
        self.assertIn("Then wait", done["response"])
        self.assertNotIn("rest_missing", self.saved_answer(self.chat))

    async def test_the_chat_file_keeps_only_a_known_reason_and_only_on_a_stopped_answer(self) -> None:
        for outcome, why in (("stopped", "lost"), ("stopped", "<b>x</b>"), ("stopped", ["lost"]), ("", "lost"), ("failed", "lost")):
            append_turn(self.tmp, self.chat, role="assistant", text="x", outcome=outcome, rest_missing=why)  # type: ignore[arg-type]
        turns = load_slot(self.tmp, self.chat)["turns"]
        self.assertEqual([t.get("rest_missing") for t in turns], ["lost", None, None, None, None])


class WhyItBroke(unittest.TestCase):
    def test_an_error_that_is_neither_time_nor_connection_is_the_ais(self) -> None:
        self.assertEqual(why_it_broke(ValueError("x")), "error")
        self.assertEqual(why_it_broke(urllib.error.URLError("no host")), "lost")


if __name__ == "__main__":
    unittest.main()
