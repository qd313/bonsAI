"""Title: Auto mode: a step-by-step plan or tips request goes to Strategy

Purpose: Holds `pick_ask_mode()` (py_modules/backend/ask/auto_mode_rules.py) to the Deck finding of
2026-12-11 (plan 110, roadmap Bugs): "Give me step by step tips" and a step-by-step plan to beat a
boss were both picked as Expert.
Used for: P110B-STRATEGY-01 (a plan or tips request is answered as Strategy) at the code level; the
tests in test_auto_mode_rules.py stay the list-agreement guards.
Solves: A request for steps that is really "help me play" landing in the slow full-detail style,
while a crash question or a request for every detail stays Expert.
Does not: Start an answer, read settings or touch the screen.
"""

from __future__ import annotations

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "py_modules"))

from backend.ask.auto_mode_rules import pick_ask_mode  # noqa: E402


class StepByStepPlanTests(unittest.TestCase):
    """A step-by-step plan or tips request for playing is Strategy; trouble and detail stay Expert."""

    def test_step_by_step_tips_and_plans_are_strategy(self) -> None:
        for question in (
            "Give me step by step tips",
            "Give me a step by step plan to beat the Dreadnought",
            "step-by-step tips for the first level",
            "Can you write me a step by step strategy for this level?",
            "Give me a step by step guide",
        ):
            for last in (None, "speed", "expert"):
                with self.subTest(question=question, last=last):
                    pick = pick_ask_mode(question, last_mode=last)
                    self.assertEqual(pick.mode, "strategy")
                    self.assertNotEqual(pick.reason_key, "carry")

    def test_a_plan_request_with_no_boss_word_has_its_own_reason(self) -> None:
        pick = pick_ask_mode("Give me step by step tips")
        self.assertEqual(pick.reason_key, "plan")
        self.assertTrue(pick.reason.endswith("."))

    def test_every_detail_and_the_full_guide_stay_expert(self) -> None:
        for question in (
            "Give me step by step tips with every detail",
            "Give me a step by step plan in detail",
            "Give me the full step by step guide",
            "Explain step by step how the armour formula works",
            "Explain it step by step",
        ):
            with self.subTest(question=question):
                self.assertEqual(pick_ask_mode(question).mode, "expert")

    def test_full_in_an_ordinary_sentence_is_not_a_request_for_the_full_guide(self) -> None:
        for question in (
            "Is full auto good for this build?",
            "Can I get a full refund if the guide says it's unsupported?",
        ):
            with self.subTest(question=question):
                self.assertEqual(pick_ask_mode(question).mode, "speed")
        self.assertEqual(pick_ask_mode("Give me the full step-by-step guide to the Fire Temple").mode, "expert")

    def test_step_by_step_with_a_boss_or_puzzle_word_but_no_plan_word_is_strategy(self) -> None:
        for question, key in (
            ("How do I beat Margit step by step?", "boss"),
            ("Take me through the planetarium puzzle step by step", "place"),
            ("Which upgrade should I take first, step by step?", "choice"),
        ):
            with self.subTest(question=question):
                pick = pick_ask_mode(question)
                self.assertEqual((pick.mode, pick.reason_key), ("strategy", key))

    def test_a_crash_question_never_leaves_expert_or_goes_to_speed(self) -> None:
        for question in (
            "Give me step by step tips to stop the game crashing",
            "Give me a step by step plan to fix the freeze on launch",
            "step by step guide: game crashes on startup",
            "Show me the crash log step by step",
        ):
            for last in (None, "speed", "strategy"):
                with self.subTest(question=question, last=last):
                    pick = pick_ask_mode(question, last_mode=last)
                    self.assertEqual((pick.mode, pick.reason_key), ("expert", "trouble"))


if __name__ == "__main__":
    unittest.main()
