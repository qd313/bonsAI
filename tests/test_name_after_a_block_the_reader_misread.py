"""A protected name after a hidden block of tildes in a list stays under a cover.

The back end sees no block open behind a bullet or a number, so it took such a cover's closing mark for the start of a
new box, where no name is covered. What follows the cover is now read again. That only adds covers: nothing moves, so
a later mark pairs up as it did, and nothing that was shut before is opened.
"""
import unittest

from backend.answer.response_verify import cover_named_spoilers
from backend.spoilers.tilde_cover_in_list import cover_below_tilde_covers_in_lists

F = "`" * 3
T = "~" * 3
NAMES = ["Hollow Knight"]
NAMED = "The Hollow Knight wakes."
COVERED = f"{F}bonsai-spoiler\n{NAMED}\n{F}"
COVER = f"1. {T}bonsai-spoiler\n   The boss is near.\n   {T}\n"


def both_ways(answer):
    """``answer`` as the finished answer and as the answer still being written."""
    return [cover_named_spoilers(answer, NAMES, hold_back_incomplete_trailing=live) for live in (False, True)]


class NameAfterATildeCoverInAList(unittest.TestCase):
    def test_covered_after_a_number_and_after_a_bullet(self):
        for lead, inside in (("1. ", "   "), ("- ", "  "), ("* ", "  ")):
            answer = f"{lead}{T}bonsai-spoiler\n{inside}The boss is near.\n{inside}{T}\n{NAMED}"
            for shown in both_ways(answer):
                with self.subTest(lead=lead, shown=shown):
                    self.assertTrue(shown.startswith(f"{lead}{T}bonsai-spoiler\n{inside}The boss is near."), shown)
                    self.assertIn(COVERED, shown)

    def test_covered_between_two_covers_and_in_front_of_a_later_code_box(self):
        for below in (COVER, f"\n{T}\ncode\n{T}"):
            for shown in both_ways(f"{COVER}{NAMED}\n{below}"):
                with self.subTest(below=below, shown=shown):
                    self.assertIn(f"{F}bonsai-spoiler\n{NAMED}", shown)

    def test_a_second_closing_mark_does_not_put_the_name_in_a_box(self):
        for second in (T, T + "~"):
            for shown in both_ways(f"{COVER}{second}\n{NAMED}"):
                with self.subTest(second=second, shown=shown):
                    self.assertIn(COVERED, shown)

    def test_a_tab_before_the_closing_mark_hides_nothing_more(self):
        answer = f"-\t{T}bonsai-spoiler\n\tHe dies.\n\t{T}\n\nTake the gold."
        self.assertEqual(both_ways(answer)[0], answer)

    def test_nothing_is_read_again_where_the_list_has_no_closed_cover(self):
        answers = (
            f"10. {T}bonsai-spoiler\n    The boss is near.\n    {T}\nTake the gold.",
            f"1. {T}bonsai-spoiler the boss {T}\n\nTake the gold.",
            f"> {T}bonsai-spoiler\n> The boss is near.\n> {T}\n\nTake the gold.",
        )
        for answer in answers:
            with self.subTest(answer=answer):
                self.assertEqual(cover_named_spoilers(answer, NAMES), answer)

    def test_what_stands_in_a_box_or_behind_a_list_that_ended_is_read_once(self):
        answers = (
            f"{F}\n1. {T}bonsai-spoiler\n   He dies.\n   {T}\n{F}",
            f"1. {T}bonsai-spoiler\nHe dies.\n   {T}\n{NAMED}",
        )
        for answer in answers:
            read = []
            cover_below_tilde_covers_in_lists(answer, lambda text: read.append(text) or text)
            self.assertEqual(read, [answer])


class ACodeBoxClosedTooFarIn(unittest.TestCase):
    def test_a_box_glued_to_a_sentence_is_left_open_as_before(self):
        # Closed, the box would show its names in view; left open below a cover, the screen keeps it shut.
        answer = f"{NAMED} The order: {F}\n    Hollow Knight\n    Hornet\n    {F}"
        shown = cover_named_spoilers(answer, NAMES)
        self.assertNotEqual(shown.rstrip().split("\n")[-1].strip(), F, shown)


if __name__ == "__main__":
    unittest.main()
