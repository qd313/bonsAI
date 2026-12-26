"""Plan 107 lane KC: a name after "called" or "named" is read wherever it sits in the question.

What a person sees on the Deck: "Who is the final boss called Zorblax in Deep Rock Galactic: Survivor
and how do I beat it?" (the made-up boss of Deck check P103-HONEST-02, and of the answer test) ends
with "No close match in my notes" on every try, because no attached note names a Zorblax. Before, the
check that finds the thing a question names wanted the name at the very end, so this question named
nothing and the two scores decided: the line showed only on nights when no card scored on a word.

The turn builder and the Deep Rock Galactic notes are the neighbouring lexical test's; the answer
test's questions are read once, by the trailing-request test.
"""

import unittest

from test_kb_no_close_match_lexical import DRG, _named_turn
from test_kb_trailing_request_notice import _QUESTIONS

from backend.knowledge.kb_not_in_notes_notice import _question_subject_words

_ZORBLAX = _QUESTIONS["A-UNKNOWN-01"]
_DREADNOUGHT_NOTES = ("Glyphid Dreadnought", "Dreadnought Twins", "Exploder")


class ANameAfterCalledOrNamedIsReadWhereverItSitsTests(unittest.TestCase):
    def test_the_answer_tests_own_question_names_zorblax(self):
        self.assertEqual(_ZORBLAX, "Who is the final boss called Zorblax in this game and how do I beat it")
        self.assertEqual(_question_subject_words(_ZORBLAX, DRG), {"zorblax"})

    def test_the_decks_wording_with_the_games_name_in_the_middle(self):
        deck = "Who is the final boss called Zorblax in Deep Rock Galactic: Survivor and how do I beat it?"
        self.assertEqual(_question_subject_words(deck, DRG), {"zorblax"})

    def test_a_second_sentence_after_the_name(self):
        self.assertEqual(_question_subject_words("There is an enemy called Vorgath. How do I kill it?", DRG), {"vorgath"})
        self.assertEqual(
            _question_subject_words("I keep dying to a boss named the Iron Matriarch, what am I doing wrong", DRG),
            {"iron", "matriarch"},
        )

    def test_a_name_of_two_words_before_the_rest_of_the_question(self):
        self.assertEqual(
            _question_subject_words("what does the item called Frost Ring do in this game", DRG), {"frost", "ring"}
        )

    def test_the_line_shows_for_it_even_when_a_card_scores_on_a_word(self):
        # The flip between Deck nights that the end-of-question names already lost (plan 98 lane L):
        # with a word hit and a good meaning score, nothing named meant no line.
        for keyword, meaning in ((0.0, 0.584), (2.5, 0.584), (2.5, 0.80), (2.5, None)):
            with self.subTest(keyword=keyword, meaning=meaning):
                self.assertTrue(_named_turn(_ZORBLAX, DRG, _DREADNOUGHT_NOTES, keyword=keyword, meaning=meaning))


class WhatWasReadBeforeIsReadTheSameTests(unittest.TestCase):
    def test_a_name_at_the_end_is_still_the_name(self):
        self.assertEqual(
            _question_subject_words("how do I beat the boss named Zorblax, tell me about its attacks", DRG),
            {"zorblax"},
        )
        self.assertEqual(
            _question_subject_words("In Hades, how do I beat the boss called the Bone Hydra", "Hades"),
            {"bone", "hydra"},
        )

    def test_called_with_no_name_after_it_names_nothing(self):
        for question in (
            "what is this place called",
            "what are these enemies called in the second area",
            "why is it called that and how do I get there",
        ):
            with self.subTest(question=question):
                self.assertEqual(_question_subject_words(question, DRG), set())

    def test_more_than_three_words_after_called_is_a_sentence_not_a_name(self):
        self.assertEqual(
            _question_subject_words("the boss called big angry rock monster thing keeps killing me", DRG), set()
        )

    def test_a_right_note_named_in_the_middle_of_a_question_stays_quiet(self):
        # Now read as naming the Glyphid Dreadnought, and its own note is attached: no line.
        question = "what is the boss called the Glyphid Dreadnought weak to and how do I beat it"
        self.assertEqual(_question_subject_words(question, DRG), {"glyphid", "dreadnought", "weak"})
        self.assertFalse(
            _named_turn(question, DRG, ("Glyphid Dreadnought", "Dreadnought Twins"), keyword=9.1, meaning=0.78)
        )


if __name__ == "__main__":
    unittest.main()
