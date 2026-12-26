"""Title: Words after a choice box the length limit cut are all on screen, covers included

Purpose: Ask a real Strategy question of the stand-in AI, which opens a choice box (or a checklist), hits the
length wall inside it, and then goes on with plain words, a cover or a code block. Read the answer a person is
left with, on screen and in the saved chat: every word of the next part is there, the covered words stay
covered, and the dead box is gone.
Used for: plan 116 lane CB.
Solves: The plugin took any three backticks in the next part as the rest of the box. A cover or a code block has
them, so the dead box stayed and swallowed "Then heal." and the whole cover from the finished answer.
Does not: Test the live view while the next part is being written (the words wait behind the box until then).

How it works: see tests/stand_in_ask_harness.py. The first reply ends with the reason "length", so the plugin
asks it to go on.
"""

from __future__ import annotations

import unittest

from stand_in_ask_harness import StandInAsk, reply

from backend.chats.chat_memory_service import strip_fenced_blocks

F = "`" * 3
FIRST = "Go left to the bridge, then cross it."
CUT_CHOICES = F + 'bonsai-strategy-branches\n{"question":"Where are you stuck?","opt'
CUT_CHECKLIST = F + 'bonsai-strategy-checklist\n{"title":"Reach the city","items":[{"id":"1","lab'
CUT_JSON_CHOICES = F + 'json\n{"question":"Where are you stuck?","options":[{"id":"a","label":"At the'
SECRET = "The boss is your father."
COVER = f"{F}bonsai-spoiler\n{SECRET}\n{F}"
CODE = f"{F}\nPROTON_LOG=1 %command%\n{F}"
WITH_COVER = f"Then heal.\n\n{COVER}\n\nThen rest at the bench."


class CutChoiceBox(StandInAsk, unittest.IsolatedAsyncioTestCase):
    async def _ask(self, cut_box: str, second: str, *, then: str = "done", stop: bool = False) -> dict:
        """The finished state of one Ask whose first part was cut inside ``cut_box``; ``stop`` presses Stop."""
        first = reply(f"{FIRST}\n\n{cut_box}", reason="length")
        return await self.ask([first, reply(second, then=then)], stop=stop)

    def _assert_every_word_and_the_cover(self, shown: str) -> None:
        for words in (FIRST, "Then heal.", F + "bonsai-spoiler", SECRET, "Then rest at the bench."):
            self.assertIn(words, shown)
        self.assertNotIn("father", strip_fenced_blocks(shown)[0], shown)
        for scrap in ("bonsai-strategy", '"question"', '"title"'):
            self.assertNotIn(scrap, shown)

    async def test_every_word_and_the_cover_after_a_cut_choice_box_are_on_screen(self) -> None:
        state = await self._ask(CUT_CHOICES, WITH_COVER)

        self.assertEqual(state.get("status"), "completed", state)
        self._assert_every_word_and_the_cover(self.shown(state))

    async def test_every_word_and_the_code_block_after_a_cut_choice_box_are_on_screen(self) -> None:
        state = await self._ask(CUT_CHOICES, f"Then heal.\n\n{CODE}\n\nThen rest at the bench.")

        shown = self.shown(state)
        for words in (FIRST, "Then heal.", CODE, "Then rest at the bench."):
            self.assertIn(words, shown)
        self.assertNotIn("bonsai-strategy", shown)

    async def test_a_cut_checklist_does_not_open_the_cover_that_follows_it(self) -> None:
        state = await self._ask(CUT_CHECKLIST, WITH_COVER)

        self._assert_every_word_and_the_cover(self.shown(state))

    async def test_a_cut_json_choice_box_does_not_swallow_the_words_after_it(self) -> None:
        state = await self._ask(CUT_JSON_CHOICES, WITH_COVER)

        self._assert_every_word_and_the_cover(self.shown(state))

    async def test_a_stop_after_a_cover_keeps_every_word_and_the_cover(self) -> None:
        state = await self._ask(CUT_CHOICES, WITH_COVER, then="stall", stop=True)

        self.assertEqual(state.get("status"), "cancelled", state)
        self._assert_every_word_and_the_cover(self.shown(state))

    async def test_a_dropped_connection_after_a_cover_keeps_every_word_and_the_cover(self) -> None:
        state = await self._ask(CUT_CHOICES, WITH_COVER, then="drop")

        self.assertTrue(state.get("rest_missing"), state)
        self._assert_every_word_and_the_cover(self.shown(state))

    async def test_a_box_the_next_part_really_finishes_still_gives_its_buttons(self) -> None:
        rest = f'ions":[{{"id":"a","label":"At the lift"}},{{"id":"b","label":"At the gate"}}]}}\n{F}\n'
        state = await self._ask(CUT_CHOICES, rest)

        self.assertEqual(self.shown(state), FIRST)
        labels = [o["label"] for o in state["strategy_guide_branches"]["options"]]
        self.assertEqual(labels, ["At the lift", "At the gate"])

    async def test_a_whole_box_with_only_its_closing_mark_missing_still_gives_its_buttons(self) -> None:
        whole = (CUT_CHOICES + 'ions":[{"id":"a","label":"At the lift"},{"id":"b","label":"At the gate"}]}')
        state = await self._ask(whole, f"\n{F}\n")

        self.assertEqual(self.shown(state), FIRST)
        self.assertEqual(len(state["strategy_guide_branches"]["options"]), 2)

    async def test_a_box_closed_without_being_finished_does_not_open_the_cover_that_follows(self) -> None:
        state = await self._ask(CUT_CHOICES, f"{F}\n\n{WITH_COVER}")

        self._assert_every_word_and_the_cover(self.shown(state))

    def _assert_no_cover_inside_a_code_block(self, shown: str) -> None:
        inside = False
        for line in shown.split("\n"):
            if inside and line.startswith(F) and line != F:
                self.fail(f"a cover sits inside a code block, so its words can be read: {shown!r}")
            if line.startswith(F):
                inside = not inside

    async def test_a_stray_closing_mark_after_words_does_not_box_the_cover_in_as_code(self) -> None:
        state = await self._ask(CUT_CHOICES, f"Then heal.\n{F}\n\n{COVER}\n\nThen rest at the bench.")

        shown = self.shown(state)
        self._assert_every_word_and_the_cover(shown)
        self._assert_no_cover_inside_a_code_block(shown)

    async def test_a_stray_closing_mark_before_a_code_block_does_not_box_the_cover_in(self) -> None:
        state = await self._ask(CUT_CHOICES, f"{F}\n\nThen heal.\n{CODE}\n\n{COVER}\n\nThen rest at the bench.")

        shown = self.shown(state)
        self._assert_every_word_and_the_cover(shown)
        self._assert_no_cover_inside_a_code_block(shown)
        self.assertIn(CODE, shown)


if __name__ == "__main__":
    unittest.main()
