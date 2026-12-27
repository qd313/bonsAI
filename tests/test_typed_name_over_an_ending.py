"""Title: What the screen is told when a question names somebody and asks for the ending

Purpose: Drives whole questions through the real Ask with a stand-in AI and reads the name the screen gets, while the
answer is written, finished, stopped by a press on Stop, and in the saved chat.
Used for: ASKED_FOR_THE_ENDING in backend/spoilers/ending_question_cover.py and the places that send it.
Solves: "What happens to Hornet at the end?" sent the screen "Hornet", which opened the cover over the whole ending.
Does not: Draw anything (MainTabChatTranscript.typedNameOverEnding.test.tsx does).
"""

from __future__ import annotations

import asyncio
import threading
import time
import unittest
from pathlib import Path
from typing import Any
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from plugin_settings_file_harness import PluginSettingsFileMixin  # noqa: E402
from whole_ask_support import MODEL, WholeAskHarness  # noqa: E402

from backend.ask import ollama_ask_service  # noqa: E402
from backend.spoilers.ending_question_cover import ASKED_FOR_THE_ENDING  # noqa: E402
from no_ai_here import stand_in_for_side_questions  # noqa: E402

STORY = {"appId": "367520", "appName": "Hollow Knight"}
QUESTION = "What happens to Hornet at the end?"
PIECES = ["Hornet stays behind alone.", " Then she walks home."]


def _covered(text: str) -> bool:
    return text.startswith("```bonsai-spoiler\n") and text.count("```") <= 2


class TheFinishedAndTheSavedAnswer(WholeAskHarness):
    async def test_the_screen_gets_no_name_to_open_the_cover_with(self) -> None:
        chat, self.answer = self.new_chat(), PIECES[0]
        done = (await self.ask(QUESTION, chat=chat, game=STORY))["done"]
        self.assertTrue(_covered(done["response"]), done["response"])
        self.assertEqual(done["strategy_spoiler_asked_entity"], ASKED_FOR_THE_ENDING)
        self.assertEqual(self.saved_answers(chat)[-1]["asked_entity"], ASKED_FOR_THE_ENDING)

    async def test_any_other_question_still_sends_the_name(self) -> None:
        chat = self.new_chat()
        done = (await self.ask("How do I beat Hornet?", chat=chat, game=STORY))["done"]
        self.assertEqual(done["strategy_spoiler_asked_entity"], "Hornet")
        self.assertEqual(self.saved_answers(chat)[-1]["asked_entity"], "Hornet")

    def test_the_screen_knows_the_same_mark(self) -> None:
        reader = Path(__file__).parents[1] / "src/features/spoilers/unwrapAskedEntitySpoilerFences.ts"
        self.assertIn(f'ASKED_FOR_THE_ENDING = "{ASKED_FOR_THE_ENDING}"', reader.read_text(encoding="utf-8"))


class WhileItIsWritten(PluginSettingsFileMixin, unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self) -> None:
        stand_in_for_side_questions(self)
        self.start_plugin_with_settings_file()
        self._write_settings({})
        self.plugin._background_state = {"status": "pending", "request_id": 1, "started_at": time.time()}
        self.plugin._reset_partial_stream_snapshot(1)
        self.plugin._publish_asked_entity(1, "Hornet")  # what the question named, sent before the AI is asked
        for target in (
            patch.object(self.plugin, "_active_request_id", return_value=1),
            patch("backend.ask.ollama_ask_service.list_installed_ollama_tags", return_value=[MODEL]),
            patch("backend.ask.ollama_ask_service.probe_ollama_http_ok", return_value=True),
            patch("backend.ask.ollama_service.choose_window_tokens", return_value=32768),
            patch("backend.ask.ollama_service._stream_ollama_chat_once", side_effect=self.one_piece),
        ):
            target.start()
            self.addCleanup(target.stop)
        self.pieces_sent, self.seen, self.hold, self.first = 0, [], threading.Event(), threading.Event()

    def polled(self) -> dict:
        return self.plugin._merge_partial_into_background_status(self.plugin._background_state)

    def one_piece(self, *args: Any, **kwargs: Any) -> dict:
        text, on_delta, before = PIECES[self.pieces_sent], args[11], kwargs["raw_prefix"]
        self.pieces_sent += 1
        for end in range(8, len(text) + 8, 8):
            on_delta.store_at_once()  # else the store takes a new text only now and then
            on_delta(before + text[:end], False, raw_text=before + text[:end])
            self.seen.append(self.polled())
        self.first.set()
        self.hold.wait(10)
        return {"success": True, "status": 200, "model": MODEL, "assistant_raw": text,
                "done_reason": "length" if self.pieces_sent < len(PIECES) else "stop"}

    def ask(self) -> "asyncio.Task[dict]":
        return asyncio.ensure_future(ollama_ask_service.run_ask_ollama(
            self.plugin, QUESTION, "127.0.0.1:11434", STORY["appId"], STORY["appName"], request_timeout_seconds=30,
            token_stream_request_id=1, strategy_title_profile="protect_progression"))

    async def test_from_the_first_word_and_over_the_seam_of_a_long_answer(self) -> None:
        self.hold.set()
        result = await self.ask()
        self.assertEqual(self.pieces_sent, 2)
        self.seen.append(self.polled())
        self.assertIn("home", self.seen[-1]["partial_response"])
        self.assertGreater(len({status["partial_response"] for status in self.seen}), 5)
        for status in self.seen:
            self.assertTrue(_covered(status["partial_response"]), status["partial_response"])
            self.assertEqual(status["strategy_spoiler_asked_entity"], ASKED_FOR_THE_ENDING)
        self.assertTrue(result["whole_answer_covered"])

    async def test_a_stop_keeps_the_words_covered_and_the_name_out(self) -> None:
        asked = self.plugin._background_task = self.ask()
        self.addCleanup(self.hold.set)
        await asyncio.to_thread(self.first.wait, 5)
        with patch("main.spawn_ollama_stop_thread"):
            await self.plugin.abort_background_game_ai()
        self.hold.set()
        await asyncio.wait({asked}, timeout=3)
        state = await self.plugin.get_background_game_ai_status()
        self.assertEqual(state["status"], "cancelled")
        self.assertTrue(_covered(state["response"]), state["response"])
        self.assertEqual(state["strategy_spoiler_asked_entity"], ASKED_FOR_THE_ENDING)


if __name__ == "__main__":
    unittest.main()
