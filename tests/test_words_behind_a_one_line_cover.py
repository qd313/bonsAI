"""Title: Words behind a cover written on one line stay out of it when the answer is done

Purpose: "Look: ```bonsai-spoiler She falls.``` Then heal." is read rightly while it is written, and at the finish the
rest of the answer slid under the cover. These cases go through the whole answer call, the way the Deck gets them.
Used for: finished_cover_ends.py, which writes the line break the AI left out, so every reader agrees.
Solves: Plain words that the person had already read were hidden the moment the answer was done.
Does not: Draw the answer (src/features/spoilers/coversBesideBrokenMarks.test.tsx draws the same answers).

How it works: the good shapes come from tests/contracts/covers-beside-broken-marks.json and must be saved as written
there. The unclear ones must keep the words behind the mark hidden, as before.
"""

import json
import unittest
from pathlib import Path

from fake_ollama_stream import ask_with_fake_pieces

from backend.answer.response_verify import _fence_opener_is_spoiler, _split_fenced_segments
from backend.spoilers.fence_marks_on_own_line import move_midline_fence_openers_to_line_start

CONTRACT = json.loads(
    (Path(__file__).parent / "contracts" / "covers-beside-broken-marks.json").read_text(encoding="utf-8")
)
F = "`" * 3
HIDDEN = "She falls."
SHUT = f"{F}bonsai-spoiler {HIDDEN}{F}"
# The end of the cover cannot be told: the words after it stay hidden.
UNCLEAR = [
    ("code in ticks inside the cover", f"Look: {F}bonsai-spoiler Use {F}noclip{F}, since {HIDDEN}{F} Then heal."),
    ("no whole sentence beside the mark", f"Look: {SHUT} and then heal."),
    ("no full stop beside the mark", f"Look: {SHUT} Then heal"),
    ("no space beside the mark", f"Look: {SHUT}Then heal."),
    ("a shorter mark than the cover's", f"Look: ````bonsai-spoiler {HIDDEN}{F} Then heal."),
    # The screen opens a cover by the name asked about up to the first three backticks. The rest of a longer mark
    # then starts a code box, and the next cover's words stood in it in view.
    ("a longer mark than the cover's", f"Look: {F}bonsai-spoiler {HIDDEN}{F}{F} Then heal."),
    ("a longer mark, another cover below", f"{F}bonsai-spoiler Grimthak falls.{F}{F} Then heal.\n\n{F}bonsai-spoiler\nHe dies.\n{F}"),
    ("a mark alone further down may be the end", f"Look: {SHUT} Then heal.\n\nMore.\n{F}\nRest."),
    ("a cover with no words yet", f"Look: {F}bonsai-spoiler {F} Then heal.\nHe dies."),
]


# What a reader got out of a cover. Something other than plain words or a whole, tidy hidden part follows the mark
# with a sentence beside it, so the answer is saved as it was before words were let out: the rest stays hidden.
SECRET = "The boss is your father."
NOT_PLAIN = [
    ("a closing tag below", f"{SHUT} {SECRET}\n</bonsai-spoiler>"),
    ("code in ticks in the next cover", f"{SHUT} Heal.\n\n{F}bonsai-spoiler `noclip` {SECRET}{F}"),
    ("a block of tildes below", f"{SHUT} Heal.\n\n~~~\n{SECRET}\n~~~"),
    ("a mark that ends no cover", f"{SHUT} Go on.\n{SECRET}\n{F}\n\n{F}bonsai-spoiler He falls.{F} Then rest."),
    ("a code box below", f"{SHUT} Heal.\n\n{F}ini\n{SECRET}\n{F}"),
    ("a short tag below", f"{SHUT} {SECRET}\n[[spoiler]]Rest.[[/spoiler]]"),
    ("a tab before a line", f"{SHUT} {SECRET}\n\tRest."),
    ("a line far in", f"{SHUT} {SECRET}\n\n    Rest."),
    ("a cover never closed", f"{SHUT} {SECRET}\n\n{F}bonsai-spoiler\nHe dies."),
    ("inside a table", f"| {SHUT} {SECRET} | Rest. |\n|---|---|"),
    ("behind a code box", f"{F}\nls\n{F}\n{SHUT} {SECRET}"),
]


def _outside_covers(said: str) -> str:
    """The words of ``said`` that stand in no cover, read with every mark on a line of its own, as the screen reads."""
    read = move_midline_fence_openers_to_line_start(said, answer_is_whole=True) + "\n"
    return "".join(c for kind, c in _split_fenced_segments(read) if kind == "text" or not _fence_opener_is_spoiler(c))


class WordsBehindAOneLineCover(unittest.TestCase):
    def test_the_finished_answer_keeps_them_out_of_the_cover(self) -> None:
        for case in [*CONTRACT["words_behind_a_one_line_cover"], *CONTRACT["words_behind_two_covers_on_one_line"]["cases"]]:
            with self.subTest(case["name"]):
                said = ask_with_fake_pieces(case["written"])["response"]
                self.assertEqual(said, case["finished"])
                self.assertNotIn("The boss", _outside_covers(said), said)

    def test_what_is_unclear_stays_hidden(self) -> None:
        for name, written in UNCLEAR:
            with self.subTest(name):
                said = ask_with_fake_pieces(written)["response"]
                for words in ("Then heal", "then heal"):
                    self.assertNotIn(words, _outside_covers(said), said)

    def test_anything_but_plain_words_and_tidy_hidden_parts_leaves_the_answer_as_it_was(self) -> None:
        for name, written in NOT_PLAIN:
            with self.subTest(name):
                said = ask_with_fake_pieces(written)["response"]
                self.assertNotIn("your father", _outside_covers(said), said)

    def test_a_hidden_part_that_starts_with_code_in_ticks_is_a_cover(self) -> None:
        """Read as code in a sentence it was no cover, and its words stood in view."""
        for written in (f"{F}bonsai-spoiler `noclip` {SECRET}{F}", f"Go. {F}bonsai-spoiler `noclip` {SECRET}{F}\nRest."):
            with self.subTest(written=written):
                self.assertNotIn("your father", _outside_covers(written))

    def test_below_a_hidden_part_left_open_such_a_part_is_not_opened_out(self) -> None:
        """Given lines of its own, its end mark would end the part above it and show what stands below."""
        seven = "`" * 7
        code_first = f"{seven}bonsai-spoiler `noclip` He falls.{seven}"
        for above in (f"{F}bonsai-spoiler\nShe falls.", f"{SHUT} and then heal."):
            written = f"{above}\n\n{code_first}\n\n{SECRET}"
            with self.subTest(written=written):
                read = move_midline_fence_openers_to_line_start(written, answer_is_whole=True)
                self.assertIn("bonsai-spoiler `noclip` He falls.", read)

    def test_a_cover_about_something_else_below_is_still_followed(self) -> None:
        written = f"Look: {SHUT} Then heal. {F}bonsai-spoiler He dies\nat the end.\n{F}\nRest here."
        said = ask_with_fake_pieces(written)["response"]
        for words in ("He dies", "at the end"):
            self.assertNotIn(words, _outside_covers(said), said)
        for words in ("Then heal.", "Rest here."):
            self.assertIn(words, _outside_covers(said), said)

    def test_a_sentence_on_a_closing_line_may_hold_a_one_line_cover(self) -> None:
        written = f"{F}bonsai-spoiler\n{HIDDEN}\n{F} Then heal. {F}bonsai-spoiler He dies.{F} Then rest."
        said = ask_with_fake_pieces(written)["response"]
        for words in (HIDDEN, "He dies"):
            self.assertNotIn(words, _outside_covers(said), said)
        for words in ("Then heal.", "Then rest."):
            self.assertIn(words, _outside_covers(said), said)


if __name__ == "__main__":
    unittest.main()
