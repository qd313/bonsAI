"""Title: A cover the AI writes in its thinking stays a cover

Purpose: The thinking is drawn as plain text, so a cover in it cannot be drawn: its words are swapped for [hidden],
however the cover's name is spelled (tests/contracts/cover-name-spellings.json), while it is written and after.
Used for: response_verify.cover_thinking_text.
Solves: The marks were taken off and the hidden words stood in the thinking line and in the fold.
Does not: Draw anything, or hide a sentence that only speaks of the mark.

The live thinking line is also read on a turn with no name to protect (a Quick answer with no notes).
"""

import json
import unittest
from pathlib import Path

from backend.answer.response_verify import build_live_spoiler_cover, cover_thinking_text

OPENERS = json.loads(
    (Path(__file__).parent / "contracts" / "cover-name-spellings.json").read_text(encoding="utf-8")
)["openers"] + ["```bonsai-spoiler", "```bonsai-spoiler```"]
F = "`" * 3


def _mark(opener: str) -> str:
    return opener[: len(opener) - len(opener.lstrip(opener[0]))]


class CoversInThinking(unittest.TestCase):
    def _never_shows(self, text: str, names=()) -> str:
        for end in range(1, len(text) + 1):
            live = cover_thinking_text(text[:end], list(names), hold_back_incomplete_trailing=True)
            self.assertNotIn("the may", live, repr(text[:end]))
        whole = cover_thinking_text(text, list(names))
        self.assertNotIn("the mayor", whole)
        return whole

    def test_the_words_of_a_cover_are_hidden_under_every_spelling(self) -> None:
        for opener in OPENERS:
            with self.subTest(opener):
                text = f"Look first.\n{opener}\nIt is the mayor.\n{_mark(opener)}\nThen answer."
                whole = self._never_shows(text)
                for words in ("Look first.", "[hidden]", "Then answer."):
                    self.assertIn(words, whole)

    def test_a_cover_on_one_line_behind_a_bullet_or_glued_to_a_sentence(self) -> None:
        for text in (
            f"So {F}bonsai-spoiler it is the mayor {F} and go.",
            f"- {F}bonsai_spoiler\n  It is the mayor.\n  {F}\nAnd go.",
            f"The plan:{F}bonsai-spoiler\nIt is the mayor.\n{F}\nAnd go.",
            f"{F}bonsai-spoiler\nIt is one.{F}\nIt is the mayor.",
        ):
            with self.subTest(text):
                self._never_shows(text, ["Grey Prince"])

    def test_no_word_shows_that_the_name_check_alone_would_hide(self) -> None:
        """A cover swallowed the name, and with it the reason its sentence was hidden."""
        text = f"Ask him about {F}bonsai-spoiler Grey Prince {F} under the bench."
        self.assertEqual(cover_thinking_text(text, ["Grey Prince"]), "[hidden]")
        text = f"He sells it.{F}bonsai-spoiler\nGrey Prince.\n{F} at night, says Grey Prince."
        self.assertNotIn("night", cover_thinking_text(text, ["Grey Prince"]))

    def test_a_long_run_glued_to_the_next_cover_leaves_no_mark_and_no_words(self) -> None:
        text = f"{F}bonsai-spoiler one {F}{F}bonsai-spoiler two, the mayor {F}"
        shown = cover_thinking_text(text, [])
        for word in ("one", "two", "mayor", "bonsai"):
            self.assertNotIn(word, shown)

    def test_a_word_stuck_to_the_closing_mark_goes_with_it(self) -> None:
        shown = cover_thinking_text(f"A second {F}bonsai-spoiler one {F}bons found.", [])
        self.assertEqual(shown, "A second [hidden] found.")

    def test_a_sentence_that_only_speaks_of_the_mark_is_left_in(self) -> None:
        for text in (
            f"Put it in {F}bonsai-spoiler fences, then write.\nNext line.",
            f"Put it in a {F}bonsai-spoiler{F} block, then write.\nNext line.",
        ):
            with self.subTest(text):
                whole = cover_thinking_text(text, [])
                self.assertNotIn("[hidden]", whole)
                self.assertIn("then write.", whole)
                self.assertIn("Next line.", whole)


class CoversInTheLiveThinkingLineWithNoName(unittest.TestCase):
    """A Quick answer with no notes has no name to protect, and the AI draws covers there all the same."""

    TEXT = f"Look first.\n{F}bonsai-spoiler\nIt is the mayor.\n{F}\nThen answer."

    @staticmethod
    def _thinking(text: str, done: bool = False, **turn) -> str:
        facts = {"consent": False, "strategy_domain": False, "question": "How do I beat him?", "system_content": ""}
        return build_live_spoiler_cover(**{**facts, **turn}).thinking(text, done)

    def test_the_words_of_a_cover_are_hidden_at_every_step(self) -> None:
        for end in range(1, len(self.TEXT) + 1):
            self.assertNotIn("the may", self._thinking(self.TEXT[:end]), repr(self.TEXT[:end]))
        whole = self._thinking(self.TEXT, done=True)
        for words in ("Look first.", "[hidden]", "Then answer."):
            self.assertIn(words, whole)

    def test_where_covers_are_not_asked_for_the_words_stream_as_written(self) -> None:
        for turn in ({"consent": True}, {"title_profile": "open_tier"}, {"title_profile": "low_narrative"}):
            with self.subTest(turn):
                self.assertEqual(self._thinking(self.TEXT, **turn), self.TEXT)

    def test_thinking_with_no_cover_in_it_is_left_as_it_is(self) -> None:
        for text in (f"{F}\nnoclip\n{F}", "Use `x`, then ```npm i``` now."):
            with self.subTest(text):
                self.assertEqual(self._thinking(text), text)


if __name__ == "__main__":
    unittest.main()
