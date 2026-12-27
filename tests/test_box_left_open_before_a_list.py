"""Title: A boss name keeps its cover when a list stands behind a code box the AI never closed

Purpose: The AI opens a code box, forgets to close it, then writes a choice list or a checklist. The list's closing
mark closes the code box. Taking the list out took that mark with it, so the words after the list stood in the code
box on screen, where no boss name gets a cover.
Used for: plan 118, package 48. Each test sends one made-up answer of the stand-in AI through the whole Ask and reads
every text the screen was handed.
Solves: A protected boss name readable in a code box.
Does not: Test how a box that does not read is taken out (test_answer_keeps_prose_around_menu_block.py).

How it works: the game's notes are stood in for by one protected name. The words are read as the screen's markdown
reader reads them: anything outside a bonsai-spoiler block can be read.
"""

import unittest
from unittest.mock import patch

from stand_in_ask_harness import StandInAsk, readable_outside_a_cover, reply
from backend.ask import game_ai_request  # after the harness, which stands in for decky
from backend.chats import chat_slot_service
from backend.strategy.box_left_open import join_after_block

F = "```"
NAME = "False Knight"
INTRO = "Hit it twice.\n\n"
AFTER = "Next the False Knight falls."
BAD = '{"question":"Where are you stuck?","options":[{"id":"a","label":"Lift"}]}'
GOOD = '{"question":"Where are you stuck?","options":[{"id":"a","label":"Lift"},{"id":"b","label":"Cave"}]}'
TICKS = '{"title":"Steps","items":[{"id":"1","label":"Rest"},{"id":"2","label":"Heal"}]}'


def block(name: str, body: str) -> str:
    return f"{F}{name}\n{body}\n{F}"


# Every kind of block the plugin takes out of an answer, readable or not.
BLOCKS = {
    "a choice list that does not read": block("bonsai-strategy-branches", BAD),
    "a choice list that reads": block("bonsai-strategy-branches", GOOD),
    "a choice list written as code": block("json", GOOD),
    "a checklist that reads": block("bonsai-strategy-checklist", TICKS),
    "a checklist that does not read": block("bonsai-strategy-checklist", "{oops"),
}


class ABoxLeftOpenBeforeAList(StandInAsk, unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self) -> None:
        await super().asyncSetUp()
        real = game_ai_request.spoiler_rules_for_turn
        how = patch.object(game_ai_request, "spoiler_rules_for_turn", lambda *a: (real(*a)[0], [NAME]))
        how.start()
        self.addCleanup(how.stop)

    async def test_the_name_behind_the_list_keeps_its_cover(self) -> None:
        for opening in (F, F + "bash"):
            for kind, list_block in BLOCKS.items():
                with self.subTest(box=opening, block=kind):
                    self.frames.clear()
                    said = f"{INTRO}{opening}\nsteam -novid\n\n{list_block}\n\n{AFTER}"
                    state = await self.ask([reply(said, size=9)])
                    shown = str(state.get("response"))
                    saved = chat_slot_service.load_slot(self.settings_dir, self.chat)["turns"][-1]["text"]
                    for text in (shown, saved):
                        self.assertFalse(readable_outside_a_cover(text, NAME), text)
                    for live in self.frames:
                        self.assertFalse(readable_outside_a_cover(live, NAME), live)
                    self.assertIn("steam -novid", shown)
                    self.assertIn("```bonsai-spoiler\nNext the False Knight", shown)  # there, under its cover


class WordsAreOnlyEverTakenOutOfACodeBox(unittest.TestCase):
    def test_the_box_is_closed_when_that_frees_the_words_after(self) -> None:
        for head in (f"{F}bash\ncode", f"{F}\ncode\n> {F}", f"Try it: {F}\ncode", f"~~~\ncode"):
            with self.subTest(head=head):
                mark = "~~~" if "~~~" in head else F
                self.assertEqual(join_after_block(head, AFTER), f"{head}\n{mark}\n\n{AFTER}")

    def test_nothing_is_written_when_no_box_is_open_or_it_would_take_words_into_one(self) -> None:
        for head, after in (
            (f"{F}\ncode\n{F}", AFTER),  # already closed
            (f"Run {F}ls{F} now.", AFTER),  # code inside a sentence
            (f"{F}bonsai-spoiler\nhidden", AFTER),  # an open cover keeps the words under it
            (f"{F}json", f"{F}\n{AFTER}"),  # the next mark closes it already
            (f"{F}bash\ncode", f"{F}bonsai-spoiler\nhidden\n{F}"),  # the cover ends the box by itself
        ):
            with self.subTest(head=head, after=after):
                self.assertEqual(join_after_block(head, after), f"{head}\n\n{after}")


class ABoxBehindABullet(unittest.TestCase):
    def test_the_added_mark_closes_the_box_where_it_stands(self) -> None:
        """At the line's start it would close nothing: the bullet has ended there, and it opens a new box."""
        for head, closed in (("- ```bash\n  run it", "  ```"), ("1. ```\n   run it", "   ```"), ("```bash\nrun it", "```")):
            with self.subTest(head=head):
                self.assertEqual(join_after_block(head, "Then go left."), f"{head}\n{closed}\n\nThen go left.")


if __name__ == "__main__":
    unittest.main()
