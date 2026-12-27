"""A Quick answer about a named thing no found note names ends with the "No close match" line.

Quick searches by words alone and keeps one note, so there is no closeness score to judge by: the line
shows only for the named thing. What is sent to the AI is the same as before, its note included.
Each test runs the whole Ask.
"""

from __future__ import annotations

import unittest
from typing import Any

from test_achievement_notes_that_count import _search_finding  # noqa: E402
from test_asking_about_an_achievement import HOLLOW_KNIGHT, note  # noqa: E402
from whole_ask_support import WholeAskHarness

SOUL_MASTER = note("Soul Master", "He dives at you. Jump, then strike while he rests.")
LINE = "No close match in my notes, this answer leans on the model's own knowledge."


class QuickAnswers(WholeAskHarness):
    async def quick(self, question: str, *cards: Any) -> dict[str, Any]:
        self.settings["use_local_knowledge_base"] = True
        _search_finding(self, *cards)
        return await self.ask(question, game=HOLLOW_KNIGHT, ask_mode="speed")

    async def test_a_named_thing_no_note_names_gets_the_line_and_the_ai_is_told_what_it_was(self) -> None:
        got = await self.quick("How do I beat the boss called Zorblax", SOUL_MASTER)
        self.assertEqual(got["done"]["response"], f"Hit the weak spot.\n\n—\n*{LINE}*")
        system = got["request"]["messages"][0]["content"]
        self.assertIn("He dives at you.", system)
        self.assertNotIn("NOTES GAP", system)

    async def test_a_thing_the_note_names_gets_no_line(self) -> None:
        got = await self.quick("How do I beat the Soul Master", SOUL_MASTER)
        self.assertEqual(got["done"]["response"], "Hit the weak spot.")

    async def test_a_question_that_names_nothing_gets_no_line(self) -> None:
        got = await self.quick("Any tips for getting better at this game", SOUL_MASTER)
        self.assertEqual(got["done"]["response"], "Hit the weak spot.")

    async def test_nothing_found_still_adds_no_line(self) -> None:
        got = await self.quick("How do I beat the boss called Zorblax")
        self.assertEqual(got["done"]["response"], "Hit the weak spot.")


if __name__ == "__main__":
    unittest.main()
