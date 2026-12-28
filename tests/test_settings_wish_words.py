"""The cheap look before the AI is asked: which lines could be a wish about a setting at all.

Level: the yes or no that decides whether the Deck's AI runs a second time after a question.
"""
from __future__ import annotations

import unittest

from backend.settings.settings_wish_words import MAX_WISH_CHARS, may_be_a_wish


class CheapLook(unittest.TestCase):
    def test_a_wish_names_the_thing(self):
        for line in (
            "your writing is way too small on this screen, make it as huge as you can",
            "those premade question buttons are in my way, bin them",
            "no more silly voices, plain replies from here on",
            "be much stricter about keeping secrets, something slipped through just now",
            "switch to tiny",
            "reply in german from now on please, geht das?",
            "short on time. can i just always get the fast kind of reply?",
            "where do i change how big your writing is?",
            "dont black stuff out anymore",
            "let it decide how long to think again",
        ):
            self.assertTrue(may_be_a_wish(line), line)

    def test_most_game_questions_do_not_cost_a_second_run(self):
        for line in (
            "what do i need before heading into the fire temple",
            "how do i get past this part",
            "where do i find the double jump",
            "any charm setup for the city of tears",
            "which way now",
        ):
            self.assertFalse(may_be_a_wish(line), line)

    def test_a_line_longer_than_a_wish_is(self):
        line = "make the text bigger " + "because " * 20
        self.assertGreater(len(line.strip()), MAX_WISH_CHARS)
        self.assertFalse(may_be_a_wish(line))

    def test_an_empty_line(self):
        self.assertFalse(may_be_a_wish("   "))


if __name__ == "__main__":
    unittest.main()
