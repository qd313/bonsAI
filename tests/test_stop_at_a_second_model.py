"""Title: Stop while a second model is answering keeps what is on screen

Purpose: Run a real question with two installed models. The first one times out, so the second takes over.
Press Stop while the second one is at work, and read what a person is left with: the answer the screen is
handed and the saved chat. Words showing are kept, words behind a cover stay behind it, and the first
model's left-over words never take the place of the second's.
Used for: plan 118, package 34 ("Stop at a second model").
Solves: Every Stop test ran with the first model answering. After a takeover the plugin holds the first
model's broken-off answer aside, and nothing showed that a Stop keeps the words on screen instead.
Does not: Test a Stop in a later piece of one long answer (tests/test_stop_in_a_later_piece.py does), or
when another model takes over at all (tests/test_first_part_failure_keeps_the_answer.py does).

How it works: the background Ask runs whole (the harness of test_auto_mode_join.py) with only the HTTP reply
faked, one line per read. The second model's reply is never finished: after its last line the fake holds the
worker, as an AI that has gone quiet does, and the real Stop call is made then.
"""

from __future__ import annotations

import asyncio
import json
import threading
import time
import unittest
from typing import Any, Callable
from unittest.mock import patch

from test_auto_mode_join import DECK, MODEL, _RealAskHarness  # noqa: E402  (also installs the stubs)

from backend.ask import ollama_service  # noqa: E402
from backend.chats.chat_memory_service import strip_fenced_blocks  # noqa: E402

SECOND_MODEL = "qwen2.5:1.5b"
QUESTION = "how do i get to the tree"
F = "`" * 3
FIRST = "Go left to the bridge, then cross it and turn right at the tree."
SECOND = "Climb the tower by the river and wait there until the guard walks away."
_REAL_POST = ollama_service.post_ollama_chat


def _reply(text: str, then: Callable[[], None]):
    """One streamed reply: the text in small lines, one a read. After the last line ``then`` runs and, unless it
    raises, the connection closes."""
    body = [
        (json.dumps({"message": {"role": "assistant", "content": text[at:at + 7]}}) + "\n").encode()
        for at in range(0, len(text), 7)
    ]

    class _Rsp:
        def read1(self, _n: int) -> bytes:
            if body:
                return body.pop(0)
            then()
            return b""

        def close(self) -> None:
            pass

        def __enter__(self):
            return self

        def __exit__(self, *_):
            pass

    return _Rsp()


class StopAtASecondModel(_RealAskHarness):
    async def asyncSetUp(self) -> None:
        await super().asyncSetUp()
        how = patch("backend.ask.ollama_ask_service.list_installed_ollama_tags", return_value=[MODEL, SECOND_MODEL])
        how.start()
        self.addCleanup(how.stop)

    async def _stop_at_second(self, first: str, second: str, *, stop_lands: str = "before the worker") -> str:
        """Ask, let ``first`` time out, press Stop once all of ``second`` has arrived; the answer left.

        ``stop_lands``: "before the worker" is the real Stop call made while the worker waits for the AI's next
        line; "after the worker" only sets the stop flag, so the worker ends first and writes the stopped state.
        """
        chat = self.new_chat()
        pressed, release, worker_done = threading.Event(), threading.Event(), threading.Event()

        def goes_quiet() -> None:
            # A real time-out follows a long silence, and in a silence the screen is handed every word.
            until = time.monotonic() + 5
            while first and time.monotonic() < until:
                if self.plugin._partial_stream_snapshot.get("partial_response") == first:
                    break
                time.sleep(0.02)
            raise TimeoutError()

        def press() -> None:
            if stop_lands == "after the worker":
                self.plugin._abort_current_ollama_chat.set()
                pressed.set()
                return
            pressed.set()
            release.wait(10)

        replies, asked = [_reply(first, goes_quiet), _reply(second, press)], []

        def fake_urlopen(req: Any, *_a: Any, **_k: Any):
            asked.append(json.loads(req.data)["model"])
            return replies[len(asked) - 1]

        def real_post(url: str, model_name: str, *args: Any, **kwargs: Any) -> dict[str, Any]:
            # choose_window off and no connection record: the real call would open its own socket.
            kwargs.update(choose_window=False, on_connection_opened=None)
            try:
                return _REAL_POST(url, model_name, *args, **kwargs)
            finally:
                if model_name == SECOND_MODEL:
                    worker_done.set()

        with patch("backend.ask.ollama_service.urllib.request.urlopen", side_effect=fake_urlopen), patch(
            "backend.ask.ollama_ask_service.post_ollama_chat", side_effect=real_post
        ):
            await self.plugin.start_background_game_ai({
                "question": QUESTION, "PcIp": DECK, "ask_mode": "speed", "appId": "1234",
                "appName": "Deep Rock Galactic: Survivor", "chat_slot_id": chat,
            })
            task = self.plugin._background_task
            self.assertTrue(await asyncio.to_thread(pressed.wait, 10), "the second model never got to the Stop")
            if stop_lands == "before the worker":
                await self.plugin.abort_background_game_ai()
                release.set()
            else:
                await task
            self.assertTrue(await asyncio.to_thread(worker_done.wait, 10))
        done = await self.plugin.get_background_game_ai_status()
        self.assertEqual(asked, [MODEL, SECOND_MODEL], "the second model took over, and Stop asked no third")
        self.assertEqual(done["status"], "cancelled")
        shown = str(done["response"])
        self.assertEqual(self.saved_answer(chat)["text"], shown, "the saved chat and the screen hold the same words")
        return shown

    async def test_words_showing_are_kept(self) -> None:
        shown = await self._stop_at_second("", SECOND)
        self.assertEqual(shown, SECOND)

    async def test_words_behind_a_cover_stay_behind_it(self) -> None:
        shown = await self._stop_at_second("", f"Do this:\n{F}bonsai-spoiler\nThe boss is your father and he is blind")
        self.assertIn("Do this", shown)
        self.assertIn(F + "bonsai-spoiler", shown)
        self.assertEqual(shown.count(F), 2, f"the cover is closed: {shown!r}")
        self.assertIn("father", shown)
        self.assertNotIn("father", strip_fenced_blocks(shown)[0], shown)

    async def test_the_second_models_words_take_the_place_of_the_firsts(self) -> None:
        for lands in ("before the worker", "after the worker"):
            with self.subTest(stop_lands=lands):
                self.assertEqual(await self._stop_at_second(FIRST, SECOND, stop_lands=lands), SECOND)

    async def test_before_the_second_model_has_a_word_the_firsts_stay_on_screen(self) -> None:
        # A status mark and no word yet: the screen still holds the first model's answer, so that is what is kept.
        second = "<bonsai-status>Looking at the map</bonsai-status>\n"
        self.assertEqual(await self._stop_at_second(FIRST, second), FIRST)


if __name__ == "__main__":
    unittest.main()
