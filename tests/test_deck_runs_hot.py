"""
Title: "My Deck runs hot" reaches the heat tips

Purpose: The tip sheet has tips for a Deck that runs hot, but no rule listed the word "hot", so
         "my Deck runs hot" searched the game notes and never saw them.
Used for: py_modules/backend/knowledge/compat_topic_router.py, plan 118 package 9.
Solves: Pins both directions: the Deck's own heat reaches the tips, and hot things inside a game
        (lava, a card deck on a winning streak) do not.
Does not: Judge the AI's answer, or try to tell a card deck from the Steam Deck.
"""

import re
import sys
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
for _entry in (str(REPO_ROOT / "py_modules"), str(REPO_ROOT / "tests")):
    if _entry not in sys.path:
        sys.path.insert(0, _entry)

from backend.knowledge.compat_topic_router import (  # noqa: E402
    match_compat_corpus_topics,
    question_targets_compat_corpus,
)
from tips_library_support import TipsOnlyLibraryTestCase  # noqa: E402

HEAT_TIP_WORDS = "Deck feels hot or the fan is loud"

HOT_DECK = (
    "My Deck runs hot",
    "my deck gets really hot",
    "why does my Steam Deck get so hot",
    "how hot does the Deck get",
    "my deck's running hot in Elden Ring",
    "the handheld is getting very warm",
    "my deck keeps heating up",
    "the back of my deck feels warm",
    "is the deck supposed to get this hot",
    "my deck got really hot",
    "my deck is burning hot",
    "does the deck normally run this hot",
)

NOT_THE_DECKS_HEAT = (
    "how do I get past the hot lava on the second floor",
    "is my deck good enough for the hot springs boss",
    "my deck is on a hot streak, what should I cut",
    "my deck is hot garbage, how do I fix it",
    "the deck of the ship is hot, where do I go",
    "my fire deck has a hot hand",
)


class HotDeckRoutesTests(unittest.TestCase):
    def test_the_decks_own_heat_reaches_the_tips_with_and_without_a_game(self):
        for question in HOT_DECK:
            for game in (False, True):
                with self.subTest(question=question, game_in_context=game):
                    self.assertIn("performance", match_compat_corpus_topics(question))
                    self.assertTrue(question_targets_compat_corpus(question, game_in_context=game))

    def test_hot_things_in_a_game_stay_game_questions(self):
        for question in NOT_THE_DECKS_HEAT:
            with self.subTest(question=question):
                self.assertNotIn("performance", match_compat_corpus_topics(question))
                self.assertFalse(question_targets_compat_corpus(question, game_in_context=True))


class HotDeckAttachesTheHeatTipTests(TipsOnlyLibraryTestCase):
    """The level the Deck check looks at: the tip that goes along with the question."""

    def test_my_deck_runs_hot_gets_the_heat_tip(self):
        for app_id, app_name in (("", ""), ("367520", "Hollow Knight")):
            for question in ("My Deck runs hot", "why does my Steam Deck get so hot"):
                with self.subTest(question=question, game=app_name):
                    text = self.attached_text(question, app_id=app_id, app_name=app_name)
                    self.assertIn(HEAT_TIP_WORDS, re.sub(r"\s+", " ", text))


if __name__ == "__main__":
    unittest.main()
