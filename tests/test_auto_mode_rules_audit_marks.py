"""Title: Auto mode agrees with the auditor's 40 marked questions

Purpose: Holds `pick_ask_mode()` (py_modules/backend/ask/auto_mode_rules.py) to the 40 questions
the plan 110b auditor marked before running any of them (tests/fixtures/auto_mode_audit_marks.json):
step-by-step plans and tips, crash questions that hold "step by step", new facts and real follow-ups
after an answer, "tell me more", and a thank-you. Each has a last mode (or none) and the mode it
should get.
Used for: P110B-S0-RULES at the code level; keeps the fixes made after the audit from slipping back.
Solves: A later change to the rules quietly undoing one of these 40 marks.
Does not: Start an answer, read settings or touch the screen.
"""

from __future__ import annotations

import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "py_modules"))

from backend.ask.auto_mode_rules import pick_ask_mode  # noqa: E402

_MARKS = json.loads(
    (Path(__file__).resolve().parent / "fixtures" / "auto_mode_audit_marks.json").read_text(encoding="utf-8")
)["questions"]


class AuditMarksTests(unittest.TestCase):
    def test_there_are_forty_marked_questions(self) -> None:
        self.assertEqual(len(_MARKS), 40)

    def test_every_marked_question_gets_the_marked_mode(self) -> None:
        for row in _MARKS:
            with self.subTest(id=row["id"], q=row["q"]):
                self.assertEqual(pick_ask_mode(row["q"], last_mode=row["last"]).mode, row["want"])

    def test_no_marked_crash_question_goes_to_speed_and_no_thank_you_carries(self) -> None:
        for row in _MARKS:
            pick = pick_ask_mode(row["q"], last_mode=row["last"])
            if row["group"] == "crash with step/guide":
                self.assertNotEqual(pick.mode, "speed", row["q"])
            if row["group"] == "thank-you":
                self.assertNotEqual(pick.reason_key, "carry", row["q"])


if __name__ == "__main__":
    unittest.main()
