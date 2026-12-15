"""Title: An answer keeps the AI's own words when a menu block next to them does not read

Purpose: Feed the real answer path (post_ollama_chat, with a fake stream) text in which the AI
wrote real sentences before or after a menu block that does not read, and check the person is shown
the sentences and never the block (its words can hold spoiler hints).
Used for: plan 111 (the empty "No response text." bubble after a Strategy question).
Solves: Before this, a menu block that did not read threw away every word after it.
Does not: Test the words shown when nothing but a broken block was written (those wait for the
maintainer's picked words); an unread block alone keeps today's words.

How it works: each test streams one made-up AI reply through the fake stream and reads the
"response" the person is shown; the spoiler test then runs that text through the named-spoiler cover.
"""

import unittest
from unittest.mock import MagicMock

from backend.answer.response_verify import cover_named_spoilers
from fake_ollama_stream import ask_with_fake_pieces as _ask

PLACEHOLDER = "No response text."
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

    def test_an_unread_block_alone_keeps_todays_words(self) -> None:
        self.assertEqual(_ask(_fence("bonsai-strategy-branches", BAD_MENU))["response"], PLACEHOLDER)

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


if __name__ == "__main__":
    unittest.main()
