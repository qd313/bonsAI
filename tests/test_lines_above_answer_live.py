"""Title: What stands above an answer is known to the screen before its first word

Purpose: Ask a real question with a fake model, with the summary step answering "written", and read every
status poll the way the screen does: from the first poll that carries a word, the mark is there, and it is
the same after the end, after a Stop and in the chat file.
Used for: plan 117, the Deck evidence plan117-B3-FO-RETRY. backend/ask/live_lines_above.py.
Solves: The mark came with the finished answer only, so its line came in above words already on screen.
Does not: Draw the line (MainTabChatTranscript.linesAbove.test.tsx), or write a summary.
"""

from __future__ import annotations

from typing import Any
from unittest.mock import patch

import test_stopped_answer_guard as guard_test  # also installs the stubs
from test_auto_mode_join import MODEL, _RealAskHarness  # noqa: E402
from test_late_part_failure_keeps_the_answer import _reply  # noqa: E402

from backend.notes.user_notes_service import AskNotes  # noqa: E402

WORDS = "Close the game first. Then open the settings and lower the shadows."


class TheLinesAboveAreKnownFirst(_RealAskHarness):
    _run = guard_test.AStoppedAnswerIsChecked._run
    _stopped = guard_test.AStoppedAnswerIsChecked._stopped

    async def asyncSetUp(self) -> None:
        await super().asyncSetUp()
        self.chat = self.new_chat()
        self.mark = "written"

        async def summed_up(*_a: Any, **_k: Any):
            return [], None, self.mark, False

        for how in (
            patch("backend.chats.chat_memory_step.decide_and_write_chat_summary", summed_up),
            patch("backend.ask.ollama_ask_service.list_installed_ollama_tags", return_value=[MODEL]),
            patch("backend.ask.ollama_chat_stream.OLLAMA_DELTA_PARSE_INTERVAL_S", 0),
            patch.object(type(self.plugin), "PARTIAL_RESPONSE_FLUSH_INTERVAL_S", 0),
        ):
            how.start()
            self.addCleanup(how.stop)
        self.polls: list[dict[str, Any]] = []
        real = self.plugin._update_partial_response

        def poll_after_each(*args: Any, **kwargs: Any) -> Any:
            out = real(*args, **kwargs)
            self.polls.append(self.plugin._merge_partial_into_background_status(self.plugin._background_state))
            return out

        self.plugin._update_partial_response = poll_after_each

    def _marks_beside_words(self) -> set:
        return {p.get("chat_summary") for p in self.polls if p.get("partial_response")}

    async def test_the_mark_is_there_with_the_first_word_and_stays_to_the_saved_answer(self) -> None:
        done = await self._run(_reply(WORDS, "stop"))
        self.assertEqual(self._marks_beside_words(), {"written"})
        self.assertEqual((done["status"], done["chat_summary"]), ("completed", "written"))
        self.assertEqual(self.saved_answer(self.chat)["chat_summary"], "written")

    async def test_a_stop_keeps_the_mark_with_the_words_it_kept(self) -> None:
        done = await self._run(self._stopped(WORDS), press_after="shadows")
        self.assertEqual((done["status"], done["chat_summary"]), ("cancelled", "written"))
        saved = self.saved_answer(self.chat)
        self.assertEqual((saved["outcome"], saved["chat_summary"]), ("stopped", "written"))

    async def test_a_failed_summary_is_told_early_too(self) -> None:
        self.mark = "failed:timed_out"
        await self._run(_reply(WORDS, "stop"))
        self.assertEqual(self._marks_beside_words(), {"failed:timed_out"})

    async def test_the_persons_notes_are_told_with_the_first_word_and_to_the_end(self) -> None:
        note = {"id": "n1", "text": "I play on easy", "game_title": ""}

        async def one_note(*_a: Any, **_k: Any) -> AskNotes:
            return AskNotes(block="They play on easy.", attached=[note], off_count=1)

        with patch("backend.ask.game_ai_request.notes_for_ask", one_note):
            done = await self._run(_reply(WORDS, "stop"))
            stopped = await self._run(self._stopped(WORDS), press_after="shadows", chat=self.new_chat())
        beside_words = [p for p in self.polls if p.get("partial_response")]
        self.assertTrue(beside_words)
        for status in (*beside_words, done, stopped):
            self.assertEqual((status["user_notes_attached"], status["user_notes_off_count"]), ([note], 1))

    async def test_with_nothing_summed_up_there_is_no_mark_not_even_the_last_questions(self) -> None:
        await self._run(_reply(WORDS, "stop"))
        self.mark = ""
        self.polls.clear()
        done = await self._run(_reply(WORDS + " Now.", "stop"))
        self.assertEqual(self._marks_beside_words(), {None})
        self.assertIsNone(done["chat_summary"])
        self.assertNotIn("chat_summary", self.saved_answer(self.chat))
