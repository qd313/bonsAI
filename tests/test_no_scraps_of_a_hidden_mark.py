"""Title: No scrap of a hidden mark stays in an answer, and its words show as soon as they can

Purpose: Ask the stand-in AI real Strategy questions whose answers hold a badly written status mark, one letter
at a time, and read every text the screen is handed: the words come as soon as the mark is over, no part of a
mark stays, and no covered word can be read.
Used for: plan 116 lane MK.
Solves: A status closed with the wrong mark kept the whole answer back until its end.
Does not: Try every spelling of a mark (tests/test_words_after_a_broken_mark_show_while_streaming.py does).

How it works: see tests/stand_in_ask_harness.py. The scripts named "mark-..." in scripts/deck/stand_in_ai.py are the
ones the Deck check runs. They run here too.
"""

from __future__ import annotations

import re
import unittest

from stand_in_ask_harness import StandInAsk, readable_outside_a_cover, reply, stand_in

from backend.ask.ollama_loading_line import AnswerWait, ModelCall

F = "`" * 3
FIRST = "Go left to the bridge, then cross it."
AFTER = "Then rest at the bench."
COVER = f"{F}bonsai-spoiler\nThe boss is your father.\n{F}"
WRONG_CLOSERS = ("</status>", "</bonsai-stat>", "</bonsai>")
MARK_SCRIPTS = [name for name in stand_in.READY if name.startswith("mark-")]


class _Checks(StandInAsk):
    def assert_clean(self, shown: str) -> None:
        """No part of a mark and no words of a status; the hidden words only inside their cover."""
        self.assertIsNone(re.search(r"</?bo|</?st|ai-st|Checking|asking|\x00", shown), repr(shown))
        self.assert_covered(shown)

    def assert_covered(self, shown: str) -> None:
        # The screen gives words on a cover's own line a line below it (expandOneLineSpoilerFences.ts); after
        # tildes it never shows them.
        drawn = re.sub(r"((?:`{3}|~{3})bonsai-spoiler)[ \t]+(?=[^\s`])", r"\1\n", shown)
        drawn = re.sub(r"(?<=[^\s`])(`{3})(?=\n|\Z)", r"\n\1", drawn)
        for hidden in ("father", "blind"):
            self.assertFalse(readable_outside_a_cover(drawn, hidden), repr(shown))

    def assert_every_frame_is_clean(self) -> None:
        self.assertGreater(len(self.frames), 20, "the screen was not handed the answer letter by letter")
        for frame in self.frames:
            self.assert_clean(frame)


class AStatusWithTheWrongClosingMark(_Checks, unittest.IsolatedAsyncioTestCase):
    async def test_the_words_come_while_the_answer_is_written_and_the_cover_stays_shut(self) -> None:
        for closer in WRONG_CLOSERS:
            with self.subTest(closer):
                self.frames.clear()
                words = f"<bonsai-status>Checking the mantis lords{closer}\n{FIRST}\n\n{COVER}\n\n{AFTER}"
                state = await self.ask([reply(words)], every_letter=True)

                self.assert_every_frame_is_clean()
                self.assertIn("Go", self.frames, "the first word waited for more of the answer")
                shown = self.shown(state)
                self.assert_clean(shown)
                for part in (FIRST, COVER, AFTER):
                    self.assertIn(part, shown)

    async def test_a_stop_keeps_the_words_and_the_cover(self) -> None:
        words = f"<bonsai-status>Checking the mantis lords</status>\n{FIRST}\n\n{COVER}\n\n{AFTER}"
        state = await self.ask([reply(words, then="stall")], stop=True)

        self.assertEqual(state.get("status"), "cancelled", state)
        self.assertEqual(self.shown(state), f"{FIRST}\n\n{COVER}\n\n{AFTER}")

    async def test_a_later_status_does_not_take_the_words_before_it_away(self) -> None:
        words = f"<bonsai-status>Checking one</status>\n{FIRST}\n<bonsai-status>Checking two</bonsai-status>\n{AFTER}"
        state = await self.ask([reply(words)], every_letter=True)

        self.assert_every_frame_is_clean()
        shown = self.shown(state)
        self.assertIn(FIRST, shown)
        self.assertIn(AFTER, shown)
        first_seen = next(i for i, frame in enumerate(self.frames) if FIRST in frame)
        for frame in self.frames[first_seen:]:
            self.assertIn(FIRST, frame)

    async def test_a_cover_opened_inside_the_status_is_never_lost_with_it(self) -> None:
        words = f"{FIRST}\n<bonsai-status>Checking {F}bonsai-spoiler the boss</status> is your father\nand blind\n{F}\n{AFTER}"
        state = await self.ask([reply(words)], every_letter=True)

        for frame in (*self.frames, self.shown(state)):
            self.assert_covered(frame)


    def test_the_wait_for_the_first_word_ends_with_the_mark(self) -> None:
        for status in ("Checking", ""):
            wait = AnswerWait(game=False)
            call = ModelCall(wait, "http://127.0.0.1:9", "m", None)
            mark = f"<bonsai-status>{status}</status>"
            for end in range(1, len(mark)):
                call.heard(False, [mark[:end]])
                self.assertIsNone(wait.first_ms, mark[:end])
            call.heard(False, [mark, "\n"])
            self.assertEqual(wait.first_ms is None, not status, "a status to show ends the wait, an empty one does not")
            call.heard(False, [mark, "\nG"])
            self.assertIsNotNone(wait.first_ms)


class AStatusThatIsNeverClosed(_Checks, unittest.IsolatedAsyncioTestCase):
    async def test_the_next_status_does_not_take_the_sentences_between_them(self) -> None:
        for second in ("<bonsai-status>Checking two</bonsai-status>", "<bonsai-stat>Checking two</bonsai-status>",
                       "<bonsai-status>Checking two</bonsai-status></bonsai-status>"):
            with self.subTest(second):
                self.frames.clear()
                words = f"<bonsai-status>Checking one\n{FIRST}\nThen heal.\n{second}\n{AFTER}"
                state = await self.ask([reply(words)], every_letter=True)

                self.assert_every_frame_is_clean()
                self.assertEqual(self.shown(state), f"{FIRST}\nThen heal.\n\n{AFTER}")

    async def test_a_closing_mark_inside_a_cover_does_not_take_the_covers_opening_mark(self) -> None:
        for fence in (F, "~" * 3):
            for start in ("<bonsai-status>Checking\n", "<bonsai-status>Checking ", "<bonsai-stat Checking "):
                # After a misspelled opening mark only a closing mark on the same line ever counted.
                gap = " " if start.startswith("<bonsai-stat ") else "\n"
                with self.subTest(fence=fence, start=start):
                    self.frames.clear()
                    words = f"{FIRST}\n{start}{fence}bonsai-spoiler{gap}The boss</bonsai-status> is your father\nand blind\n{fence}\n{AFTER}"
                    state = await self.ask([reply(words)], every_letter=True)

                    self.assert_every_frame_is_clean()
                    shown = self.shown(state)
                    self.assert_clean(shown)
                    for part in (FIRST, fence + "bonsai-spoiler", "is your father\nand blind", AFTER):
                        self.assertIn(part, shown)

    async def test_a_correct_status_over_one_or_two_lines_leaves_the_steps_as_they_are(self) -> None:
        steps = f'{F}bonsai-strategy-checklist\n{{"title":"Reach it","items":[{{"id":"1","label":"Take the lift"}},' \
                f'{{"id":"2","label":"Cross the bridge"}}]}}\n{F}'
        plain = await self.ask([reply(f"{FIRST}\n\n{steps}\n\n{AFTER}")])
        for status in ("Checking the lords", "Checking\nthe lords"):
            with self.subTest(status):
                words = f"<bonsai-status>{status}</bonsai-status>\n{FIRST}\n\n{steps}\n\n{AFTER}"
                state = await self.ask([reply(words)], every_letter=True)

                self.assertIn("Go", self.frames, "the first word waited for more of the answer")
                self.assertEqual(self.shown(state), plain["response"])
                self.assertEqual(state["strategy_checklist"]["items"], plain["strategy_checklist"]["items"])

    async def test_a_stop_in_the_second_line_of_a_status_leaves_no_half_status(self) -> None:
        for so_far in ("the mantis lo", "the mantis lords</bonsai-st"):
            with self.subTest(so_far):
                words = f"{FIRST}\n<bonsai-status>Checking\n{so_far}"
                state = await self.ask([reply(words, then="stall")], stop=True)

                self.assertEqual(state.get("status"), "cancelled", state)
                self.assertEqual(self.shown(state), FIRST)

    async def test_a_stop_keeps_a_sentence_after_an_unclosed_status(self) -> None:
        for sentence in ("Hit the weak po", "hit the weak point. Then he"):
            with self.subTest(sentence):
                state = await self.ask([reply(f"<bonsai-status>Checking the lords\n{sentence}", then="stall")], stop=True)

                self.assertEqual(self.shown(state), sentence)

    async def test_the_next_status_does_not_take_the_opening_mark_of_a_cut_cover(self) -> None:
        parts = [reply(f"{FIRST}\n<bonsai-status>Checking one\n{F}bonsai-spoiler\nThe boss is your", reason="length"),
                 reply(f"<bonsai-status>Checking two</bonsai-status>\nThe boss is your father and blind.\n{F}\n{AFTER}")]
        state = await self.ask(parts, every_letter=True)

        self.assert_every_frame_is_clean()
        shown = self.shown(state)
        self.assert_clean(shown)
        for part in (FIRST, F + "bonsai-spoiler", "father and blind", AFTER):
            self.assertIn(part, shown)


class AMarkThatLeftLettersBehind(_Checks, unittest.IsolatedAsyncioTestCase):
    async def test_a_half_typed_name_before_a_very_long_line_goes_whole(self) -> None:
        long_line = " ".join([FIRST] * 8)
        for name in ("<bonsai-stat", "<BONSAI-STAT", "<bonsai-", "<bonsa", "<bonsai-stsatus", "<bons"):
            with self.subTest(name):
                self.frames.clear()
                state = await self.ask([reply(f"{AFTER}\n{name} {long_line}\n\n{COVER}\n\n{AFTER}")], every_letter=True)

                self.assert_every_frame_is_clean()
                self.assertEqual(self.shown(state), f"{AFTER}\n {long_line}\n\n{COVER}\n\n{AFTER}")

    async def test_a_word_stuck_to_the_half_typed_name_stays(self) -> None:
        long_line = " ".join([FIRST] * 8)
        state = await self.ask([reply(f"<bonsai-stat{long_line}")])

        self.assertEqual(self.shown(state), long_line)


    async def test_a_turkish_capital_i_before_a_mark_does_not_shift_the_cut(self) -> None:
        # Python writes the capital I with a dot as two characters in small letters.
        first = chr(0x130) * 8 + "leri git."
        state = await self.ask([reply(f"{first}\n<bonsai-status>Checking</bonsai-status>\n{AFTER}")], every_letter=True)

        self.assert_every_frame_is_clean()
        self.assertIn(AFTER, self.shown(state))

    async def test_the_first_letters_of_a_mark_at_the_end_of_a_part_go(self) -> None:
        for cut in ("<bo", "<bon", "<BO"):
            with self.subTest(cut):
                self.frames.clear()
                parts = [reply(f"{FIRST}\n{cut}", reason="length"), reply(f"All is quiet now.\n\n{COVER}\n\n{AFTER}")]
                state = await self.ask(parts, every_letter=True)

                self.assert_every_frame_is_clean()
                self.assertEqual(self.shown(state), f"{FIRST}\nAll is quiet now.\n\n{COVER}\n\n{AFTER}")

    async def test_the_first_sign_of_a_mark_alone_on_the_last_line_of_a_part_goes(self) -> None:
        for cut in ("<", "<b"):
            with self.subTest(cut):
                self.frames.clear()
                parts = [reply(f"{FIRST}\n{cut}", reason="length"), reply(f"All is quiet now.\n\n{COVER}\n\n{AFTER}")]
                state = await self.ask(parts, every_letter=True)

                self.assert_every_frame_is_clean()
                self.assertFalse([frame for frame in self.frames if "<" in frame])
                self.assertEqual(self.shown(state), f"{FIRST}\nAll is quiet now.\n\n{COVER}\n\n{AFTER}")

    async def test_a_less_than_sign_at_the_end_of_a_part_stays(self) -> None:
        for first, second in ((f"{FIRST}\nHeal when health is <", " 20 percent."), (f"{FIRST}\n<", "20 percent: heal."),
                              (f"{FIRST}\n<", " 20 percent: heal."), (f"{FIRST}\nPress <", "Enter> to go on.")):
            with self.subTest(first=first, second=second):
                state = await self.ask([reply(first, reason="length"), reply(second)])

                self.assertEqual(self.shown(state), first + second)

    async def test_backticks_on_both_sides_of_the_letters_never_close_a_cover(self) -> None:
        # Two backticks, the letters, one backtick: joined, they would end the cover above "blind".
        parts = [reply(f"{FIRST}\n{F}bonsai-spoiler\nYour father ``<bo", reason="length"),
                 reply(f"`\nand he is blind.\n{F}\n{AFTER}")]
        state = await self.ask(parts, every_letter=True)

        for frame in (*self.frames, self.shown(state)):
            self.assert_covered(frame)


class TheScriptsOfTheDeckCheck(_Checks, unittest.IsolatedAsyncioTestCase):
    async def test_no_script_ever_shows_a_scrap_or_a_hidden_word(self) -> None:
        self.assertEqual(len(MARK_SCRIPTS), 16)
        for name in MARK_SCRIPTS:
            with self.subTest(name):
                self.frames.clear()
                script = stand_in.load_script(name)["chat"]
                state = await self.ask([{**r, "pause": 0} for r in script], every_letter=True)

                for frame in (*self.frames, self.shown(state)):
                    self.assert_clean(frame)


if __name__ == "__main__":
    unittest.main()
