"""Title: A freezing item or attack is not a frozen game

Purpose: Holds Auto's pick and the log card to two lists of the way people type: a game that really
froze, and a grenade, spell or enemy that freezes things in the game.
Used for: backend/ask/auto_mode_freeze_names.py, through pick_ask_mode() and question_wants_game_log().
Solves: "Which demons is it worth saving my freeze grenade for in DOOM Eternal" was answered as a
crash question (plan 118).
Does not: Cover every way of saying either. Some are still missed and are left out of the lists.
"""

from __future__ import annotations

import unittest

from backend.ask.auto_mode_rules import pick_ask_mode
from backend.ask.log_question_rule import question_wants_game_log

# Written before the rule was changed.
FROZEN_GAME = (
    "my game keeps freezing",
    "elden ring froze on the loading screen",
    "why does hades freeze when i open the map",
    "game freezes after 20 minutes",
    "the deck completely froze and i had to hold the power button",
    "it froze again",
    "cyberpunk freeze on startup",
    "screen is frozen but i can still hear the music",
    "doom eternal freezes during cutscenes",
    "the freeze only happens in the second area, any fix?",
    "the game has a freeze bug on the final boss",
    "is there a fix for the freeze in act 3",
    "sekiro froze mid fight",
    "stardew just froze and wont respond",
    "after the update it freezes at the main menu",
    "i get random freezes in skyrim",
    "witcher 3 freezes then crashes",
    "steam froze while downloading",
    # "is frozen" and a new clause: found on a saved question while the rule was being written.
    "the screen is frozen what do i do",
)
A_THING_THAT_FREEZES = (
    "Which demons is it worth saving my freeze grenade for in DOOM Eternal",
    "is the freeze grenade or frag grenade better",
    "how do i upgrade the freeze bomb",
    "best way to use freeze arrows in breath of the wild",
    "does freeze damage stack in hades",
    "what does the freeze ray do",
    "how long does freeze last on the marauder",
    "can i freeze lava in this level",
    "do freeze grenades work on bosses",
    "where do i find the freeze spell",
    "should i take the freeze perk or the burn one",
    "the yeti keeps freezing me, what do i do",
    "frost dragon froze me and i died",
    "is freeze build any good for the final boss",
    "what counters a freeze attack",
    "how do you freeze enemies with the cryolator",
    "freeze tower or slow tower for wave 10",
    "my freeze trap never triggers",
)


class FreezingThingTests(unittest.TestCase):
    def test_a_frozen_game_is_still_trouble(self) -> None:
        for question in FROZEN_GAME:
            with self.subTest(question=question):
                self.assertEqual(pick_ask_mode(question).reason_key, "trouble")

    def test_a_freezing_item_or_attack_is_not_trouble(self) -> None:
        for question in A_THING_THAT_FREEZES:
            with self.subTest(question=question):
                self.assertNotEqual(pick_ask_mode(question).reason_key, "trouble")

    def test_a_freezing_item_or_attack_brings_no_log_card(self) -> None:
        for question in A_THING_THAT_FREEZES:
            with self.subTest(question=question):
                self.assertFalse(question_wants_game_log(question))

    def test_a_crash_said_beside_the_item_still_counts(self) -> None:
        for question in (
            "my game crashes when i throw the freeze grenade",
            "using the freeze ray freezes my game",
            "the new mod freezes my whole deck",
            "the game froze after i threw a freeze bomb",
        ):
            with self.subTest(question=question):
                self.assertEqual(pick_ask_mode(question).reason_key, "trouble")
                self.assertTrue(question_wants_game_log(question))


if __name__ == "__main__":
    unittest.main()
