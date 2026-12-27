"""Title: The plugin's own example status, copied by the AI, never stands at the top of an answer

Purpose: Ask real questions of the stand-in AI, which begins its answer with the very sentence the instructions
gave it as an example. The sentence is never on the screen, not for one letter, it is not in the finished or the
saved answer, and it is the line shown while the person waits.
Used for: plan 117 lane MK (seen on the Deck in two of five crash answers).
Solves: "Checking Hollow Knight about ..." stood in front of the answer.
Does not: Judge how often a real AI copies the sentence.

How it works: see tests/stand_in_ask_harness.py. The question of the harness has no game, so its example is
Checking your game about "how do i reach the city".
"""

from __future__ import annotations

import unittest

from stand_in_ask_harness import StandInAsk, readable_outside_a_cover, reply

from backend.answer.copied_status_example import CopiedStatusExample
from backend.ask.ollama_loading_line import AnswerWait, ModelCall
from backend.prompts.ollama_prompts import build_bonsai_status_stream_instruction

F = "`" * 3
COPY = 'Checking your game about "how do i reach the city"'
OWN = "<bonsai-status>Looking for the way in</bonsai-status>"
REST = f"Go left to the bridge.\n\n{F}bonsai-spoiler\nThe boss is your father.\n{F}\n\nThen rest."


class ACopiedExample(StandInAsk, unittest.IsolatedAsyncioTestCase):
    async def test_the_sentence_never_shows_and_the_words_after_it_start_at_once(self) -> None:
        for before, after in (
            (OWN + "\n", "\n\n"), (OWN + "\n", " "), ("", "\n\n"), ("", " "), ("", ".\n"), ("<bonsai-status>", "\n"),
            ("<bonsai-status>", " "), ("<bonsai-status>", "</bonsai-status>\n"), ("", "</bonsai-status>\n"),
        ):
            with self.subTest(before=before, after=after):
                self.frames.clear()
                state = await self.ask([reply(before + COPY + after + REST)], every_letter=True)

                self.assertEqual(self.shown(state), REST)
                self.assertIn("Go", self.frames, "the first words waited for more of the answer")
                for frame in self.frames:
                    self.assertTrue(REST.startswith(frame), repr(frame))
                    self.assertFalse(readable_outside_a_cover(frame, "father"), repr(frame))

    async def test_an_answer_that_only_starts_like_the_sentence_is_untouched(self) -> None:
        for words in (
            "Checking the shop first is a good idea.", "Checking", "Checking your game", COPY[:-1] + " is easy.",
            'Checking your game about "how do i reach the city gates" helps.', f"Go left.\n{COPY}\nThen rest.",
            f"{OWN}\nChecking your game files helps.", f"{COPY[:-1]}\n{F}bonsai-spoiler\nYour father.\n{F}".replace("\n", "", 1),
        ):
            with self.subTest(words):
                self.frames.clear()
                state = await self.ask([reply(words)], every_letter=True)

                self.assertEqual(self.shown(state), words.removeprefix(OWN + "\n"))

    async def test_a_stop_right_after_the_sentence_does_not_bring_it_back(self) -> None:
        state = await self.ask([reply(f"{OWN}\n{COPY}\n\nGo left to the br", then="stall")], stop=True)

        self.assertEqual(self.shown(state), "Go left to the br")


    async def test_a_stop_on_the_sentences_last_letter_shows_no_raw_mark(self) -> None:
        # The opening mark has been put in front by then, and its closing mark is still held back.
        for words in (COPY, f"{OWN}\n{COPY}", f"<bonsai-status>{COPY}"):
            with self.subTest(words):
                state = await self.ask([reply(words, then="stall")], stop=True)

                self.assertNotIn("<bonsai-status>", self.shown(state))
                self.assertNotIn("Checking", self.shown(state))

class ACopiedExampleAboveACover(StandInAsk, unittest.IsolatedAsyncioTestCase):
    async def test_a_page_tag_behind_the_sentence_hands_over_the_case_the_screen_draws(self) -> None:
        """src/features/spoilers/pageTagAboveCover.test.tsx draws ``HANDED``: the tag may not take the cover along."""
        cover = f"1. {F}bonsai-spoiler\n   Your father.\n   {F}"
        state = await self.ask([reply(f"<bonsai-status>{COPY} </stats>\n{cover}")], every_letter=True)
        shown = self.shown(state)
        self.assertEqual(shown, f"</stats>\n{cover}")


class TheSentenceItself(unittest.TestCase):
    def _fed(self, answer: str, question: str, game: str = "Hollow Knight", **more) -> str:
        sheet = build_bonsai_status_stream_instruction(game, "expert", question_snippet=question, **more)
        opening = CopiedStatusExample([{"role": "system", "content": "Before.\n" + sheet}], first_piece=True)
        return "".join([*map(opening.feed, answer), opening.rest()])

    def test_any_quotes_or_none_count(self) -> None:
        for left, right in ('""', "\u201c\u201d", "\u00ab\u00bb", "''"):
            copy = f"Checking Hollow Knight about {left}Why did it crash?{right}"
            self.assertEqual(self._fed(copy + " Go.", "Why did it crash?"), f"<bonsai-status>{copy}</bonsai-status> Go.")
        copy = "Checking Hollow Knight about Why did it crash?"
        self.assertEqual(self._fed(copy + "\nGo.", "Why did it crash?"), f"<bonsai-status>{copy}</bonsai-status>\nGo.")

    def test_quotes_in_the_question_and_a_picture(self) -> None:
        question = "Where's the \"Broken Vessel\" (map [2])"
        copy = f'Reviewing your Hollow Knight screenshot about "{question}"'
        got = self._fed(copy + "\nGo.", question, has_images=True)
        self.assertEqual(got, f"<bonsai-status>{copy}</bonsai-status>\nGo.")

    def test_a_sheet_with_no_question_or_a_later_piece_changes_nothing(self) -> None:
        self.assertEqual(self._fed("Checking Hollow Knight\nGo.", ""), "Checking Hollow Knight\nGo.")
        later = CopiedStatusExample([{"role": "system", "content": f"Example: <bonsai-status>{COPY}</bonsai-status>"}], first_piece=False)
        self.assertEqual(later.feed(COPY + "\n"), COPY + "\n")

    def test_the_wait_ends_when_the_sentence_is_over(self) -> None:
        opening = CopiedStatusExample([{"role": "system", "content": f"Example: <bonsai-status>{COPY}</bonsai-status>"}], first_piece=True)
        wait, so_far = AnswerWait(game=False), []
        call = ModelCall(wait, "http://127.0.0.1:9", "m")
        for letter in COPY:
            so_far.append(opening.feed(letter))
            call.heard(False, so_far)
            self.assertIsNone(wait.first_ms)
        so_far.append(opening.feed("\n"))
        call.heard(False, so_far)
        self.assertIsNotNone(wait.first_ms)


if __name__ == "__main__":
    unittest.main()
