"""Title: A code box's closing mark does not start a choice list

Purpose: After a code box the AI writes on, and the next sentence names a button or menu called "Options". The bare
closing mark of the box was taken for the opening of a choice list written as code, and everything from it on was
thrown away: while the answer was written, after Stop, and for good in a plain question.
Used for: plan 118, package 48. The whole Ask is run with the stand-in AI, and the live, stopped and finished texts
are read.
Solves: The rest of an answer lost behind a code box.
Does not: Test how a real list is hidden or read (test_list_hidden_while_written.py, test_strategy_guide_parse.py).

How it works: each answer is a code box, then a sentence with "Options" or "question" in quotes.
"""

import unittest

from stand_in_ask_harness import StandInAsk, reply
from fake_ollama_stream import ask_with_fake_pieces
from backend.strategy.strategy_guide_parse import hide_incomplete_strategy_branch_fence

F = "```"
LIST = '{"question":"Where are you stuck?","options":[{"id":"a","label":"Lift"},{"id":"b","label":"Cave"}]}'
BOX = f"Set it like this:\n\n{F}\n-novid\n{F}"
REST = 'Then open the "Options" menu and turn the intro off.'
ANSWERS = {
    "a button name": f"{BOX}\n\n{REST}",
    "the word question": f'{BOX}\n\nPick the "question" mark icon to read more.',
    "a box with a language": f"Set it like this:\n\n{F}bash\n-novid\n{F}\n\n{REST}",
    "a box of backticks around a box": f"Type it as:\n\n{F}`\n{F}\n-novid\n{F}\n{F}`\n\n{REST}",
}


class TheRestStays(StandInAsk, unittest.IsolatedAsyncioTestCase):
    async def test_the_whole_answer_after_it_finished_and_while_written(self) -> None:
        for how, answer in ANSWERS.items():
            with self.subTest(how=how):
                self.frames.clear()
                state = await self.ask([reply(answer)], every_letter=True)
                self.assertEqual(str(state.get("response")), answer)
                last = answer.rsplit("\n\n", 1)[1]
                self.assertTrue(any(last[:30] in frame for frame in self.frames), self.frames[-1])

    async def test_the_whole_answer_after_stop(self) -> None:
        state = await self.ask([reply(ANSWERS["a button name"], then="stall")], stop=True)
        self.assertIn(REST, str(state.get("response")))


class OtherWaysIn(unittest.TestCase):
    def test_a_plain_answer_keeps_it(self) -> None:
        for mode in ("speed", "strategy"):
            with self.subTest(mode=mode):
                out = ask_with_fake_pieces(ANSWERS["a button name"], mode=mode)
                self.assertEqual(out["response"], ANSWERS["a button name"])

    def test_an_answer_cut_at_the_length_limit_keeps_it(self) -> None:
        out = ask_with_fake_pieces(ANSWERS["a button name"], " Then save.", mode="speed")
        self.assertIn(REST, out["response"])
        self.assertIn("Then save.", out["response"])

    def test_a_list_after_a_closed_box_is_still_hidden(self) -> None:
        for listed in (f"{F}\n{LIST}\n{F}", f"{F}json\n{LIST}", f"{F}\n{LIST}"):
            with self.subTest(listed=listed[:8]):
                self.assertEqual(hide_incomplete_strategy_branch_fence(f"{BOX}\n\n{listed}"), BOX)

    def test_a_list_that_a_closing_mark_leaves_bare_is_still_hidden(self) -> None:
        # The AI left the box open, so its own mark for the list closes the box: the list's words stay hidden.
        for body in (LIST, 'json\n' + LIST, '"question":"Where?","options":["Lift","Cave"]'):
            with self.subTest(body=body[:12]):
                shown = hide_incomplete_strategy_branch_fence(f"{F}bash\n-novid\n\n{F}\n{body}")
                self.assertEqual(shown, f"{F}bash\n-novid")


if __name__ == "__main__":
    unittest.main()
