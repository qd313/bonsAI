"""Title: Auto mode: a carry-on needs a real follow-up on the last answer

Purpose: Holds the carry-on rule (b11-B) of `pick_ask_mode()` to the finding of 2026-12-11 (plan
110, roadmap Bugs): a short fact question holding "it" ("Is it co-op?") was carried on in the last
answer's mode while "tell me more" and "go on" were not.
Used for: P110B-FOLLOW-01 and P110B-S0-RULES (the carry-on pairs) at the code level; the pairs in
tests/test_auto_mode_rules.py stay the guards.
Solves: A quick fact answered at length after a crash answer, and "go on" losing the answer it goes on
from.
Does not: Start an answer, read settings or touch the screen.
"""

from __future__ import annotations

import unittest

from auto_mode_test_support import MODES, expect_carries, expect_picks, pairs, pick_ask_mode


class ContinueAndFactCarryTests(unittest.TestCase):
    """b11-B: a real follow-up carries; a new short fact question does not; "go on" does."""

    def test_a_short_fact_question_that_uses_it_is_not_carried_on(self) -> None:
        questions = (
            "Is it co-op?",
            "Is it free?",
            "Does it have multiplayer?",
            "Can I play it offline?",
            "How long is it?",
            "Is it worth it?",
        )
        expect_picks(self, pairs(questions, ("strategy", "expert")), "speed", "quick")

    def test_more_ways_of_asking_a_fact_about_the_game_are_not_carried_on(self) -> None:
        expect_picks(self, (
            ("How much is it?", "strategy"),
            ("When did it come out?", "strategy"),
            ("Is it on Game Pass?", "expert"),
            ("Is it 2 player?", "strategy"),
            ("Is it open world?", "strategy"),
            ("How big is it?", "strategy"),
            ("Is it online only?", "strategy"),
        ), "speed", "quick")

    def test_a_question_about_the_last_answers_subject_still_carries(self) -> None:
        expect_carries(self, (
            ("Is it weak to fire?", "strategy"),
            ("What does that mean?", "expert"),
            ("Can you explain that again?", "strategy"),
            ("Why does it do that?", "expert"),
            ("And is it co-op?", "expert"),
            ("What about them?", "strategy"),
        ))

    def test_a_question_that_only_holds_a_fact_word_still_carries_on(self) -> None:
        expect_carries(self, (
            ("How many phases does it have?", "strategy"),
            ("Does it cost stamina?", "strategy"),
            ("Is it worth using the bow on him?", "strategy"),
            ("Could a mod cause that?", "expert"),
            ("Does that happen offline too?", "expert"),
            ("Is that free space enough?", "expert"),
            ("How long does it stay stunned?", "strategy"),
            ("Will mods break it again?", "expert"),
        ))

    def test_tell_me_more_go_on_and_continue_keep_the_last_mode(self) -> None:
        questions = (
            "tell me more",
            "Tell me more.",
            "go on",
            "continue",
            "keep going",
            "ok go on",
            "please continue",
            "tell me more about it",
        )
        expect_carries(self, pairs(questions, MODES))

    def test_a_request_for_more_with_a_topic_or_a_thank_you_in_front_carries_on(self) -> None:
        expect_carries(self, (
            ("tell me more about the second phase", "strategy"),
            ("ok thanks, tell me more", "expert"),
            ("more details please", "strategy"),
            ("tell me more about it please", "strategy"),
        ))
        self.assertEqual(pick_ask_mode("cheers, that fixed it", last_mode="expert").reason_key, "quick")

    def test_without_a_last_answer_they_are_quick_questions(self) -> None:
        for question in ("tell me more", "go on", "continue"):
            self.assertEqual(pick_ask_mode(question).reason_key, "quick")

    def test_a_longer_new_question_that_starts_like_go_on_is_not_swallowed(self) -> None:
        pick = pick_ask_mode("continue to the next area, where do I go now?", last_mode="expert")
        self.assertNotEqual(pick.reason_key, "carry")
        pick = pick_ask_mode("tell me more about the boss", last_mode="expert")
        self.assertEqual((pick.mode, pick.reason_key), ("strategy", "boss"))

    def test_a_thank_you_is_never_carried_on(self) -> None:
        questions = ("thanks", "thanks, that helped!", "perfect, thank you", "nice one", "cheers")
        expect_picks(self, pairs(questions, MODES), "speed", "quick")


if __name__ == "__main__":
    unittest.main()
