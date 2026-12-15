"""Title: A typed slip in a note's name still finds that note, inside a longer question

Purpose: Pin the Deck-visible result of the word search reading one typing slip in a note's name as
that name. "How do I beat a vortigant in Black Mesa?" used to attach three other Black Mesa notes
and none of the Vortigaunt note, and the answer ended "No close match in my notes"; the same
question with "vortigaunts" in other words attached it (workshop:test-evidence/plan109-P104-HONEST-03-k.json).
Used for: knowledge_base_search.py `_with_note_name_spellings`, used by `_search_sections`.
Solves: docs/roadmap-kb.md, row P104-HONEST-03 (the typo half, one of its two wordings).
Does not: Cover meaning search (no vectors are built here), or the "No close match" line itself,
which plan 107 lane KC already reads a slip in an attached note's name for
(tests/test_kb_no_close_match_typing_slip.py).
"""

import unittest

from backend.knowledge.knowledge_base_search import _with_note_name_spellings
from kb_keyword_corpus_support import BLACK_MESA
from test_kb_typed_game_name_search import _CorpusCase

TYPO_BEAT = "How do I beat a vortigant in Black Mesa?"


class _NotesCase(_CorpusCase):
    with_notes_folder = True

    def names(self, question: str) -> list[str]:
        return self.attached(question)[0]


class ATypoedNameInALongQuestionAttachesItsNoteTests(_NotesCase):
    def test_the_wording_that_attached_nothing_on_the_deck_attaches_the_vortigaunt_note(self):
        self.assertIn("Vortigaunt", self.names(TYPO_BEAT))

    def test_the_other_wording_still_attaches_it(self):
        self.assertIn("Vortigaunt", self.names("What is the best way to handle vortigaunts in Black Mesa?"))

    def test_the_correct_spelling_is_unchanged(self):
        self.assertEqual(self.names("How do I beat a vortigaunt in Black Mesa?")[0], "Vortigaunt")

    def test_a_made_up_creature_attaches_no_vortigaunt_note(self):
        for question in (
            "How do I beat a zorblax in Black Mesa?",
            "How do I beat a vortexor in Black Mesa?",
            "How do I beat a grimthak in Black Mesa?",
        ):
            with self.subTest(question=question):
                self.assertNotIn("Vortigaunt", self.names(question))


class SpellingsTests(_NotesCase):
    def spell(self, question: str) -> str:
        return _with_note_name_spellings(self.conn, BLACK_MESA, question)

    def test_the_noted_spelling_is_added_after_the_typed_word_and_the_typed_word_stays(self):
        self.assertEqual(self.spell("how do i beat a vortigant"), "how do i beat a vortigant vortigaunt")

    def test_two_neighbours_swapped_and_a_letter_changed_are_slips_too(self):
        self.assertEqual(self.spell("gonrach"), "gonrach gonarch")
        self.assertEqual(self.spell("houndeya"), "houndeya houndeye")

    def test_a_correct_word_is_left_alone(self):
        self.assertEqual(self.spell("how do i beat a vortigaunt"), "how do i beat a vortigaunt")

    def test_a_word_the_notes_use_is_not_a_slip(self):
        # "flame" is one letter from the Flare note and "snack" one from Snark, but both are words
        # the library's notes use as they are; correcting them moved a wrong note into the first
        # three seats of 90 of the 1,829 asks the line gate runs (the check that found this).
        self.assertEqual(self.spell("how do i use the flame"), "how do i use the flame")
        self.assertEqual(self.spell("is that a snack"), "is that a snack")

    def test_words_under_five_letters_are_left_alone(self):
        self.assertEqual(self.spell("hive"), "hive")
        self.assertEqual(self.spell("taw"), "taw")

    def test_two_slips_and_a_different_first_letter_are_left_alone(self):
        self.assertEqual(self.spell("vortegant"), "vortegant")
        self.assertEqual(self.spell("wortigaunt"), "wortigaunt")

    def test_another_games_note_name_is_not_used(self):
        # "Hornet" is a Hollow Knight note name, and Black Mesa has none like it.
        self.assertEqual(self.spell("hornit"), "hornit")

    def test_a_question_with_nothing_to_fix_is_returned_as_it_came(self):
        self.assertEqual(self.spell(""), "")
        self.assertEqual(self.spell("what should i do"), "what should i do")


if __name__ == "__main__":
    unittest.main()
