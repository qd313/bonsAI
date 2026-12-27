"""A cover of tildes behind a bullet, a number or a quote mark is left exactly as the AI wrote it.

The back end sees no block open behind such a mark, so it put a cover of its own round a sentence naming a boss, right
through the AI's cover, and took the AI's opening mark with it. The rest of the hidden words then stood in view.
"""
import unittest

from backend.answer.response_verify import cover_named_spoilers

F = "`" * 3
T = "~" * 3
NAMES = ["Hornet"]
# The list or quote mark, and what a later line of the same item or quote begins with.
LEADS = (("- ", "  "), ("* ", "  "), ("+ ", "  "), ("1. ", "   "), ("10) ", "    "), ("> ", "> "), ("- 1. ", "     "))
MARK = f"{T}bonsai-spoiler"


def closed_shapes(lead, on):
    """Each as (name, the cover, what follows it)."""
    first, second = "Hornet falls.", "Your father lies."
    return (
        ("words beside the mark", f"{lead}{MARK} {first}\n{on}{second}\n{on}{T}", "\nGo home."),
        ("words on their own lines", f"{lead}{MARK}\n{on}{first}\n{on}{second}\n{on}{T}", "\nGo home."),
        ("all on one line", f"{lead}{MARK} {first} {second}{T}", "\nGo home."),
        ("the end mark stuck to the words", f"{lead}{MARK} {first}\n{on}{second}{T}", "\nGo home."),
    )


def shown(answer, live=False):
    return cover_named_spoilers(answer, NAMES, hold_back_incomplete_trailing=live, answer_is_whole=not live)


class ACoverOfTildesInAList(unittest.TestCase):
    def test_the_finished_answer_keeps_it_whole(self):
        for lead, on in LEADS:
            for name, cover, after in closed_shapes(lead, on):
                with self.subTest(lead=lead, shape=name):
                    self.assertEqual(shown(cover + after), cover + after)

    def test_a_name_below_it_is_still_covered(self):
        for lead, on in LEADS:
            for name, cover, _after in closed_shapes(lead, on):
                for live in (False, True):
                    with self.subTest(lead=lead, shape=name, live=live):
                        text = shown(f"{cover}\n\nThen Hornet wins.", live)
                        self.assertTrue(text.startswith(cover), text)
                        self.assertIn(f"{F}bonsai-spoiler\nThen Hornet wins.", text)

    def test_at_every_letter_nothing_is_put_inside_it_and_an_open_one_is_held_back(self):
        for lead, on in LEADS:
            for name, cover, after in closed_shapes(lead, on):
                answer = cover + after
                mark_end = answer.index(MARK) + len(MARK)
                for end in range(mark_end, len(answer) + 1):
                    text = shown(answer[:end], live=True)
                    with self.subTest(lead=lead, shape=name, sofar=answer[:end][-24:]):
                        # The mark is never taken away, and no cover of the back end's stands in front of it.
                        self.assertTrue(text.startswith(answer[:mark_end]), text)
                        if end < len(cover):
                            self.assertNotRegex(text, "falls|father")
                        else:
                            self.assertTrue(text.startswith(cover), text)

    def test_one_never_closed_keeps_its_words_back_while_written_and_whole_at_the_end(self):
        for lead, on in LEADS:
            answer = f"{lead}{MARK} Hornet falls.\n{on}Your father lies."
            with self.subTest(lead=lead):
                self.assertNotRegex(shown(answer, live=True), "falls|father")
                self.assertEqual(shown(answer), answer)

    def test_words_that_left_the_list_before_the_end_mark_still_close_it(self):
        answer = f"- {MARK} Hornet falls.\nYour father lies.\n{T}\n\nGo home."
        self.assertTrue(shown(answer, live=True).startswith(f"- {MARK} Hornet falls."))
        self.assertIn("Go home.", shown(answer, live=True))

    def test_a_name_below_one_whose_words_left_the_list_is_covered(self):
        answer = f"- {MARK} Hornet falls.\nYour father lies.\n{T}\n\nThen Hornet wins."
        for live in (False, True):
            self.assertIn(f"{F}bonsai-spoiler\nThen Hornet wins.", shown(answer, live))

    def test_a_tab_after_the_mark_counts_like_blanks(self):
        for cover in (f"-\t{MARK} Hornet falls.\n\tYour father lies.\n\t{T}", f"-\t{MARK} Hornet falls.\nYour father lies."):
            with self.subTest(cover=cover):
                self.assertEqual(shown(cover), cover)

    def test_a_line_of_code_is_still_covered(self):
        # Five blanks behind a mark make a line of code, which the screen shows as it stands.
        answer = f"-     {MARK} Hornet falls."
        self.assertIn(f"{F}bonsai-spoiler", shown(answer))

    def test_a_number_under_running_words_counts_too(self):
        # No list to Markdown, but the screen hides everything from such a mark, so it stays as written.
        for above in ("Go left.\n", "1. Go left.\n", "Go left:\n\n"):
            answer = f"{above}10. {MARK} Hornet falls.\nYour father lies."
            with self.subTest(above=above):
                self.assertEqual(shown(answer), answer)


if __name__ == "__main__":
    unittest.main()
