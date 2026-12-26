"""Title: A boss said as "it is destroying me", and the way from one place to another

Purpose: Holds `pick_ask_mode()` to two ways of asking for help with the game that name no boss,
stuck or puzzle word: "Watcher knights are destroying me" and "How do I get from Greenpath to Fungal
Wastes?". Both want a Strategy answer, which is the one that ends with "Where are you at?".
Used for: The Deck check of boss and place questions beside a running game in Auto.
Solves: Both were read as quick questions, so the answer was short and offered no choices.
Does not: Check the other Auto rules (test_auto_mode_rules.py) or what the AI then answers.

The rules themselves are in py_modules/backend/ask/auto_mode_play_shapes.py.
"""

from __future__ import annotations

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "py_modules"))

from backend.ask.auto_mode_rules import pick_ask_mode  # noqa: E402


class BossOnMeTests(unittest.TestCase):
    def test_something_destroying_me_is_a_boss_question(self) -> None:
        for question in (
            "Watcher knights are destroying me",
            "this guy keeps killing me",
            "the Nightmare King is wrecking me",
            "Margit is crushing me",
        ):
            with self.subTest(question=question):
                pick = pick_ask_mode(question)
                self.assertEqual((pick.mode, pick.reason_key), ("strategy", "boss"))

    def test_the_machine_killing_me_is_not_a_boss(self) -> None:
        for question in (
            "the lag is killing me",
            "the stutter is killing me",
            "the battery drain is killing me",
        ):
            with self.subTest(question=question):
                self.assertEqual(pick_ask_mode(question).reason_key, "trouble")
        for question in (
            "the fps is destroying me",
            "the frame rate is wrecking me",
            "the fan noise is killing me",
            "the load times are killing me",
            "the input delay is killing me",
        ):
            with self.subTest(question=question):
                self.assertEqual(pick_ask_mode(question).reason_key, "quick")


class TheWayBetweenPlacesTests(unittest.TestCase):
    def test_the_way_from_one_place_to_another_is_a_place_question(self) -> None:
        for question in (
            "How do I get from Greenpath to Fungal Wastes?",
            "how do I get from the Forgotten Crossroads to the City of Tears",
            "how do I get to the City of Tears from here",
            "what's the way from Limgrave to Liurnia",
            "how to get from the Hub back to Nexus",
            "How do I reach the Fungal Wastes from Greenpath?",
        ):
            with self.subTest(question=question):
                pick = pick_ask_mode(question)
                self.assertEqual((pick.mode, pick.reason_key), ("strategy", "place"))

    def test_the_way_about_the_deck_or_a_number_is_not_a_place_in_the_game(self) -> None:
        for question in (
            "how do I get from game mode to desktop mode",
            "how do I get from 40 to 60 fps",
            "how do I get from my PC to the Deck",
            "how do I get to the settings menu from here",
            "how do I get from level 20 to level 30",
            "how do I get files from my SD card to my folder",
            "how do I get to 100% from here",
        ):
            with self.subTest(question=question):
                self.assertNotEqual(pick_ask_mode(question).mode, "strategy")


if __name__ == "__main__":
    unittest.main()
