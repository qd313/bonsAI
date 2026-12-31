"""Title: Wine made from fruit is not Wine, the program

Purpose: "How do I make wine from my fruit", asked in Stardew Valley, went to the troubleshooting tips about the program
that runs Windows games, so the game's own note never came up.
Used for: knowledge/compat_topic_router.py.
Solves: Found by a fresh test question for Stardew Valley (V2-P120-SV-09, plan 120).
Does not: Test other words with two meanings (test_power_words_need_company.py holds the power ones).
"""

from __future__ import annotations

import unittest

from backend.knowledge.compat_topic_router import match_compat_corpus_topics


class WineToDrink(unittest.TestCase):
    def test_wine_a_player_makes_reaches_no_tip(self) -> None:
        for question in (
            "how do i make wine from my fruit", "how long does it take to age wine", "best fruit wine to sell",
            "should i sell wine or jam", "can i gift wine to leah", "ancient fruit wine price",
        ):
            self.assertNotIn("wine", match_compat_corpus_topics(question), question)

    def test_the_program_still_reaches_its_tip(self) -> None:
        for question in (
            "wine prefix reset windows game", "how do i make wine work with this game", "which wine version should i use",
            "how do i make wine run this exe", "wine crashes at start", "does wine use fsync",
        ):
            self.assertIn("wine", match_compat_corpus_topics(question), question)


if __name__ == "__main__":
    unittest.main()
