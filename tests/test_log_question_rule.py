"""Title: Which questions get the game's log

Purpose: Holds `question_wants_game_log()` (py_modules/backend/ask/log_question_rule.py) to the lists in
tests/fixtures/log_question_lists.json: every list ending in "yes" wants the log and every list
ending in "no" does not.
Used for: The Deck check of five everyday crash questions beside a running game, each of which must
say in "Show details" that the log was read.
Solves: A crash question answered without the log, a boss question that has bonsAI read a log, and a
slow AI taken for a broken game.
Does not: Read a log or a setting (test_ask_game_logs.py), or judge an answer style.
"""

from __future__ import annotations

import json
import sys
import time
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "py_modules"))

from backend.ask.auto_mode_rules import pick_ask_mode  # noqa: E402
from backend.ask.log_question_rule import question_wants_game_log  # noqa: E402

LISTS = json.loads(
    (Path(__file__).resolve().parent / "fixtures" / "log_question_lists.json").read_text(encoding="utf-8")
)


class LogQuestionRuleTests(unittest.TestCase):
    def _check(self, ending: str, wanted: bool) -> None:
        names = [name for name in LISTS if name.endswith(f"_{ending}")]
        self.assertEqual(len(names), 6)
        for name in names:
            for question in LISTS[name]:
                with self.subTest(list=name, question=question):
                    self.assertIs(question_wants_game_log(question), wanted)

    def test_crash_freeze_and_stutter_questions_want_the_log(self) -> None:
        self._check("yes", True)

    def test_game_power_and_slow_answer_questions_do_not(self) -> None:
        self._check("no", False)

    def test_auto_calls_all_twelve_crash_questions_trouble_too(self) -> None:
        self.assertEqual(len(LISTS["crash_yes"]), 12)
        for question in LISTS["crash_yes"]:
            with self.subTest(question=question):
                self.assertEqual(pick_ask_mode(question).reason_key, "trouble")

    def test_each_sentence_is_read_on_its_own(self) -> None:
        for question, wanted in (
            ("My game crashed. The boss was almost dead!", True),
            ("The game crashes, the save is gone, what now?", True),
            ("I opened the door. Froze. The music keeps playing.", True),
            ("why did it crash\nThat was too long", True),
            ("My game is Hades. The elevator won't start.", False),
            ("I like this game. The boss crashes into me, how do I dodge?", False),
            ("Thanks for the help with the game. Can I freeze the lake?", False),
        ):
            with self.subTest(question=question):
                self.assertIs(question_wants_game_log(question), wanted)

    def test_will_not_said_in_full(self) -> None:
        for question, wanted in (
            ("my game will not start, what do I do", True),
            ("Celeste does not open", True),
            ("the game has not loaded for ten minutes", True),
            ("I can not launch the game", True),
            ("the door will not open", False),
            ("my horse does not run", False),
            ("I could not open the chest", False),
        ):
            with self.subTest(question=question):
                self.assertIs(question_wants_game_log(question), wanted)

    def test_a_launcher_is_not_read_as_launches(self) -> None:
        """One letter apart: the typo mender turned "launcher" into "launches" (plan 118)."""
        for question in ("the launcher keeps closing on me", "the EA launcher froze", "my launcher keeps crashing"):
            with self.subTest(question=question):
                self.assertIs(question_wants_game_log(question), True)
                self.assertEqual(pick_ask_mode(question).reason_key, "trouble")
        for question in (
            "i don't have the launcher yet, where is it",
            "i can't find a rocket launcher",
            "why don't the launchers hurt the boss",
        ):
            with self.subTest(question=question):
                self.assertIs(question_wants_game_log(question), False)
                self.assertNotEqual(pick_ask_mode(question).reason_key, "trouble")
        # A real slip is still mended.
        self.assertEqual(pick_ask_mode("the game crashes on lanuch").reason_key, "trouble")

    def test_names_one_letter_from_freeze_or_froze_are_left_alone(self) -> None:
        """A villain, an item and a tool: Freeza, Freezie and a froe were read as freeze words."""
        for question in ("how do i beat freeza", "where do i find a freezie", "how do i get the froe"):
            with self.subTest(question=question):
                self.assertFalse(question_wants_game_log(question))
                self.assertNotEqual(pick_ask_mode(question).reason_key, "trouble")
        for slip in ("my game froez", "my game is froen", "the game freeezes"):
            with self.subTest(slip=slip):
                self.assertEqual(pick_ask_mode(slip).reason_key, "trouble")

    def test_a_game_name_and_a_choice_button_are_not_a_crash(self) -> None:
        self.assertFalse(question_wants_game_log("How do I beat Crash Bandicoot?"))
        self.assertTrue(question_wants_game_log("Crash Bandicoot keeps crashing"))
        self.assertFalse(question_wants_game_log("[Strategy follow-up] I'm at: the game is frozen part"))

    def test_odd_input_says_no_and_a_long_text_is_quick(self) -> None:
        for odd in (None, 7, "", "   ", ["crash"], "?!...", "won't"):
            with self.subTest(odd=odd):
                self.assertFalse(question_wants_game_log(odd))
        started = time.thread_time()  # this thread's own work, not the wait for a processor
        question_wants_game_log("won't " * 5000)
        self.assertLess(time.thread_time() - started, 0.5)


if __name__ == "__main__":
    unittest.main()
