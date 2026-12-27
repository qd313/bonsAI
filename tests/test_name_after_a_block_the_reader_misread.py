"""A protected name after a block the back end misread stays under a cover.

Two shapes left the name in plain view: a cover of tildes behind a bullet or a number (the back end read its closing
mark as the start of a new box), and a code box closed by a mark four blanks in (the mark was thrown away, so the box
never closed and the name stood inside it). No name is covered inside a box, and a code box shows its words.
"""
import unittest

from backend.answer.response_verify import cover_named_spoilers

F = "`" * 3
T = "~" * 3
NAMES = ["Hollow Knight"]
NAMED = "The Hollow Knight wakes."
COVERED = f"{F}bonsai-spoiler\n{NAMED}\n{F}"


class NameAfterATildeCoverInAList(unittest.TestCase):
    def test_covered_after_a_number_and_after_a_bullet(self):
        for lead, inside in (("1. ", "   "), ("- ", "  "), ("* - ", "  ")):
            answer = f"{lead}{T}bonsai-spoiler\n{inside}The boss is near.\n{inside}{T}\n{NAMED}"
            for live in (False, True):
                with self.subTest(lead=lead, live=live):
                    shown = cover_named_spoilers(answer, NAMES, hold_back_incomplete_trailing=live)
                    self.assertIn(COVERED, shown)

    def test_the_tilde_cover_keeps_its_own_words(self):
        answer = f"1. {T}bonsai-spoiler\n   The boss is near.\n   {T}\n{NAMED}"
        shown = cover_named_spoilers(answer, NAMES)
        self.assertIn(f"{T}bonsai-spoiler\n   The boss is near.\n   {T}", shown)

    def test_a_closing_mark_four_blanks_in_leaves_the_opening_one_where_it_is(self):
        # Read right already: moved to its own line, this cover would never close and would hide the whole rest.
        answer = f"10. {T}bonsai-spoiler\n    The boss is near.\n    {T}\n- Hollow Knight: down smash"
        shown = cover_named_spoilers(answer, NAMES)
        self.assertTrue(shown.startswith(f"10. {T}bonsai-spoiler\n"), shown)
        self.assertIn(f"{F}bonsai-spoiler\n- Hollow Knight: down smash\n{F}", shown)

    def test_a_tilde_cover_written_on_one_line_stays_in_its_list_item(self):
        # On its own line it would never close, and the words after the list would be hidden with it.
        answer = f"1. {T}bonsai-spoiler the boss {T}\n\nLook by the stairs.\n{NAMED}"
        shown = cover_named_spoilers(answer, NAMES)
        self.assertTrue(shown.startswith(f"1. {T}bonsai-spoiler the boss {T}\n"), shown)

    def test_a_quote_keeps_its_mark_where_it_is(self):
        answer = f"> {T}bonsai-spoiler\n> The boss is near.\n> {T}\n\n{NAMED}"
        self.assertIn(f"> {T}bonsai-spoiler\n> The boss is near.", cover_named_spoilers(answer, NAMES))


class NameAfterACodeBoxClosedTooFarIn(unittest.TestCase):
    def test_covered_in_the_finished_answer(self):
        for body in ("run it", "    run it"):
            with self.subTest(body=body):
                answer = f"{F}bash\n{body}\n    {F}\n\n{NAMED}"
                self.assertIn(COVERED, cover_named_spoilers(answer, NAMES))

    def test_a_later_mark_still_closes_the_box_as_before(self):
        answer = f"{F}bash\nrun it\n    {F}\nmore\n{F}\n\n{NAMED}"
        shown = cover_named_spoilers(answer, NAMES)
        self.assertIn(COVERED, shown)
        self.assertIn(f"{F}bash\nrun it\n    \nmore\n{F}", shown)

    def test_a_cover_is_never_ended_by_such_a_mark(self):
        answer = f"{F}bonsai-spoiler\nPress A.\n    {F}\n\n{NAMED}"
        shown = cover_named_spoilers(answer, NAMES)
        self.assertNotIn(f"    \n{F}\n\n{NAMED}", shown)
        self.assertTrue(shown.startswith(f"{F}bonsai-spoiler\nPress A.\n    \n"), shown)


if __name__ == "__main__":
    unittest.main()
