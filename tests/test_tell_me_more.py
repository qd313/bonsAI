"""What the AI is told when a person presses "Tell me more" under a Quick answer.

The press sends the same question again on Auto (src/features/answer/transcript/tellMeMore.ts). The answer
must get longer, and a small model copies an answer it is shown, so neither the short answer nor another
Quick answer of the chat may go along. Run through the whole Ask, as the screen sends it.
"""

from __future__ import annotations

import unittest
from typing import Any

from whole_ask_support import WholeAskHarness

SHORT = "Badges are your build, and each one needs badge points to wear."
OTHER = "Jump over the shockwave and hit him while he rests."
LONG = "A level gives you the choice of heart, flower or badge points."
HOW = "How do badges work?"


class TellMeMoreTests(WholeAskHarness):
    async def quick_then(self, question: str, *, again: str = "", control: str = "auto", before: str = "") -> str:
        """Everything the second question sent, after `question` was answered with SHORT on Quick."""
        chat = self.new_chat()
        if before:
            self.answer = OTHER
            await self.ask(before, chat=chat, answer_control="quick")
        self.answer = SHORT
        first = await self.ask(question, chat=chat, answer_control="quick")
        self.assertEqual(first["done"]["answer_plan"]["length"], "glance")
        self.answer = LONG
        got = await self.ask(again or question, chat=chat, answer_control=control)
        self.assertEqual(got["done"]["response"].strip(), LONG)
        self.assertEqual([a["answer_plan"]["control"] for a in self.saved_answers(chat)][-2:], ["quick", control])
        return "\n".join(str(m["content"]) for m in got["request"]["messages"])

    async def test_the_short_answer_does_not_go_along_and_the_longer_one_is_asked_for(self) -> None:
        # The second one holds "more" and the third is two words: the rule for an ordinary repeat keeps those.
        for question in (HOW, "How do I get more badge points?", "Any tips?"):
            with self.subTest(question=question):
                sent = await self.quick_then(question)
                self.assertNotIn(SHORT, sent)
                self.assertNotIn("QUICK ANSWER (", sent)

    async def test_another_quick_answer_is_no_example_but_its_question_is_still_told(self) -> None:
        sent = await self.quick_then(HOW, before="How do I pass the first gate?")
        self.assertNotIn(OTHER, sent)
        self.assertIn("How do I pass the first gate?", sent)

    async def test_a_question_that_leans_on_what_was_said_keeps_it(self) -> None:
        sent = await self.quick_then("What else can I try?", before="How do I pass the first gate?")
        self.assertNotIn(SHORT, sent)
        self.assertIn(OTHER, sent)

    async def test_everything_else_keeps_the_quick_answers_before_it(self) -> None:
        self.assertIn(SHORT, await self.quick_then(HOW, again="And how do I get the points for them?"))
        self.assertIn(SHORT, await self.quick_then("What else can I try?", control="quick"))

    async def test_a_second_press_would_not_be_told_the_longer_answer_either(self) -> None:
        chat = self.new_chat()
        for control, words in (("quick", SHORT), ("auto", LONG)):
            self.answer = words
            await self.ask(HOW, chat=chat, answer_control=control)
        got: dict[str, Any] = await self.ask(HOW, chat=chat, answer_control="auto")
        told = "\n".join(str(m["content"]) for m in got["request"]["messages"])
        self.assertNotIn(SHORT, told)
        self.assertNotIn(LONG, told)


if __name__ == "__main__":
    unittest.main()
