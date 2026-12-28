"""Title: The player frozen or crashed inside the game is not a crashed game

Purpose: Holds `question_wants_game_log()` to three old false alarms and their like: somebody in the
game freezes the player ("froze me solid"), something stands still ("froze in place") and the player
crashes a car or a kart ("every lap I crash"). None of these may ask for the game's log, and the
same words said of the game itself still do.
Used for: The Deck check of the card about the game's log, which must not come for a boss fight or a race.
Solves: A card asking to read the game's log in the middle of a fight costs the player a press.
Does not: Check the other words of the rule (test_log_question_rule.py).
"""

from __future__ import annotations

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "py_modules"))

from backend.ask.log_question_rule import question_wants_game_log  # noqa: E402


class PlayerTroubleTests(unittest.TestCase):
    def test_the_player_frozen_or_crashed_in_the_game_asks_for_no_log(self) -> None:
        for question in (
            "alduin's thing froze me solid and i just stood there till i died",
            "the mage froze me in the air and i fell",
            "that ice attack froze us all solid",
            "got hit by a blue shell and froze in place right before the finish line",
            "my guy froze in place after the grenade",
            "the enemy stays frozen in place, is that on purpose",
            "the ship froze solid in the ice, can i break it loose",
            "every time i take the corner near the bridge i crash and roman wont stop moaning about it",
            "i keep crashing on the last corner of rainbow road",
            "every lap i crash at the same turn",
            "we always crash in the second race",
        ):
            with self.subTest(question=question):
                self.assertFalse(question_wants_game_log(question))

    def test_the_same_words_said_of_the_game_still_ask_for_the_log(self) -> None:
        for question in (
            "the game froze on me again",
            "my deck froze solid",
            "the screen froze in place",
            "it froze solid during the boss",
            "my game crashes on the last lap",
            "i keep crashing when i open the map",
            "i crash to desktop on the third corner",
        ):
            with self.subTest(question=question):
                self.assertTrue(question_wants_game_log(question))


if __name__ == "__main__":
    unittest.main()
