"""Title: An answer keeps the AI's own words when a menu block next to them does not read

Purpose: Feed the real answer path (post_ollama_chat, with a fake stream) text in which the AI
wrote real sentences before or after a menu block that does not read, and check the person is shown
the sentences and never the block (its words can hold spoiler hints).
Used for: plan 111 (the empty "No response text." bubble after a Strategy question).
Solves: Before this, a menu block that did not read threw away every word after it.
Does not: Test the sentence shown when nothing but a broken block was written
(tests/test_no_words_answers.py).

How it works: each test streams one made-up AI reply through the fake stream and reads the
"response" the person is shown; the spoiler test then runs that text through the named-spoiler cover.
"""

import unittest
from unittest.mock import MagicMock

from backend.answer.no_words_answers import UNREAD_CHOICES_TEXT
from backend.answer.response_verify import cover_named_spoilers
from fake_ollama_stream import ask_with_fake_pieces as _ask

PROSE = "Hit the weak point on the head twice, then back off and heal."
AFTER = "Afterwards rest at the bench and try the Vasha strike again."
BAD_MENU = '{"question":"Where are you stuck?","options":[{"id":"a","label":"The Vasha ending hint"}]}'
GOOD_MENU = (
    '{"question":"Where are you stuck?","options":[{"id":"a","label":"The first boss"},'
    '{"id":"b","label":"The cave"}]}'
)


def _fence(name: str, body: str, close: bool = True) -> str:
    return f"```{name}\n{body}\n" + ("```" if close else "")


class UnreadMenuBlockKeepsTheProse(unittest.TestCase):
    def _assert_no_block(self, response: str) -> None:
        for leaked in ("bonsai-strategy-branches", "The Vasha ending hint", "Where are you stuck", "```"):
            self.assertNotIn(leaked, response)

    def test_prose_before_the_unread_block_is_kept(self) -> None:
        response = _ask(PROSE + "\n" + _fence("bonsai-strategy-branches", BAD_MENU))["response"]
        self.assertEqual(response, PROSE)

    def test_prose_after_the_unread_block_is_kept(self) -> None:
        response = _ask(_fence("bonsai-strategy-branches", BAD_MENU) + "\n\n" + AFTER)["response"]
        self.assertEqual(response, AFTER)
        self._assert_no_block(response)

    def test_prose_before_and_after_the_unread_block_are_both_kept(self) -> None:
        response = _ask(PROSE + "\n" + _fence("bonsai-strategy-branches", BAD_MENU) + "\n" + AFTER)["response"]
        self.assertEqual(response, PROSE + "\n\n" + AFTER)
        self._assert_no_block(response)

    def test_an_unclosed_unread_block_still_takes_everything_after_it(self) -> None:
        response = _ask(PROSE + "\n" + _fence("bonsai-strategy-branches", BAD_MENU, close=False))["response"]
        self.assertEqual(response, PROSE)

    def test_prose_after_goes_through_the_same_spoiler_cover_as_any_other_prose(self) -> None:
        response = _ask(_fence("bonsai-strategy-branches", BAD_MENU) + "\n\n" + AFTER)["response"]
        covered = cover_named_spoilers(response, ["Vasha"])
        self.assertIn("```bonsai-spoiler", covered)
        self.assertNotIn("The Vasha ending hint", covered)

    def test_the_log_names_the_case(self) -> None:
        logger = MagicMock()
        _ask(PROSE + "\n" + _fence("bonsai-strategy-branches", BAD_MENU) + "\n" + AFTER, logger=logger)
        lines = " ".join(str(c.args[0]) % c.args[1:] for c in logger.info.call_args_list)
        self.assertIn("unread menu block removed", lines)
        self.assertIn("prose before=True after=True", lines)
        self.assertNotIn(PROSE, lines)

    def test_a_block_named_bonsai_branches_is_read_like_the_right_name(self) -> None:
        out = _ask(PROSE + "\n" + _fence("bonsai-branches", GOOD_MENU))
        self.assertEqual(out["response"], PROSE)
        self.assertEqual(len(out["strategy_guide_branches"]["options"]), 2)


# A cover as the AI writes it.
COVER = "```bonsai-spoiler\nThe boss is your father.\n```"


class AnAwkwardBlockUncoversNothing(unittest.TestCase):
    """Shapes where taking the block out used to leave a loose mark or the block's own words behind."""

    def _shown(self, block: str) -> str:
        return _ask(PROSE + "\n\n" + block + "\n\n" + COVER + "\n\n" + AFTER)["response"]

    def test_a_list_written_as_a_block_inside_a_block_leaves_the_cover_shut(self) -> None:
        inner = _fence("json", BAD_MENU)
        for name, block in (("outer closed", _fence("bonsai-strategy-branches", inner)),
                            ("outer closed after a blank line", _fence("bonsai-strategy-branches", inner + "\n")),
                            ("outer never closed", _fence("bonsai-strategy-branches", inner, close=False)),
                            ("inner cut off", "```bonsai-strategy-branches\n```json\n{\"question\":\"Wh")):
            with self.subTest(name):
                self.assertEqual(self._shown(block), PROSE + "\n\n" + COVER + "\n\n" + AFTER)

    def test_a_list_closed_too_early_never_shows_its_choices(self) -> None:
        for name, rest in (("keys left over", '"options":[{"id":"a","label":"The Vasha ending"}]}'),
                           ("only the tail left over", 'The Vasha ending"}]}')):
            with self.subTest(name):
                block = _fence("bonsai-strategy-branches", '{"question":"Where?",') + "\n" + rest
                self.assertEqual(self._shown(block), PROSE)

    def test_a_cover_that_would_be_drawn_as_code_is_left_out_instead(self) -> None:
        # The code box before the list was never closed: only the list's closing mark ended it. With the list
        # gone the cover would sit inside the code box, where it is read in plain view.
        response = self._shown("```\nsteam -console\n\n" + _fence("bonsai-strategy-branches", BAD_MENU))
        self.assertIn(PROSE, response)
        self.assertNotIn("your father", response)


# A list cut off before its end, and the ways of answering: the two plain ones ask for no list, Strategy does.
CUT_MENU = '{"question":"Where are you stuck?","opt'
WAYS = ("speed", "expert", "strategy")
# Every broken shape of a list the AI writes. A cover and a sentence follow each.
BROKEN_LISTS = {
    "cut off, never closed": _fence("bonsai-strategy-branches", CUT_MENU, close=False) + "\n",
    "one choice only": _fence("bonsai-strategy-branches", BAD_MENU),
    "underscore name": _fence("bonsai_strategy_branches", BAD_MENU),
    "short name, all on one line": "```bonsai-branches " + BAD_MENU + "```",
    "a block inside a block": _fence("bonsai-strategy-branches", _fence("json", BAD_MENU)),
    "two lists": _fence("bonsai-strategy-branches", BAD_MENU) + "\n" + _fence("bonsai-branches", CUT_MENU),
}


class ABrokenListSwallowsNothing(unittest.TestCase):
    """Found on the Deck 2026-12-25: in a plain question the cover and the last sentence were gone."""

    def test_the_words_and_the_shut_cover_after_a_broken_list_are_there_however_it_was_asked(self) -> None:
        for name, menu in BROKEN_LISTS.items():
            for way in WAYS:
                with self.subTest(shape=name, way=way):
                    response = _ask(PROSE + "\n\n" + menu + "\n" + COVER + "\n\n" + AFTER, mode=way)["response"]
                    self.assertEqual(response, PROSE + "\n\n" + COVER + "\n\n" + AFTER)

    def test_the_stand_in_answer_the_deck_check_uses(self) -> None:
        start, end = "Choice case. Go left to the bridge, then cross it.", "Then rest at the bench."
        said = start + '\n\n```bonsai-strategy-branches\n{"question":"Where are you stuck?","opt\n\n' + COVER
        response = _ask(said + "\n\n" + end, mode="speed", chunk=4)["response"]
        self.assertEqual(response, start + "\n\n" + COVER + "\n\n" + end)

    def test_a_list_that_reads_is_taken_out_of_a_plain_answer_too_and_gives_no_buttons(self) -> None:
        out = _ask(PROSE + "\n" + _fence("bonsai-strategy-branches", GOOD_MENU) + "\n" + AFTER, mode="speed")
        self.assertEqual(out["response"], PROSE + "\n\n" + AFTER)
        self.assertIsNone(out.get("strategy_guide_branches"))

    def test_a_plain_answer_that_is_only_a_list_says_so_and_not_that_nothing_came(self) -> None:
        # The last one is the Deck stand-in "mark-on-choice-line": a broken status mark, then a list just begun.
        begun = _fence("bonsai-strategy-branches", '{"question":"Wh', close=False)
        for name, said in (("cut off", _fence("bonsai-strategy-branches", CUT_MENU, close=False)),
                           ("reads", _fence("bonsai-strategy-branches", GOOD_MENU)),
                           ("after a broken status mark", "<bonsai-status>Checking the ending" + begun)):
            with self.subTest(name):
                self.assertEqual(_ask(said, mode="speed")["response"], UNREAD_CHOICES_TEXT)


if __name__ == "__main__":
    unittest.main()
