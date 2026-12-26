"""Title: Auto mode test support

Purpose: Gives the Auto mode rule tests one place for what they share: the path to the back-end
modules, `pick_ask_mode` itself, and two checks that run a list of (question, last mode) pairs and
name the pair that disagrees.
Used for: tests/test_auto_mode_rules_carry.py, test_auto_mode_rules_step_plan.py and
test_auto_mode_rules_audit_marks.py (plan 110b). Not discovered as a test itself: the runner only
collects files named test_*.py.
Solves: Three test files each repeating the same setup and the same loop over pairs, which the
copy-paste counter reads as repeated lines.
Does not: Judge which mode a question should get; the tests say that. It never changes a pick.

How it works: `pairs()` crosses questions with last modes; `expect_picks()` asserts the mode and the
reason key of every pair (a mode of None means "the pair's own last mode", which is how a carried
question is written); `expect_carries()` is that with the reason key "carry".
"""

from __future__ import annotations

import sys
import unittest
from collections.abc import Iterable
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "py_modules"))

from backend.ask.auto_mode_rules import pick_ask_mode  # noqa: E402,F401

MODES = ("speed", "strategy", "expert")


def pairs(questions: Iterable[str], lasts: Iterable[str | None]) -> list[tuple[str, str | None]]:
    """Every question with every last mode."""
    lasts = tuple(lasts)
    return [(q, last) for q in questions for last in lasts]


def expect_picks(
    test: unittest.TestCase,
    cases: Iterable[tuple[str, str | None]],
    mode: str | None,
    reason_key: str,
) -> None:
    """Each (question, last mode) pair picks `mode` (None: its own last mode) with `reason_key`."""
    for question, last in cases:
        with test.subTest(question=question, last=last):
            pick = pick_ask_mode(question, last_mode=last)
            test.assertEqual((pick.mode, pick.reason_key), (mode or last, reason_key))


def expect_carries(test: unittest.TestCase, cases: Iterable[tuple[str, str | None]]) -> None:
    """Each (question, last mode) pair stays in its last mode, with the "carry" reason."""
    expect_picks(test, cases, None, "carry")
