"""Title: The next question knows both parts of an answer

Purpose: Build what the AI is told of a chat (and what a sum-up reads) from turns whose answer has a second
part, and check that both parts are in it, that what a cover hides stays out, and that a part never costs the
chat the answer it belongs to.
Used for: plan 117, lane G5.
Solves: A second part is saved inside the answer, where the chat's memory did not look: "and the slam?" after
the long part would have reached an AI that had only the two short sentences.
Does not: Ask a model, or save anything (test_answer_second_part_saved.py does).
"""

from __future__ import annotations

import unittest
from typing import Any, Optional

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()

from backend.chats.chat_memory_service import (  # noqa: E402
    HIDDEN_NOTE_PLACEHOLDER,
    MAX_REMEMBERED_ANSWER_CHARS,
    build_chat_memory,
    build_memory_lines,
    plan_and_build_chat_memory,
)
from backend.chats.chat_summary_plan import plan_summary  # noqa: E402
from backend.ollama.token_accounting_service import (  # noqa: E402
    estimate_tokens_from_chars,
    reset_token_accounting,
)

SHORT = "Bait the lunge, then hit him twice."
LONG = "He also has a slam. Heal only after it."
FENCE = "`" * 3
QUESTION_LINE, ANSWER_LINE = "- You asked: Soul Master tips", f"  The answer was: {SHORT}"


def _chat(more: Optional[str], status: str = "done", part: str = "more") -> list[dict[str, Any]]:
    answer: dict[str, Any] = {"id": "a1", "role": "assistant", "text": SHORT}
    if more is not None:
        answer["more"] = {"part": part, "text": more, "status": status}
    return [{"id": "q1", "role": "user", "text": "Soul Master tips"}, answer]


class TheNextQuestionsMemory(unittest.TestCase):
    def setUp(self) -> None:
        reset_token_accounting()

    def test_both_parts_are_told_in_order_however_the_second_one_ended(self) -> None:
        for status in ("done", "stopped", "failed"):
            for part in ("more", "steps"):
                with self.subTest(status=status, part=part):
                    memory = build_chat_memory(_chat(LONG, status, part), 2000)
                    self.assertTrue(memory.text.endswith(f"{QUESTION_LINE}\n{ANSWER_LINE}\n  It went on: {LONG}"))
                    self.assertEqual((memory.turns_carried, memory.turns_left_out), (2, 0))

    def test_a_chat_without_one_is_told_as_before(self) -> None:
        self.assertEqual(build_memory_lines(_chat(None), 2000)[0], [QUESTION_LINE, ANSWER_LINE])

    def test_the_room_that_is_asked_for_counts_the_second_part(self) -> None:
        # The real way in: the budget first works out how much of the chat may be carried.
        _plan, memory = plan_and_build_chat_memory(
            system_content="rules", question="and the slam?", ask_mode="speed", think_effort="off", room_tokens=16384,
            chat_turns=[*_chat("x " * 300), {"id": "q2", "role": "user", "text": "and the slam?"}],
        )
        self.assertIn(SHORT, memory.text)
        self.assertIn("  It went on: x x", memory.text)
        self.assertEqual(memory.turns_left_out, 0)

    def test_what_a_cover_hides_in_the_second_part_stays_hidden(self) -> None:
        for end in (f"\n{FENCE}\nGood luck.", ""):  # a closed cover, and one a Stop cut open
            with self.subTest(end):
                memory = build_chat_memory(_chat(f"Go left.\n{FENCE}bonsai-spoiler\nHe is your father.{end}", "stopped"), 2000)
                self.assertNotIn("father", memory.text)
                self.assertIn(f"  It went on: Go left. {HIDDEN_NOTE_PLACEHOLDER}", memory.text)
                self.assertEqual(memory.hidden_notes_removed, 1)

    def test_both_parts_together_get_the_letters_of_one_answer(self) -> None:
        said = build_memory_lines(_chat("word " * 2000), 5000)[0][-1]
        self.assertTrue(said.startswith(f"{ANSWER_LINE}\n  It went on: word word"))
        letters = len(said) - len("  The answer was: ") - len("\n  It went on: ")
        self.assertLessEqual(letters, MAX_REMEMBERED_ANSWER_CHARS + 1)  # and the mark where it was cut
        self.assertGreater(letters, MAX_REMEMBERED_ANSWER_CHARS - 10)

    def test_an_answer_that_uses_them_up_goes_without_its_second_part(self) -> None:
        chat = _chat(LONG)
        for letters in (MAX_REMEMBERED_ANSWER_CHARS + 50, MAX_REMEMBERED_ANSWER_CHARS - 10):
            chat[1]["text"] = ("word " * 100)[:letters]
            self.assertNotIn("It went on", build_memory_lines(chat, 5000)[0][-1])

    def test_with_too_little_room_the_second_part_goes_and_the_answer_stays(self) -> None:
        room = sum(estimate_tokens_from_chars(len(line) + 1) for line in (QUESTION_LINE, ANSWER_LINE))
        lines, carried, left_out, *_rest = build_memory_lines(_chat(LONG), room)
        self.assertEqual((lines, carried, left_out), ([QUESTION_LINE, ANSWER_LINE], 2, 0))

    def test_only_the_questions_are_told_when_the_game_changed(self) -> None:
        self.assertNotIn(LONG, build_chat_memory(_chat(LONG), 2000, with_answers=False).text)


class TheSumUp(unittest.TestCase):
    def setUp(self) -> None:
        reset_token_accounting()

    def test_a_sum_up_reads_both_parts(self) -> None:
        chat = {"turns": [*_chat(LONG), *_chat(None) * 30]}
        plan = plan_summary(chat, memory_allowance_tokens=300, model_name="")
        self.assertTrue(plan.needed)
        self.assertIn(f"  It went on: {LONG}", "\n".join(build_memory_lines(plan.covered_turns, 10**9)[0]))

    def test_a_second_part_that_comes_after_the_sum_up_is_not_read_again(self) -> None:
        summary = {"text": "They asked about Soul Master.", "covers_through_turn_id": "a1"}
        memory = build_chat_memory([*_chat(LONG), {"id": "q2", "role": "user", "text": "and Hornet?"}], 2000, summary=summary)
        self.assertNotIn(LONG, memory.text)
        self.assertIn("They asked about Soul Master.", memory.text)


if __name__ == "__main__":
    unittest.main()
