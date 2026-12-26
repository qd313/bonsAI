"""Title: The list of steps is never on screen as code while the AI writes it

Purpose: Ask a real Strategy question of the stand-in AI, which answers with words and then the checklist block,
one letter at a time. Every text the screen is handed on the way holds the words and none of the block, and the
finished answer has the list to tick.
Used for: the steps in the first answer about a boss (and the follow-up after a choice button).
Solves: Only the choice buttons' block was hidden while it arrived. The checklist's braces and quotes stood on
screen in a code box until the answer was done.
Does not: Test which question gets a list (tests/test_first_answer_steps.py) or how the screen draws it.

How it works: see tests/stand_in_ask_harness.py.
"""

from __future__ import annotations

import re
import unittest

from stand_in_ask_harness import StandInAsk, reply

F = "`" * 3
FIRST = "Hit him from below while he makes orbs."
LIST = (
    F + "bonsai-strategy-checklist\n"
    '{"title":"Beat Soul Master","items":[{"id":"1","label":"Learn his moves"},'
    '{"id":"2","label":"Stand beside the orb"}]}\n' + F
)
AFTER = "**If you want to cheat…**\n- Use a save state."
# A last line that is only marks and a word still being typed: the screen itself leaves it undrawn.
OPENER_STILL_TYPED = re.compile(r"(?m)^`+[^\s`]*\Z")
SCRAPS = ("bonsai-strategy", '"title"', '"items"', '"label"', "Stand beside the orb", "{")


class ListWhileWritten(StandInAsk, unittest.IsolatedAsyncioTestCase):
    def _assert_no_frame_shows_the_list(self) -> None:
        self.assertTrue(any(FIRST in frame for frame in self.frames), "no live text held the words")
        for frame in self.frames:
            for scrap in SCRAPS:
                self.assertNotIn(scrap, OPENER_STILL_TYPED.sub("", frame))

    async def test_no_live_text_shows_the_list_and_the_finished_answer_has_it(self) -> None:
        state = await self.ask([reply(f"{FIRST}\n\n{LIST}")], every_letter=True)

        self.assertEqual(state.get("status"), "completed", state)
        self._assert_no_frame_shows_the_list()
        self.assertEqual(self.shown(state), FIRST)
        labels = [item["label"] for item in state["strategy_checklist"]["items"]]
        self.assertEqual(labels, ["Learn his moves", "Stand beside the orb"])

    async def test_words_after_the_list_still_arrive_and_the_list_still_does_not(self) -> None:
        state = await self.ask([reply(f"{FIRST}\n\n{LIST}\n\n{AFTER}")], every_letter=True)

        self.assertTrue(any("save state" in frame for frame in self.frames[:-1]), "the words after it never showed")
        self._assert_no_frame_shows_the_list()
        self.assertIn("save state", self.shown(state))

    async def test_a_stop_in_the_middle_of_the_list_leaves_the_words_alone(self) -> None:
        state = await self.ask([reply(f"{FIRST}\n\n{LIST[:90]}", then="stall")], stop=True, every_letter=True)

        self.assertEqual(state.get("status"), "cancelled", state)
        self._assert_no_frame_shows_the_list()
        self.assertEqual(self.shown(state), FIRST)


if __name__ == "__main__":
    unittest.main()
