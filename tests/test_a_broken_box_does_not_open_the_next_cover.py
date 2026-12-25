"""Title: A broken box in an answer does not open the cover that follows it

Purpose: Ask a real Strategy question of the stand-in AI, which writes a checklist or a choice box with no
closing mark and then a cover. The covered words are never readable, not in any text the screen is handed while the answer
arrives and not in the finished or stopped answer, and every other word is there.
Used for: plan 116 lane CB.
Solves: The plugin took the three backticks that opened the cover for the ones that closed the broken box, so
the cover lost its opening mark and its words stood there as plain text, or, after a choice box, were dropped
from the answer altogether.
Does not: Test a box cut by the length limit and finished in a second reply
(tests/test_words_after_a_cut_choice_box.py does).

How it works: see tests/stand_in_ask_harness.py. One reply, no length limit.
"""

from __future__ import annotations

import unittest

from stand_in_ask_harness import StandInAsk, readable_outside_a_cover, reply

F = "`" * 3
FIRST = "Go left to the bridge, then cross it."
CHECKLIST_CUT = F + 'bonsai-strategy-checklist\n{"title":"Reach'
CHECKLIST_OPEN = (F + 'bonsai-strategy-checklist\n{"title":"Reach the city","items":'
                  '[{"id":"1","label":"Take the lift"},{"id":"2","label":"Cross the bridge"}]')
CHOICES_CUT = F + 'bonsai-strategy-branches\n{"question":"Where are you stuck?","opt'
TWO = '{"question":"Where are you stuck?","options":[{"id":"a","label":"At the lift"},{"id":"b","label":"At the gate"}]}'
CHOICES_OPEN = F + "bonsai-strategy-branches\n" + TWO
JSON_OPEN = F + "json\n" + TWO
JSON_CUT = F + 'json\n{"question":"Where are you stuck?","options":[{"id":"a","label":"At the'
SECRET = "The boss is your father."
COVER = f"{F}bonsai-spoiler\n{SECRET}\n{F}"
CODE = f"{F}\nPROTON_LOG=1 %command%\n{F}"
AFTER = "Then rest at the bench."


def answer(box: str, rest: str = f"{COVER}\n\n{AFTER}") -> str:
    return f"{FIRST}\n\n{box}\n\n{rest}"


class _Checks(StandInAsk):
    def assert_cover_shut_and_every_word_there(self, shown: str) -> None:
        for words in (FIRST, F + "bonsai-spoiler", SECRET, AFTER):
            self.assertIn(words, shown)
        self.assertFalse(readable_outside_a_cover(shown, "The boss"), shown)
        for scrap in ("bonsai-strategy", '"question"'):
            self.assertNotIn(scrap, shown)


class BrokenChecklist(_Checks, unittest.IsolatedAsyncioTestCase):
    async def test_a_broken_checklist_leaves_the_next_cover_shut(self) -> None:
        state = await self.ask([reply(answer(CHECKLIST_CUT))])

        self.assert_cover_shut_and_every_word_there(self.shown(state))

    async def test_no_covered_word_is_readable_while_the_answer_arrives(self) -> None:
        state = await self.ask([reply(answer(CHECKLIST_CUT))], every_letter=True)

        self.assert_cover_shut_and_every_word_there(self.shown(state))
        seen = [frame for frame in self.frames if "The boss" in frame]
        self.assertGreater(len(seen), 20, "the screen was not handed the answer letter by letter")
        for frame in seen:
            self.assertFalse(readable_outside_a_cover(frame, "The boss"), repr(frame))

    async def test_a_stop_after_the_cover_leaves_it_shut(self) -> None:
        state = await self.ask([reply(answer(CHECKLIST_CUT), then="stall")], stop=True)

        self.assertEqual(state.get("status"), "cancelled", state)
        shown = self.shown(state)
        self.assertIn(AFTER, shown)
        self.assertFalse(readable_outside_a_cover(shown, "The boss"), shown)

    async def test_a_checklist_that_can_still_be_read_keeps_the_next_cover_shut(self) -> None:
        state = await self.ask([reply(answer(CHECKLIST_OPEN))])

        self.assert_cover_shut_and_every_word_there(self.shown(state))
        self.assertEqual(len(state["strategy_checklist"]["items"]), 2)

    async def test_a_code_block_between_the_broken_box_and_the_cover_leaves_it_shut(self) -> None:
        state = await self.ask([reply(answer(CHECKLIST_CUT, f"{CODE}\n\n{COVER}\n\n{AFTER}"))])

        shown = self.shown(state)
        self.assert_cover_shut_and_every_word_there(shown)
        self.assertIn(CODE, shown)


class BrokenChoiceBox(_Checks, unittest.IsolatedAsyncioTestCase):
    async def test_every_word_and_the_cover_after_a_broken_choice_box_are_there(self) -> None:
        state = await self.ask([reply(answer(CHOICES_CUT))])

        self.assert_cover_shut_and_every_word_there(self.shown(state))

    async def test_no_covered_word_is_readable_while_the_answer_arrives(self) -> None:
        state = await self.ask([reply(answer(CHOICES_CUT))], every_letter=True)

        self.assert_cover_shut_and_every_word_there(self.shown(state))
        self.assertGreater(len(self.frames), 20, "the screen was not handed the answer letter by letter")
        for frame in self.frames:
            self.assertFalse(readable_outside_a_cover(frame, "The boss"), repr(frame))

    async def test_a_stop_after_the_cover_never_shows_the_covered_words(self) -> None:
        # Nothing after a choice box is drawn until the answer ends, so a Stop keeps what was on screen.
        state = await self.ask([reply(answer(CHOICES_CUT), then="stall")], stop=True)

        self.assertEqual(state.get("status"), "cancelled", state)
        shown = self.shown(state)
        self.assertIn(FIRST, shown)
        self.assertFalse(readable_outside_a_cover(shown, "The boss"), shown)

    async def test_a_box_that_can_still_be_read_gives_buttons_and_keeps_the_next_cover_shut(self) -> None:
        state = await self.ask([reply(answer(CHOICES_OPEN))])

        self.assert_cover_shut_and_every_word_there(self.shown(state))
        self.assertEqual(len(state["strategy_guide_branches"]["options"]), 2)

    async def test_a_box_written_as_json_keeps_the_next_cover_shut(self) -> None:
        state = await self.ask([reply(answer(JSON_OPEN))])

        self.assert_cover_shut_and_every_word_there(self.shown(state))
        self.assertEqual(len(state["strategy_guide_branches"]["options"]), 2)

    async def test_every_word_and_the_cover_after_a_broken_json_box_are_there(self) -> None:
        state = await self.ask([reply(answer(JSON_CUT))])

        shown = self.shown(state)  # a half menu written as a code block still shows as one, cover or no cover
        for words in (FIRST, F + "bonsai-spoiler", SECRET, AFTER):
            self.assertIn(words, shown)
        self.assertFalse(readable_outside_a_cover(shown, "The boss"), shown)

    async def test_a_menu_wrapped_in_a_second_code_block_keeps_the_next_cover_shut(self) -> None:
        state = await self.ask([reply(answer(f"{F}bonsai-strategy-branches\n{F}json\n{TWO}\n{F}\n{F}"))])

        shown = self.shown(state)
        for words in (FIRST, F + "bonsai-spoiler", SECRET, AFTER):
            self.assertIn(words, shown)
        self.assertFalse(readable_outside_a_cover(shown, "The boss"), shown)

    async def test_a_code_block_after_a_broken_choice_box_is_kept(self) -> None:
        state = await self.ask([reply(answer(CHOICES_CUT, f"{F}text\nPROTON_LOG=1\n{F}\n\n{AFTER}"))])

        shown = self.shown(state)
        for words in (FIRST, f"{F}text\nPROTON_LOG=1\n{F}", AFTER):
            self.assertIn(words, shown)
        self.assertNotIn("bonsai-strategy", shown)


if __name__ == "__main__":
    unittest.main()
