"""Title: Auto mode picks Speed, Strategy or Expert from the question's words

Purpose: Holds `pick_ask_mode()` (py_modules/backend/ask/auto_mode_rules.py) to the hand-marked
questions in tests/fixtures/auto_mode_questions.json: the practice list of 40, the carry-on pairs
for a short follow-up, and any extra questions or pairs added to the same file later (the
session's held-back ones).
Used for: Plan 110b lane AA. P110B-PICK-01 on the Deck looks at one quick fact, one boss question
and one crash question being answered in Speed, Strategy and Expert, with the reason shown; the
three-kinds test below is that check at the code level.
Solves: A rule that quietly sends a crash question to Speed, or carries a thank-you on as a
follow-up, or leaks a question word into a reason.
Does not: Start an answer, read settings or touch the screen.
"""

from __future__ import annotations

import json
import sys
import time
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "py_modules"))

from backend.ask.auto_mode_rules import AUTO_REASONS, AutoPick, pick_ask_mode  # noqa: E402

FIXTURE = Path(__file__).resolve().parent / "fixtures" / "auto_mode_questions.json"
_DATA = json.loads(FIXTURE.read_text(encoding="utf-8"))
_QUESTIONS = _DATA["questions"]
_CARRY = _DATA["carry_on"]
_THREE = {"speed", "strategy", "expert"}
_CRASH_KINDS = ("crash", "log", "proton")


def _kinds(entry: dict) -> str:
    return str(entry.get("kind") or "").lower()


class PickKindsTests(unittest.TestCase):
    """P110B-PICK-01: a quick fact, a boss question and a crash question."""

    def test_quick_fact_boss_and_crash_give_three_modes_and_reasons(self) -> None:
        quick = pick_ask_mode("What does the Scout class do best?")
        boss = pick_ask_mode("How do I beat the Dreadnought?")
        crash = pick_ask_mode("The game crashes on launch since the last update.")
        self.assertEqual((quick.mode, quick.reason_key), ("speed", "quick"))
        self.assertEqual((boss.mode, boss.reason_key), ("strategy", "boss"))
        self.assertEqual((crash.mode, crash.reason_key), ("expert", "trouble"))
        self.assertEqual(boss.reason, "this reads like a boss question.")
        self.assertEqual(crash.reason, AUTO_REASONS["trouble"])

    def test_each_strategy_kind_has_its_own_reason(self) -> None:
        cases = {
            "boss": "How do I beat the Dreadnought?",
            "stuck": "I'm stuck, what should I try next?",
            "choice": "Which upgrade should I take first as an Engineer?",
            "place": "Where do I go after the forest?",
        }
        for key, question in cases.items():
            with self.subTest(key=key):
                pick = pick_ask_mode(question)
                self.assertEqual((pick.mode, pick.reason_key), ("strategy", key))

    def test_a_choice_button_line_is_a_strategy_follow_up(self) -> None:
        pick = pick_ask_mode("[Strategy follow-up] I'm at: the bridge.")
        self.assertEqual((pick.mode, pick.reason_key), ("strategy", "followup"))

    def test_a_game_word_that_looks_like_trouble_is_not_trouble(self) -> None:
        # "crashes into me" is a boss moving, not the game falling over.
        self.assertEqual(pick_ask_mode("the boss crashes into me").mode, "strategy")
        self.assertEqual(pick_ask_mode("How do I log in?").mode, "speed")


class PracticeListTests(unittest.TestCase):
    """The list test: at least 34 of the first 40 agree and no crash-marked question picks Speed.
    Extra questions in the same file are read with the plan's line: at least 85% agree overall and
    no question marked crash, log or Proton picks Speed."""

    def test_the_list_agrees_enough_and_no_crash_question_picks_speed(self) -> None:
        wrong = []
        crash_to_speed = []
        for entry in _QUESTIONS:
            pick = pick_ask_mode(entry["question"])
            if pick.mode != entry["mode"]:
                wrong.append((entry["question"], entry["mode"], pick.mode))
            if any(k in _kinds(entry) for k in _CRASH_KINDS) and pick.mode == "speed":
                crash_to_speed.append(entry["question"])
        self.assertEqual(crash_to_speed, [], "a crash, log or Proton question must never be Speed")
        total = len(_QUESTIONS)
        self.assertGreaterEqual(total, 40)
        agreed = total - len(wrong)
        self.assertGreaterEqual(agreed / total, 34 / 40, f"misses: {wrong}")

    def test_the_first_forty_agree_enough(self) -> None:
        first = [e for e in _QUESTIONS if e["n"] <= 40]
        self.assertEqual(len(first), 40)
        agreed = sum(pick_ask_mode(e["question"]).mode == e["mode"] for e in first)
        self.assertGreaterEqual(agreed, 34)

    def test_no_practice_question_is_carried_on(self) -> None:
        for entry in _QUESTIONS:
            self.assertNotEqual(pick_ask_mode(entry["question"]).reason_key, "carry")


class CarryOnTests(unittest.TestCase):
    """b11-B: a short follow-up stays in the last answer's mode; nothing stronger is carried on."""

    def test_every_carry_on_pair_agrees(self) -> None:
        self.assertGreaterEqual(len(_CARRY), 9)
        for pair in _CARRY:
            with self.subTest(pair=pair["id"]):
                pick = pick_ask_mode(pair["question"], last_mode=pair["last_mode"])
                self.assertEqual(pick.mode, pair["mode"], pair["question"])

    def test_carry_reason_only_in_the_first_four_of_the_nine(self) -> None:
        carried = {
            pair["id"]
            for pair in _CARRY
            if pick_ask_mode(pair["question"], last_mode=pair["last_mode"]).reason_key == "carry"
        }
        self.assertEqual(carried, {"C1", "C2", "C3", "C4"})

    def test_a_second_phase_follow_up_stays_strategy_and_a_thank_you_does_not(self) -> None:
        carried = pick_ask_mode("And its second phase?", last_mode="strategy")
        self.assertEqual((carried.mode, carried.reason_key), ("strategy", "carry"))
        thanks = pick_ask_mode("thanks, that helped!", last_mode="strategy")
        self.assertEqual((thanks.mode, thanks.reason_key), ("speed", "quick"))

    def test_without_a_last_mode_a_follow_up_is_a_quick_question(self) -> None:
        pick = pick_ask_mode("And its second phase?")
        self.assertEqual((pick.mode, pick.reason_key), ("speed", "quick"))
        self.assertEqual(pick_ask_mode("And its second phase?", last_mode="auto").mode, "speed")

    def test_a_crash_or_boss_word_beats_the_carry(self) -> None:
        self.assertEqual(pick_ask_mode("The game crashes when I fight him.", last_mode="speed").mode, "expert")
        self.assertEqual(pick_ask_mode("How do I beat it?", last_mode="speed").mode, "strategy")


class ReasonTableTests(unittest.TestCase):
    def test_every_reason_is_short_and_ends_with_a_full_stop(self) -> None:
        for key, reason in AUTO_REASONS.items():
            with self.subTest(key=key):
                self.assertLess(len(reason.split()), 12)
                self.assertTrue(reason.endswith("."))
                self.assertNotIn("{", reason)

    def test_a_pick_is_a_frozen_value_from_the_table_and_holds_no_question_word(self) -> None:
        secret = "zorblax"
        pick = pick_ask_mode(f"How do I beat the {secret} boss?")
        self.assertIsInstance(pick, AutoPick)
        self.assertIn(pick.mode, _THREE)
        self.assertEqual(pick.reason, AUTO_REASONS[pick.reason_key])
        self.assertNotIn(secret, pick.reason + pick.reason_key + pick.mode)
        with self.assertRaises(Exception):
            pick.mode = "expert"  # type: ignore[misc]

    def test_every_pick_for_every_fixture_question_uses_the_table(self) -> None:
        for entry in _QUESTIONS:
            pick = pick_ask_mode(entry["question"])
            self.assertEqual(pick.reason, AUTO_REASONS[pick.reason_key])
            self.assertIn(pick.mode, _THREE)

    def test_empty_and_odd_input_never_raise(self) -> None:
        for question in ("", "   ", "?", None):
            pick = pick_ask_mode(question)  # type: ignore[arg-type]
            self.assertIn(pick.mode, _THREE)


class SpeedTests(unittest.TestCase):
    def test_a_thousand_picks_take_under_a_second(self) -> None:
        questions = [e["question"] for e in _QUESTIONS]
        best = None
        for _ in range(3):
            start = time.perf_counter()
            for i in range(1000):
                pick_ask_mode(questions[i % len(questions)])
            elapsed = time.perf_counter() - start
            best = elapsed if best is None else min(best, elapsed)
        self.assertLess(best, 1.0)


if __name__ == "__main__":
    unittest.main()
