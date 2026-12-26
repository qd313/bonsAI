"""
Title: The chat never sums up nothing
Purpose: Plan 111, row P111-SUMMARY-OF-NOTHING. A chat whose only earlier turn is the plugin's own warning has nothing to sum up.
Used for: chat_summary_plan.plan_summary and chat_memory_service.build_chat_memory.
Solves: On the Deck (16 December) each "Ask anyway" first ran a summary of 0 turns: six seconds lost, and an empty summary saved.
Does not: Test the summary's own words.
"""

import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "py_modules"))

from backend.chats.chat_memory_service import build_chat_memory  # noqa: E402
from backend.chats.chat_summary_plan import plan_summary  # noqa: E402
from backend.ollama.ollama_memory_guard import LOW_MEMORY_MESSAGE  # noqa: E402

QUESTION = "What is the best way to handle the first Valkyrie in God of War?"


def _user(text: str, n: int) -> dict:
    return {"id": f"u{n}", "role": "user", "text": text}


def _ai(text: str, n: int, **more) -> dict:
    return {"id": f"a{n}", "role": "assistant", "text": text, **more}


class ChatSummaryNeverOfNothing(unittest.TestCase):
    def test_ask_anyway_after_the_warning_sums_up_nothing(self):
        chat = {"turns": [_user(QUESTION, 1), _ai(LOW_MEMORY_MESSAGE, 1, outcome="failed"), _user(QUESTION, 2)]}
        plan = plan_summary(chat, memory_allowance_tokens=2000, model_name="gemma4:e2b-it-qat")
        self.assertFalse(plan.needed)

    def test_an_error_line_asked_again_sums_up_nothing(self):
        chat = {"turns": [_user(QUESTION, 1), _ai("Ollama request failed (500).", 1, outcome="failed"), _user(QUESTION, 2)]}
        self.assertFalse(plan_summary(chat, memory_allowance_tokens=2000, model_name="x").needed)

    def test_skipped_turns_are_not_counted_as_left_behind(self):
        rows = [_user(QUESTION, 1), _ai(LOW_MEMORY_MESSAGE, 1, outcome="failed")]
        self.assertEqual(build_chat_memory(rows, 2000, "x", asked_now=QUESTION).turns_left_out, 0)

    def test_turns_with_no_room_still_count_as_left_behind(self):
        rows = [_user("word " * 60, 1), _ai("word " * 200, 1)]
        self.assertEqual(build_chat_memory(rows, 70, "x").turns_left_out, 2)

    def test_two_turns_too_big_for_the_room_are_kept_not_summed_up_as_nothing(self):
        chat = {"turns": [_user("word " * 60, 1), _ai("word " * 200, 1), _user("And then?", 2)]}
        plan = plan_summary(chat, memory_allowance_tokens=70, model_name="x")
        self.assertFalse(plan.needed)
        self.assertEqual(len(plan.kept_turns), 2)

    def test_a_long_chat_is_still_summed_up(self):
        turns = []
        for n in range(1, 13):
            turns += [_user(f"Question {n} " + "word " * 40, n), _ai(f"Answer {n} " + "word " * 120, n)]
        plan = plan_summary({"turns": turns + [_user("And then?", 99)]}, memory_allowance_tokens=600, model_name="x")
        self.assertTrue(plan.needed)
        self.assertTrue(plan.covered_turns)


if __name__ == "__main__":
    unittest.main()
