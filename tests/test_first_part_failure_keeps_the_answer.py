"""Title: An answer that breaks off in its first part keeps the words that were on screen

Purpose: Ask a real question, have the reply break off after some words, and read what a person is left with:
the answer the screen is handed, the one-word reason its line is drawn from, the saved chat, whether the screen
is told the words are in it, and what "Show details" holds.
Used for: plan 114, the Deck evidence plan114-B7-WORDS ("popup_nothing").
Solves: A later part that failed kept its words, but a failure in the first part threw them away and put
an error in their place.
Does not: Draw the line (MainTabChatTranscript.replyBlock.test.tsx does). The dropped connection over a real
socket is in test_stand_in_ai.py.

How it works: the harness of test_late_part_failure_keeps_the_answer.py (the real background Ask, two models
installed, only the HTTP reply faked). After a time-out the next model is tried, so those cases give it a reply
of its own.
"""

from __future__ import annotations

import http.client
import json
import unittest
import urllib.error
from unittest.mock import patch

import test_late_part_failure_keeps_the_answer as late  # also installs the stubs
from test_auto_mode_join import MODEL, _RealAskHarness  # noqa: E402

from backend.chats.chat_memory_service import strip_fenced_blocks  # noqa: E402

FIRST, F, _reply = late.FIRST, late.F, late._reply
REFUSED = urllib.error.URLError(ConnectionRefusedError())


class TheFirstPieceFails(_RealAskHarness):
    _ask = late.ALaterPieceFails._ask

    async def asyncSetUp(self) -> None:
        await super().asyncSetUp()
        for how in (
            patch("backend.ask.ollama_ask_service.list_installed_ollama_tags",
                  return_value=[MODEL, late.SECOND_MODEL]),
            patch("backend.ask.ollama_chat_stream.OLLAMA_DELTA_PARSE_INTERVAL_S", 0),
        ):
            how.start()
            self.addCleanup(how.stop)
        self.chat = self.new_chat()

    async def _assert_kept(self, done: dict, why: str) -> str:
        shown = str(done["response"])
        self.assertEqual((done["status"], done["rest_missing"]), ("cancelled", why), shown)
        for never in ("Ollama", "did not arrive", "Request"):
            self.assertNotIn(never, shown)
        self.assertTrue(done["error"], "the technical reason is not lost")
        saved = self.saved_answer(self.chat)
        self.assertEqual((saved["text"], saved["outcome"], saved["rest_missing"]), (shown, "stopped", why))
        self.assertIs(done["kept_in_chat"], True)
        # "Show details" is this answer's own, on screen and in the chat file.
        screen = await self.plugin.get_input_transparency()
        self.assertEqual(
            (screen["snapshot"]["final_response"], screen["snapshot"]["ollama_model"]), (shown, self.asked[0])
        )
        self.assertIsNotNone(saved["transparency"])
        return shown

    async def test_each_failure_that_ends_the_answer_keeps_its_words(self) -> None:
        broken = json.dumps({"error": "model runner has unexpectedly stopped"}).encode() + b"\n"
        cases = {
            "closed with no end": (None, "lost"),
            "reset": (ConnectionResetError("reset"), "lost"),
            "cut chunk": (http.client.IncompleteRead(b""), "lost"),
            "streamed error": (broken, "error"),
        }
        for name, (end, why) in cases.items():
            with self.subTest(name):
                self.chat = self.new_chat()
                done = await self._ask(_reply(FIRST, end))
                self.assertEqual(await self._assert_kept(done, why), FIRST)
                self.assertEqual(len(self.asked), 1, "no other model starts over")

    async def test_the_next_models_answer_counts_and_nothing_of_the_first_stays(self) -> None:
        done = await self._ask(_reply(FIRST, TimeoutError()), _reply("The second model answers.", "stop"))
        self.assertEqual(len(set(self.asked)), 2)
        self.assertEqual((done["status"], done["response"], done["rest_missing"]),
                         ("completed", "The second model answers.", None))
        saved = self.saved_answer(self.chat)
        self.assertEqual((saved["text"], saved.get("rest_missing")), ("The second model answers.", None))

    async def test_the_next_models_own_broken_words_count(self) -> None:
        done = await self._ask(_reply(FIRST, TimeoutError()), _reply("Try the left door.", ConnectionResetError()))
        self.assertEqual((done["response"], done["rest_missing"]), ("Try the left door.", "lost"))
        screen = await self.plugin.get_input_transparency()
        self.assertEqual(screen["snapshot"]["ollama_model"], self.asked[1])

    async def test_when_the_next_model_gives_nothing_the_words_already_read_stay(self) -> None:
        done = await self._ask(_reply(FIRST, TimeoutError()), REFUSED)
        self.assertEqual(await self._assert_kept(done, "too_slow"), FIRST)
        self.assertEqual(len(set(self.asked)), 2, "the next model is still tried")

    async def test_the_kept_words_are_cleaned_like_a_stopped_answer(self) -> None:
        cover = f"{FIRST}\n\n{F}bonsai-spoiler\nThe boss is your father."
        done = await self._ask(_reply(cover, ConnectionResetError()))
        shown = await self._assert_kept(done, "lost")
        self.assertNotIn("father", strip_fenced_blocks(shown)[0])
        self.chat = self.new_chat()
        done = await self._ask(_reply(f"<bonsai-status>Thinking</bonsai-status>{FIRST} Then take the **bl", None))
        self.assertEqual(await self._assert_kept(done, "lost"), f"{FIRST} Then take the bl")
        self.chat = self.new_chat()
        done = await self._ask(_reply("To fix it, delete your compatdata folder for the game.", None))
        self.assertIn("back up", (await self._assert_kept(done, "lost")).lower())

    async def test_one_letter_is_kept_and_marks_alone_are_not(self) -> None:
        done = await self._ask(_reply("A", ConnectionResetError()))
        self.assertEqual(await self._assert_kept(done, "lost"), "A")
        for nothing in ("", "<", F):
            with self.subTest(nothing):
                self.chat = self.new_chat()
                done = await self._ask(_reply(nothing, ConnectionResetError()))
                self.assertEqual((done["status"], done["rest_missing"]), ("failed", None))
                began = "The answer broke off." if nothing else "No answer arrived."
                self.assertEqual(done["response"], f"{began} The connection to the AI was lost.\n\nConnectionResetError · {self.asked[-1]}")


if __name__ == "__main__":
    unittest.main()
