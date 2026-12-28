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
from unittest.mock import MagicMock, patch

from backend.answer.no_words_answers import UNREAD_CHOICES_TEXT
from backend.answer.response_verify import cover_named_spoilers
from backend.strategy.unread_menu_block import covers_stay_covers
from fake_ollama_stream import ask_with_fake_pieces as _ask
from stand_in_ask_harness import StandInAsk, reply
from backend.ask import game_ai_request  # after the harness, which stands in for decky

PROSE = "Hit the weak point on the head twice, then back off and heal."
AFTER = "Afterwards rest at the bench and try the Vasha strike again."
BAD_MENU = '{"question":"Where are you stuck?","options":[{"id":"a","label":"The Vasha ending hint"}]}'
GOOD_MENU = (
    '{"question":"Where are you stuck?","options":[{"id":"a","label":"The first boss"},'
    '{"id":"b","label":"The cave"}]}'
)


def _fence(name: str, body: str, close: bool = True) -> str:
    return f"```{name}\n{body}\n" + ("```" if close else "")


class TwoEarlierPlainLists(unittest.TestCase):
    def test_no_choice_is_left_when_two_plain_lists_stand_before_the_named_one(self) -> None:
        plain = [_fence(name, BAD_MENU.replace("Vasha", which)) for name, which in (("json", "First"), ("", "Second"))]
        answer = "\n".join([PROSE, *plain, _fence("bonsai-strategy-branches", BAD_MENU), AFTER])
        for mode in ("strategy", "speed"):
            with self.subTest(mode=mode):
                response = _ask(answer, mode=mode)["response"]
                for choice in ("The First ending hint", "The Second ending hint", "The Vasha ending hint"):
                    self.assertNotIn(choice, response)
                self.assertIn(PROSE, response)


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

    def test_choices_left_over_from_inside_a_label_are_never_shown(self) -> None:
        said = _fence("bonsai-strategy-branches", '{"question":"Where?","options":[{"id":"a","label":"')
        for way in ("speed", "strategy"):
            with self.subTest(way):
                out = _ask(PROSE + "\n\n" + said + '\nThe Vasha ending"},]\n' + AFTER, mode=way)
                self.assertEqual(out["response"], PROSE)

    def test_a_cover_in_a_list_item_behind_a_cut_off_block_keeps_its_item(self) -> None:
        item = "- ```bonsai-spoiler\n  The boss is your father.\n  ```"
        said = '```bonsai-strategy-branches\n```json\n{"question":"Wh\n\n' + item
        response = _ask(PROSE + "\n\n" + said + " " + AFTER)["response"]
        self.assertEqual(response, PROSE + "\n\n" + item + "\n  " + AFTER)


class AListShortOfOneBracketStillGivesItsButtons(unittest.TestCase):
    """The Deck's model sometimes leaves out one closing bracket at the end of the list. All choices were lost."""

    LIST = ('{"question":"Where are you at in Hollow Knight?","options":[{"id":"a","label":"Starting out"},'
            '{"id":"b","label":"Fighting the False Knight"}')  # then "]}" should follow

    def test_the_buttons_come_and_the_cover_after_the_list_stays_shut(self) -> None:
        for name, block in (
            ("the list's bracket left out", _fence("bonsai-strategy-branches", self.LIST + "}")),
            ("the block never closed", _fence("bonsai-strategy-branches", self.LIST + "}", close=False) + "\n"),
            ("the last choice's brace left out", _fence("bonsai-strategy-branches", self.LIST[:-1] + "]}")),
        ):
            with self.subTest(name):
                out = _ask(PROSE + "\n\n" + block + "\n\n" + COVER + "\n\n" + AFTER)
                options = (out.get("strategy_guide_branches") or {}).get("options") or []
                self.assertEqual([o["label"] for o in options], ["Starting out", "Fighting the False Knight"])
                self.assertEqual(out["response"], PROSE + "\n\n" + COVER + "\n\n" + AFTER)

    def test_it_is_left_as_it_is_when_another_list_or_checklist_stands_beside_it(self) -> None:
        # With the first list mended, only it was taken out and the second one's words were shown.
        short = _fence("bonsai-strategy-branches", self.LIST + "}")
        for name, other in (
            ("a second list that does not read", _fence("bonsai-strategy-branches", BAD_MENU)),
            ("a second list as plain code", _fence("json", BAD_MENU)),
            ("a checklist", _fence("bonsai-strategy-checklist", '{"title":"Reach","items":[{"label":"The Vasha"}]}')),
        ):
            with self.subTest(name):
                out = _ask(PROSE + "\n\n" + short + "\n\n" + other)
                self.assertIsNone(out.get("strategy_guide_branches"))
                self.assertNotIn("Vasha", out["response"])

    def test_pieces_of_a_list_closed_early_and_short_of_a_bracket_are_never_shown(self) -> None:
        start = _fence("bonsai-strategy-branches", '{"question":"Where?","options":[{"id":"a","label":')
        for name, rest in (("two braces", '"The Vasha ending"}}'), ("bracket and brace", '"The Vasha ending"]}')):
            for way in ("speed", "strategy"):
                with self.subTest(name, way=way):
                    out = _ask(PROSE + "\n\n" + start + "\n" + rest + "\n\n" + AFTER, mode=way)
                    self.assertEqual(out["response"], PROSE)

    def test_nothing_else_odd_is_mended(self) -> None:
        for name, body in (
            ("a comma too many as well", self.LIST.replace('out"}', 'out",}') + "}"),
            ("a quote missing as well", self.LIST.replace('out"}', "out}") + "}"),
            ("a brace missing in the middle", self.LIST.replace('out"}', 'out"') + "]}"),
            ("words after the last brace", self.LIST + "} done"),
            ("a bracket too many", self.LIST + "]]}"),
        ):
            with self.subTest(name):
                out = _ask(PROSE + "\n" + _fence("bonsai-strategy-branches", body))
                self.assertIsNone(out.get("strategy_guide_branches"))


class APlainAnswerPutsNothingBackWhenACoverIsAtRisk(unittest.TestCase):
    """A plain question hid everything from the list on. That comes back only when every cover stays a cover."""

    def test_a_code_box_that_never_closes_leaves_the_rest_hidden_as_before(self) -> None:
        menu = _fence("bonsai-strategy-branches", BAD_MENU)
        cover = "The boss is your father."
        for name, said in (
            ("left open before the list", "```\nsteam -console\n\n" + menu + "\n\n" + COVER),
            ("closing mark with words behind it", menu + "\n~~~\ntext\n~~~ and more\n\n" + COVER),
            ("a code block's closing mark with words", menu + '\n```json\n{"a":1}\n``` and more\n\n' + COVER),
            ("cover written behind a loose mark", menu + "\n``` ~~~bonsai-spoiler\n" + cover + "\n~~~"),
            # The screen draws a cover for the hyphen only: with an underscore the words stand in a box.
            ("cover's name with an underscore", menu + "\n\n``` bonsai_spoiler\n" + cover + "\n```"),
        ):
            for way, terse in EVERY_WAY:
                with self.subTest(name, way=way, terse=terse):
                    response = _ask(PROSE + "\n\n" + said, mode=way, terse_branch_menu=terse)["response"]
                    self.assertIn(PROSE, response)
                    self.assertNotIn(cover, response)

    def test_an_ordinary_code_box_and_a_one_line_cover_still_come_back(self) -> None:
        said = "```\nnpm i\n```\n\n```bonsai-spoiler The boss is your father.```\n\n" + AFTER
        response = _ask(PROSE + "\n\n" + _fence("bonsai-strategy-branches", BAD_MENU) + "\n\n" + said,
                        mode="speed")["response"]
        self.assertIn("npm i", response)
        self.assertIn("The boss is your father.", response)
        self.assertIn(AFTER, response)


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


# Every way of answering, the short-reply one too (a plain question that is asked to end with a list).
EVERY_WAY = (("speed", False), ("expert", False), ("strategy", False), ("speed", True))


class ACoverWrittenWithASpaceKeepsItsOpeningMark(unittest.TestCase):
    """``` bonsai-spoiler, with a space, was read as the list's closing mark and the cover's words were shown."""

    def test_behind_a_list_in_a_second_block(self) -> None:
        cut_off = '```bonsai-strategy-branches\n```json\n{"question":"Wh'
        outer_open = "```bonsai-strategy-branches\n" + _fence("json", BAD_MENU)
        for name, block, cover in (
            ("cut off, cover closed", cut_off, "``` bonsai-spoiler\nThe boss is your father.\n```"),
            ("cut off, cover in a list item", cut_off, "- ``` Bonsai-Spoiler\n  The boss is your father.\n  ```"),
            ("outer mark missing, cover never closed", outer_open, "``` bonsai-spoiler\nThe boss is your father."),
        ):
            for way, terse in EVERY_WAY:
                with self.subTest(name, way=way, terse=terse):
                    said = PROSE + "\n\n" + block + "\n\n" + cover
                    response = _ask(said, mode=way, terse_branch_menu=terse)["response"]
                    self.assertIn(PROSE, response)
                    self.assertRegex(response, r"```[ \t]*(?i:bonsai[-_]spoiler)\n[ \t]*The boss is your father")

    def test_falling_back_to_the_words_before_never_shows_an_earlier_list(self) -> None:
        # The cover's name in the prose makes it "not sure". Then a list as a plain code block, then a named one.
        said = (PROSE + "\n\nThe word bonsai-spoiler stands here.\n\n" + _fence("json", BAD_MENU) + "\n\n"
                + _fence("bonsai-strategy-branches", BAD_MENU) + "\n\n" + COVER)
        for way, terse in (("strategy", False), ("speed", True)):
            with self.subTest(way=way, terse=terse):
                response = _ask(said, mode=way, terse_branch_menu=terse)["response"]
                self.assertIn(PROSE, response)
                self.assertNotIn("Vasha", response)

    def test_the_covers_name_outside_a_box_is_not_sure(self) -> None:
        self.assertFalse(covers_stay_covers("Go left.\n\nbonsai-spoiler\nThe boss is your father.\n```"))
        self.assertTrue(covers_stay_covers("Go left.\n\n``` bonsai-spoiler\nThe boss is your father.\n```"))


class AMendedListKeepsTheBossNameOffItsButtons(StandInAsk, unittest.IsolatedAsyncioTestCase):
    """The mend turns words that were thrown away into buttons, so the buttons' name swap must reach them."""

    async def test_the_button_says_this_boss(self) -> None:
        real = game_ai_request.spoiler_rules_for_turn  # the boss a game's notes would protect
        protected = patch.object(game_ai_request, "spoiler_rules_for_turn", lambda *a: (real(*a)[0], ["False Knight"]))
        protected.start()
        self.addCleanup(protected.stop)
        short = ('{"question":"Where are you with the False Knight?","options":[{"id":"a","label":"Not there yet"},'
                 '{"id":"b","label":"Stuck on False Knight"}}')

        state = await self.ask([reply(PROSE + "\n\n" + _fence("bonsai-strategy-branches", short))])

        menu = state["strategy_guide_branches"]
        self.assertEqual(menu["question"], "Where are you with the boss?")
        self.assertEqual([o["label"] for o in menu["options"]], ["Not there yet", "Stuck on this boss"])
        self.assertEqual(self.shown(state), PROSE)


if __name__ == "__main__":
    unittest.main()
