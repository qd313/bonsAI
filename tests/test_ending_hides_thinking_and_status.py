"""Title: Asked for a story's ending, the thinking and the status line tell it no more than the answer does

Purpose: "How does the story end?" puts the whole answer under one cover. The line that says what the AI is doing and
its thinking stood beside it in plain words, and only boss names were hidden in them.
Used for: ollama_ask_service.py (live) and game_ai_request.py (the finished thinking).
Solves: "Recalling how the queen dies" readable over a shut cover.
Does not: Say which question is about an ending (test_ending_question_wording.py).
"""

import unittest
from unittest.mock import patch

from stand_in_ask_harness import StandInAsk, reply
from backend.answer.response_verify import HIDDEN_WORDS
from backend.chats import chat_slot_service

ENDING = "How does the story end?"
ANSWER = "<bonsai-status>Recalling how the queen dies</bonsai-status>\nShe dies in the last hour."
THOUGHT = "The queen dies in the last hour."


class NothingBesideTheCoverTellsTheEnding(StandInAsk, unittest.IsolatedAsyncioTestCase):
    async def _ask(self, question: str) -> tuple[list[str], str]:
        """Every status line shown live, and the thinking kept with the saved answer."""
        lines: list[str] = []
        kind = type(self.plugin)
        real_update, real_ask = kind._update_partial_response, kind.ask_ollama

        def update(plugin, request_id, text, done, status=None, *args, **kwargs):
            lines.append(str(status or ""))
            return real_update(plugin, request_id, text, done, status, *args, **kwargs)

        async def ask(plugin, *args, **kwargs):
            return {**await real_ask(plugin, *args, **kwargs), "reasoning_text": THOUGHT, "reasoning_seconds": 3}

        for name, stand_in in (("_update_partial_response", update), ("ask_ollama", ask)):
            how = patch.object(kind, name, stand_in)
            how.start()
            self.addCleanup(how.stop)
        await self.ask([reply(ANSWER)], question=question)
        saved = chat_slot_service.load_slot(self.settings_dir, self.chat)["turns"][-1]
        return [line for line in lines if line], str((saved.get("reasoning") or {}).get("text"))

    async def test_neither_says_what_the_cover_hides(self) -> None:
        lines, thinking = await self._ask(ENDING)

        self.assertEqual(set(lines), {HIDDEN_WORDS})
        self.assertEqual(thinking, HIDDEN_WORDS)

    async def test_another_question_keeps_both(self) -> None:
        lines, thinking = await self._ask("how do i reach the city")

        self.assertIn("Recalling how the queen dies", lines)
        self.assertEqual(thinking, THOUGHT)


if __name__ == "__main__":
    unittest.main()
