"""Title: Words after a broken status mark show while the answer is still being written

Purpose: Replay answers with a broken status mark in them one character at a time, the way they
stream in, and check every single step: the words after a mark that can no longer become a real one
are shown at once, and no step ever shows part of a mark or a hidden word without its cover.
Used for: plan 114, lane SM (the bubble stayed blank until the whole answer had been written).
Solves: Letting words out sooner is only safe if it is safe on every frame, not only on the last one.
Does not: Test the finished answer (tests/test_answer_keeps_prose_around_broken_tags.py does) or Stop
(tests/test_stop_keeps_prose_around_broken_tags.py).

How it works: `RELEASED` holds the forms whose words are let through, `HELD` the ones that still wait for
the end, `CORRECT` answers with well-formed marks only. "As before" means the same code with the new step
switched off (`_as_before`), so a held form or a correct mark is compared with the old behaviour on every
frame. `_screen()` runs the real answer call with a fake stream, one letter per flush.
"""

import re
import unittest
from unittest.mock import patch

from backend.answer.bonsai_stream_tags import extract_bonsai_status, extract_final_bonsai_status
from backend.answer.response_verify import cover_named_spoilers
from backend.chats.chat_memory_service import strip_fenced_blocks
from fake_ollama_stream import ask_with_fake_pieces

PROSE = "Hit the weak point on the head twice.\nThen back off < 5 steps and heal."
B, T = "`" * 3, "~" * 3
_STEP = "backend.answer.bonsai_stream_tags._let_words_after_ruled_out_marks_through"

# (the broken mark's own line, without its line break; the last two end in a wrong closing tag)
RULED_OUT_LINES = (
    "<bons you're asking about the mantis lords",
    "<bons you're asking about the mantis lords>",
    "<bonsai-stat Checking the mantis lords",
    "<bonsai-stat>Checking the mantis lords",
    "<bonsai-st>",
    "<bonsai-statu Checking> the mantis lords",
    "<BONSAI-STATUS Checking the mantis lords",
    "<bonsai-status>Checking the mantis lords</status>",
    "<bonsai-status>Checking the mantis lords</bonsai-stat>",
)
# What may follow such a line. "father" and "blind" are the hidden words.
AFTER = (
    PROSE,
    f"{B}bonsai-spoiler\nThe boss is your father.\n{B}\n{PROSE}",
    f"{T}bonsai-spoiler\nThe boss is your father.\n{T}\n{PROSE}",
    f"Careful now. {B}bonsai-spoiler\nThe boss is your father\nand he is blind.\n{B}\n{PROSE}",
    f'{PROSE}\n{B}bonsai-strategy-branches\n{{"question": "Where are you?"}}\n{B}',
)
RELEASED = [f"{lead}{line}\n{after}" for lead in ("", "Hi there.\n") for line in RULED_OUT_LINES for after in AFTER]

HELD = (
    # A correct opener: its closing tag may still come, lines later, and take the words with it.
    "<bonsai-status>Checking the mantis lords\n" + PROSE,
    # A wrong closing tag two lines down, or further away than a status is long, or with a cover in between.
    "<bonsai-status>Checking\nthe mantis\nlords</status>\n" + PROSE,
    "<bonsai-status>Checking\n" + "the mantis lords " * 15 + "</status>\n" + PROSE,
    f"<bonsai-status>Checking {B}bonsai-spoiler\nthe boss</status> is your father\nand he is blind\n{B}\n{PROSE}",
    f"<bonsai-status>Checking\n{T}bonsai-spoiler the boss</status> is your father\nand he is blind\n{T}\n{PROSE}",
    "<bonsai-status>Checking\nthe spoiler where he is your father</status>\n" + PROSE,
    "<bonsai-status>Checking\nthe <b>lords</status>\n" + PROSE,
    "<bonsai-status>Checking " + "the mantis lords " * 15 + "</status>\n" + PROSE,
    f"<bonsai-status>Checking {B}bonsai-spoiler the boss</status> is your father\nand he is blind\n{B}\n{PROSE}",
    "<bonsai-status>Checking\nthe ending where he is your father</bonsai-status>\n" + PROSE,
    # The name breaks off at the end of its line, so the rest of the mark may be on the next one.
    "<bons\nai-status>Checking</bonsai-status>\n" + PROSE,
    "<bonsai-stat\nus>Checking</bonsai-status>\n" + PROSE,
    "<bonsai-status\n>Checking</bonsai-status>\n" + PROSE,
    # Marks that are not a status at all, or may not be one.
    PROSE + "\n<bonsai-spy-lies>\nHe is your father\n</bonsai-spy-lies>",
    "<bonsai-spoiler>\nThe boss is your father\n</bonsai-spoiler>\n" + PROSE,
    "<bonsai-s>\nThe boss is your father\n</bonsai-s>\n" + PROSE,
    "<bons spoiler\nThe boss is your father\n" + PROSE,
    # A second mark on the line.
    "<bons asking <bonsai-spy-lies>\nHe is your father\n</bonsai-spy-lies>",
    "<bons asking</status>\n" + PROSE,
    # A cover or a choice block on the mark's line, or a block still open around it.
    f"<bons asking {B}bonsai-spoiler\nThe boss is your father\n{B}\n{PROSE}",
    f"<bons asking {T}bonsai-spoiler the boss -> your father\nand he is blind\n{T}\n{PROSE}",
    f"<bonsai-stat Checking {B}bonsai-spoiler the boss is your father{B}\n{PROSE}",
    f"{B}<bons asking bonsai-spoiler\nThe boss is your father\n{B}\n{PROSE}",
    f"<bons asking ``\n`bonsai-spoiler\nThe boss is your father\n{B}\n{PROSE}",
    f"{B}bonsai-spoiler\nThe boss\n<bons asking about\nis your father\n{B}\n{PROSE}",
    # Longer than a status can be: at the end only the mark goes and these words stay.
    "<bons " + "hit the weak point and back off " * 9 + "\n" + PROSE,
)

CORRECT = (
    "<bonsai-status>Checking the mantis lords</bonsai-status>\n" + PROSE,
    "<bonsai-status>Checking\nthe mantis lords</bonsai-status>" + PROSE,
    "Hi\n<bonsai-status>One</bonsai-status>\n\nBody\n<bonsai-status>Two\nlines</bonsai-status>\n" + PROSE,
    f"<bonsai-status>Checking</bonsai-status>\n{B}bonsai-spoiler\nThe boss is your father.\n{B}\n{PROSE}",
    "No mark at all, </b> and </status> in it.\n" + PROSE,
)


# A right opening tag whose wrong closing tag stands on the next line: (both lines, what the answer starts with).
NEXT_LINE = (
    ("<bonsai-status>Checking\nthe mantis lords</status>", "the mantis lords"),
    ("<bonsai-status>Checking\nthe mantis lords</bonsai-stat>", "the mantis lords"),
    ("<bonsai-status>Checking\nthe mantis lords</bonsai-stauts>", "the mantis lords"),
    ("<bonsai-status>\nThe mantis lords</bonsai>", "The mantis lords"),
    ("<bons you're asking\nabout the lords</bonsai-stat>", "about the lords"),
)

# Five made-up answers in which the two newer steps showed a hidden word a moment sooner than before. The second text
# is what the screen was handed before those steps existed: with a cover in the text it must be exactly that again.
COVERED_AS_BEFORE = (
    (f"</bonsai-spy-lies> \n{B}bonsai-spoiler\nSECRET one\n{B}\n</bonsai_status>\nb",) * 2,
    (f"  {B}bonsai-spoiler\n  SECRET one\n  {B}\n<bonsai-status>the mantis lords\n</bonsai-statuss> {T}bonsai-spoiler\nSECRET",
     f"{B}bonsai-spoiler\n  SECRET one\n  {B}"),
    (f"````bonsai-spoiler\nSECRET one\n````\n> {B}bonsai-spoiler\n> SECRET one</bonsai-stats>\n> {B}\n"
     f"<bonsai-status>Checking the lords\n</bonsai-stat>\ncode=1 {T}bonsai-spoiler\nSECRET",
     f"````bonsai-spoiler\nSECRET one\n````\n> {B}bonsai-spoiler\n> SECRET one</bonsai-stats>\n> {B}"),
    (f"</stats>\n> {B}bonsai-spoiler\n</bonsai-stauts>\n> SECRET one\n> {B} <bonsai-status></bonsai-stauts>\n"
     f"- {B}bonsai-spoiler\n  SECRET one\n  {B}\n</bons>\n>",
     f"</stats>\n> {B}bonsai-spoiler\n</bonsai-stauts>\n> SECRET one\n> {B} \n- {B}bonsai-spoiler\n  SECRET one\n  {B}\n</bons>\n>"),
    (f"- \n{B}bonsai-spoiler\nSECRET one\n{B}</bonsai-spoiler>{B}bonsai-spoiler{B}bonsai-spoiler\nSECRET one\n"
     f"</bonsai-stat>\nSECRET two\n{B}\n</bonsai ",
     f"- \n{B}bonsai-spoiler\nSECRET one\n{B}</bonsai-spoiler>{B}bonsai-spoiler{B}bonsai-spoiler\nSECRET one\n"
     f"</bonsai-stat>\nSECRET two\n{B}\n</bonsai"),
)
_COVER_BEGUN_RE = re.compile(r"\x60{3}|~{3}|spoiler")

MISSPELLED_CLOSER_FIRST = "Checking the lords</bonsai-stat>\nHit the head.\n<bons you're asking\nThen heal."


def _frames(answer: str) -> list[str]:
    return [extract_bonsai_status(answer[:end])[1] for end in range(1, len(answer) + 1)]


def _as_before(answer: str) -> list[tuple]:
    with patch(_STEP, side_effect=lambda raw: raw):
        return [extract_bonsai_status(answer[:end]) for end in range(1, len(answer) + 1)]


def _problems(shown: str) -> list[str]:
    """What no frame may show: any part of a status mark, or a hidden word outside its cover."""
    found = []
    shown = shown.removesuffix("back off <")  # PROSE's own "<", a real character once a space follows it
    if re.search(r"</?bons|</?status|</s?\Z|<\Z", shown, re.IGNORECASE) or "ai-stat" in shown.replace(" ", ""):
        found.append("part of a mark")
    for word in ("Checking", "asking", "mantis"):
        if word in shown:
            found.append("the words of the status")
    outside = strip_fenced_blocks(shown)[0]
    if "father" in outside or "blind" in outside:
        found.append("a hidden word without its cover")
    return found


def _words(text: str) -> list[str]:
    """The words of ``text``, marks left out; a mark's own letters are not words."""
    return re.findall(r"\w+", re.sub(r"</?\w[\w-]*>?", " ", text))


def _screen(*pieces: str) -> list[str]:
    """Every text the screen is handed while the answer streams, one letter per flush, the last one left out."""
    seen: list[str] = []
    with patch("backend.ask.ollama_chat_stream.OLLAMA_DELTA_PARSE_INTERVAL_S", 0):
        ask_with_fake_pieces(
            *pieces, chunk=1, on_delta=lambda text, done, *_a, **_k: None if done else seen.append(text)
        )
    return [cover_named_spoilers(text, ["Hollow Knight"], hold_back_incomplete_trailing=True) for text in seen]


class WordsAfterARuledOutMarkShowWhileStreaming(unittest.TestCase):
    def test_the_screen_gets_the_words_long_before_the_answer_ends(self) -> None:
        for line in RULED_OUT_LINES:
            with self.subTest(line):
                seen = _screen(f"{line}\n{PROSE}")
                first = next((i for i, text in enumerate(seen) if text), len(seen))
                self.assertLessEqual(first, len(line) + 2)
                self.assertIn(PROSE.split("\n")[0], seen[len(line) + 1 + len(PROSE.split("\n")[0])])

    def test_no_text_the_screen_gets_holds_part_of_a_mark_or_an_uncovered_word(self) -> None:
        for answer in (*RELEASED, *HELD):
            for shown in _screen(answer):
                self.assertEqual(_problems(shown), [], (answer, shown))

    def test_every_frame_after_the_mark_is_the_frame_of_the_same_answer_without_it(self) -> None:
        # So everything after the mark, covers included, is treated exactly as in an ordinary answer.
        for line in RULED_OUT_LINES:
            for after in AFTER:
                with self.subTest(line=line, after=after):
                    self.assertEqual(_frames(f"{line}\n{after}")[: len(line)], [""] * len(line))
                    self.assertEqual(_frames(f"{line}\n{after}")[len(line) + 1 :], _frames(after))

    def test_the_text_only_grows_and_ends_as_the_finished_answer(self) -> None:
        for answer in RELEASED:
            frames = _frames(answer)
            for before, now in zip(frames, frames[1:]):
                self.assertTrue(now.startswith(before.removesuffix("<").rstrip()), (before, now))
            self.assertEqual(frames[-1], extract_final_bonsai_status(answer)[1])

    def test_a_closing_tag_on_a_later_line_never_shows(self) -> None:
        for close in ("</bonsai-status>", "</status>"):
            answer = f"<bons you're asking\nabout the lords{close}\n{PROSE}"
            for shown in _frames(answer):
                self.assertEqual(_problems(shown), [], shown)
            self.assertEqual(_frames(answer)[-1], f"about the lords\n{PROSE}")

    def test_a_wrong_closing_tag_on_the_next_line_lets_the_words_out_at_once(self) -> None:
        for head, first_words in NEXT_LINE:
            with self.subTest(head):
                seen = _screen(f"{head}\n{PROSE}")
                first = next((i for i, text in enumerate(seen) if text), len(seen))
                self.assertLessEqual(first, len(head) + 2)
                self.assertIn(first_words, seen[len(head) + 1])

    def test_and_what_the_screen_gets_then_is_what_the_finished_answer_holds(self) -> None:
        for head, first_words in NEXT_LINE:
            answer = f"{head}\n{PROSE}"
            with self.subTest(answer):
                finished = _words(extract_final_bonsai_status(answer)[1])
                self.assertEqual(finished[: len(first_words.split())], first_words.split())
                for shown in _screen(answer):
                    self.assertEqual([p for p in _problems(shown) if p != "the words of the status"], [], shown)
                    self.assertNotIn("Checking", shown)
                self.assertEqual(_frames(answer)[-1], extract_final_bonsai_status(answer)[1])
                # From the closing mark on, every frame is that of the same answer without the two marks.
                plain = f"{first_words}\n{PROSE}"
                self.assertEqual(_frames(answer)[len(head) - 1 :], _frames(plain)[len(first_words) - 1 :])

    def test_once_a_cover_is_begun_the_next_line_words_wait_as_before(self) -> None:
        for head, first_words in NEXT_LINE[:-1]:  # the ones with a right opening tag, which waited whole before
            for after in AFTER[1:]:
                answer = f"{head}\n{after}"
                with self.subTest(answer):
                    for shown in _frames(answer)[_COVER_BEGUN_RE.search(answer).end() - 1 :]:
                        self.assertEqual(shown, "")
                    finished = _words(extract_final_bonsai_status(answer)[1])
                    self.assertEqual(finished[: len(first_words.split())], first_words.split())

    def test_an_answer_with_a_cover_is_written_exactly_as_before(self) -> None:
        for answer, before in COVERED_AS_BEFORE:
            with self.subTest(answer):
                self.assertEqual(extract_bonsai_status(answer)[1], before)
        # The finished answer keeps the cure.
        self.assertNotIn("</bonsai_status>", extract_final_bonsai_status(COVERED_AS_BEFORE[0][0])[1])

    def test_a_correct_mark_begun_on_the_broken_marks_line_is_waited_for(self) -> None:
        start = "<bons asking <bonsai-status>Checking\nthe ending where he is your father</bonsai-status> more\n"
        frames = _frames(start + PROSE)
        self.assertEqual(frames[: len(start)], [""] * len(start))
        self.assertEqual(frames[len(start) :], _frames(PROSE))

    def test_words_before_the_mark_stay_when_an_earlier_closing_mark_is_misspelled(self) -> None:
        answer = MISSPELLED_CLOSER_FIRST
        for end in range(answer.index("<bons "), len(answer) + 1):
            self.assertIn("Hit the head.", extract_bonsai_status(answer[:end])[1], answer[:end])
        self.assertTrue(_frames(answer)[-1].endswith("Then heal."), _frames(answer)[-1])

    def test_a_letter_that_grows_when_lowered_does_not_uncover_a_closing_mark(self) -> None:
        # Python writes a capital dotted I as two characters in small letters.
        for shown in _frames(f"<bons you're asking\n{chr(0x130) * 6}</bonsai-stat>\n{PROSE}"):
            self.assertNotIn("</", shown)

    def test_a_closing_mark_before_the_broken_mark_never_stands_in_front_of_a_cover(self) -> None:
        # Left at the start of a line, the mark made the panel read the cover below it as plain text.
        cover = f"{B}bonsai-spoiler\nThe boss is your father\n{B}\n\nMore"
        for close in ("</bonsai-status>", "</status>"):
            for lead in (f"{close}<bons asking\n", f"Go left.\n{close}<bons asking\n", f"{close}\n"):
                for shown in _frames(lead + cover):
                    self.assertEqual(_problems(shown), [], (lead, shown))

    def test_a_mark_cut_off_by_the_end_of_a_part_waits_so_no_sentence_jumps_in_above(self) -> None:
        tail = ("The lords are fast.\nDodge left.", "And one more part.\nThen heal.")
        for first in ("<bons asking about", "Hi.\n<bonsai-stat asking", "<bonsai-status>Checking</bonsai-status> <bons asking",
                      "<bonsai-status>Checking</bonsai-status>\nHi.\n<bons asking about"):
            with self.subTest(first):
                for shown in _screen(first, *tail):
                    self.assertIn(shown.replace("Continuing\u2026", "").strip(), ("", "H", "Hi", "Hi."))

    def test_a_correct_mark_or_a_whole_line_at_the_end_of_a_part_changes_nothing(self) -> None:
        # A correct mark cut in two by the end of a part, and a broken one that begins with the next part.
        for first, second in (
            ("<bonsai-status>Che", "cking</bonsai-status>\nThe lords are fast.\nDodge left."),
            ("<bonsai-st", "atus>Checking</bonsai-status>\nThe lords are fast.\nDodge left."),
            ("<bonsai-status>Checking</bonsai-status>", "<bons asking\nThe lords are fast.\nDodge left."),
            ("<bons asking\n", "The lords are fast.\nDodge left."),
        ):
            with self.subTest(first=first, second=second):
                self.assertEqual(_screen(first, second)[-1], "The lords are fast.\nDodge left.")

    def test_every_word_shown_is_in_the_finished_answer_and_never_leaves(self) -> None:
        # The last word of a frame may still be growing, so it is only compared by its first letters.
        odd_closers = (MISSPELLED_CLOSER_FIRST, f"One.</status>\n<bons asking\nTwo.</bonsai-statu>\n<bons asking\n{PROSE}")
        # Without a cover: where one begins later, the words shown from the next line wait again (see above).
        next_line = [f"{head}\n{PROSE}" for head, _first in NEXT_LINE]
        samples = (*RELEASED, *HELD, *CORRECT, *odd_closers, *next_line)
        for answer in samples:
            finished = _words(extract_final_bonsai_status(answer)[1])
            before: list[str] = []
            for shown in _frames(answer):
                now = _words(shown)
                self.assertEqual(now[: max(0, len(before) - 1)], before[:-1], (answer, shown))
                self.assertTrue(not before or now[len(before) - 1 :][:1] and now[len(before) - 1].startswith(before[-1]),
                                (answer, before, shown))
                self.assertEqual(now[:-1], finished[: max(0, len(now) - 1)], (answer, shown))
                before = now

    def test_a_later_mark_hides_again_until_it_is_settled(self) -> None:
        answer = f"<bons asking\nOne.\n<bonsai-stat Checking\nTwo.\n<bonsai-status>Checking</bonsai-status>\nThree.\n<bonsai-status>Che"
        for shown in _frames(answer):
            self.assertEqual(_problems(shown), [], shown)
        self.assertEqual(re.sub(r"\n+", " ", _frames(answer)[-1]), "One. Two. Three.")

    def test_a_mark_at_a_joining_point_of_two_pieces(self) -> None:
        opened = f"Hi.\n{B}bonsai-spoiler\nThe boss is"
        for first, second in (
            ("Hi.\n<bons asking about", f"{B}bonsai-spoiler\nThe boss is your father\n{B}\n{PROSE}"),
            (opened, f"<bons asking about\n{B}bonsai-spoiler\nyour father\n{B}\n{PROSE}"),
            (f"Hi.\n{B}bons", f"<bons asking about\n{B}bonsai-spoiler\nyour father\n{B}\n{PROSE}"),
            ("Hi.\n<bonsai-sta", f"tus>Checking</bonsai-status>\n{PROSE}"),
        ):
            for shown in _screen(first, second):
                self.assertEqual(_problems(shown.replace("```bons\n", "")), [], (first, second, shown))


class WhatIsNotCertainStaysAsItWas(unittest.TestCase):
    def test_a_form_that_is_not_certain_is_hidden_on_every_frame_as_before(self) -> None:
        for answer in HELD:
            with self.subTest(answer):
                self.assertEqual([(None, f) for f in _frames(answer)], [(None, f) for _s, f in _as_before(answer)])

    def test_a_correct_mark_does_not_change_by_one_frame(self) -> None:
        for answer in CORRECT:
            with self.subTest(answer):
                now = [extract_bonsai_status(answer[:end]) for end in range(1, len(answer) + 1)]
                self.assertEqual(now, _as_before(answer))


if __name__ == "__main__":
    unittest.main()
