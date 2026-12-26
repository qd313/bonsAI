"""Plan 107 lane KC: a typing slip in a name is still that name.

What a person sees on the Deck: typing "vortigant" (Vortigaunt), "jetpak where", "barnicle hl2" or
"gta5 stungun" attaches the right note, and the answer no longer ends with "No close match in my
notes". Before, the line showed over the right note: the check that looks for the thing a question
names in the attached notes compared whole words only, and the word search cannot see a typo either,
so a right note found by meaning alone looked like no match at all (docs/roadmap-kb.md, Bugs, "The
'No close match' line shows over a right note when the question shares no word with it").

The rule (kb_not_in_notes_notice.py): a word of five letters or more counts as found when a note's
NAME holds the same word with one typing slip (a letter missing, one too many, one changed, or two
neighbours swapped; the first letter the same), or when two neighbouring words of a note run
together make it ("stungun", "hardhat"). A note's text is not searched for slips, so "horse" is
never read as a typo of a "house" some note happens to mention.

The questions, notes and scores are the ones this PC measured on 2026-11-19 with the 2026.11.16
library (the line gate's own asks, scripts/measure_kb_thin_match.py). Note names are the library's
real ones; the note texts here are short stand-ins, so a later rewrite of a note cannot break this
file. The turn builder is the neighbouring lexical test's, with this file's notes added.
"""

import unittest
from unittest.mock import patch

import test_kb_no_close_match_lexical as lexical
from test_kb_no_close_match_lexical import DRG, _named_turn

from backend.knowledge import kb_not_in_notes_notice as notice

BLACK_MESA = "Black Mesa"
HALF_LIFE_2 = "Half-Life 2"
GTA_SA = "Grand Theft Auto: San Andreas - The Definitive Edition"
GTA_V = "Grand Theft Auto V"
DOOM = "DOOM Eternal"
L4D2 = "Left 4 Dead 2"
SIMS = "The Sims 4"
FALLOUT_4 = "Fallout 4"

_PLAIN = "A short note about it."
_NOTES = {
    (BLACK_MESA, "Vortigaunt"): "An alien that dodges when you aim at it.",
    (BLACK_MESA, "Alien Controller"): _PLAIN,
    (BLACK_MESA, "Barnacle"): _PLAIN,
    (BLACK_MESA, "Crossbow"): _PLAIN,
    (HALF_LIFE_2, "Barnacle"): _PLAIN,
    (HALF_LIFE_2, "Health kit and health vial"): _PLAIN,
    (GTA_SA, "Jetpack"): _PLAIN,
    (GTA_SA, "Body Armor"): "A blue-vest pickup that pads your health against gunfire.",
    (GTA_SA, "Police bribes"): _PLAIN,
    (GTA_SA, "Ballas"): _PLAIN,
    (GTA_V, "Starting out in GTA V"): _PLAIN,
    (GTA_V, "Stun Gun"): _PLAIN,
    (GTA_V, "NOOSE TRU at four and five stars"): _PLAIN,
    (DOOM, "Starting out in DOOM Eternal: the combat loop"): _PLAIN,
    (DOOM, "Carcass"): _PLAIN,
    (DOOM, "Ballista"): _PLAIN,
    (DOOM, "The Crucible"): _PLAIN,
    (DOOM, "Doom Hunter"): _PLAIN,
    (DOOM, "Revenant"): _PLAIN,
    # The Worker Infected note's own "Looks like" line: the hard hat is in the text, not the name.
    (L4D2, "Worker Infected"): "Looks like: A hard hat in yellow or white, ear protectors and a reflective vest.",
    (L4D2, "CEDA Worker Infected"): _PLAIN,
    (SIMS, "Staircase"): _PLAIN,
    (SIMS, "Grim Reaper"): _PLAIN,
    (SIMS, "Shower"): "Showers can be upgraded.",
    (FALLOUT_4, "Mole rats"): "Fast, territorial pests.",
    (FALLOUT_4, "Radscorpions"): _PLAIN,
    (FALLOUT_4, "Fat Man"): _PLAIN,
    # Stand-ins for the "still gets the line" cases below.
    (BLACK_MESA, "The opening tram ride and where it leads"): "The tram passes a house and a maze of pipes.",
    (BLACK_MESA, "Maze"): _PLAIN,
}


class _WithTheseNotes(unittest.TestCase):
    def setUp(self):
        patcher = patch.dict(lexical.CARDS, _NOTES)
        patcher.start()
        self.addCleanup(patcher.stop)


class OneSlipApartTests(unittest.TestCase):
    def test_each_kind_of_slip_counts(self):
        for typed, written in (
            ("vortigant", "vortigaunt"),  # a letter missing
            ("jetpak", "jetpack"),
            ("carcas", "carcass"),
            ("balista", "ballista"),
            ("shwer", "shower"),
            ("armour", "armor"),  # a letter too many
            ("barnicle", "barnacle"),  # a letter changed
            ("persuer", "pursuer"),
            ("crosbow", "crossbow"),
            ("jeptack", "jetpack"),  # two neighbours swapped
        ):
            with self.subTest(typed=typed, written=written):
                self.assertTrue(notice._one_slip_apart(typed, written))
                self.assertTrue(notice._one_slip_apart(written, typed))

    def test_two_slips_a_different_first_letter_and_the_same_word_do_not(self):
        for typed, written in (
            ("revanent", "revenant"),  # two letters changed
            ("zorblax", "zorblock"),
            ("worse", "horse"),  # the first letter differs
            ("mouse", "house"),
            ("grimthak", "dreadnought"),
            ("jetpack", "jetpack"),  # the same word is not a slip: the plain check finds it
        ):
            with self.subTest(typed=typed, written=written):
                self.assertFalse(notice._one_slip_apart(typed, written))


class ATypoOfANotesNameShowsNoLineTests(_WithTheseNotes):
    """Each of these attached its right note and still showed the line on 2026-11-19."""

    def test_a_typo_asked_with_the_game_running(self):
        for question, game, notes, meaning in (
            ("vortigant", BLACK_MESA, ("Vortigaunt", "Alien Controller"), 0.681),
            ("barnicle", BLACK_MESA, ("Barnacle", "Crossbow"), 0.589),
            ("barnicle hl2", HALF_LIFE_2, ("Barnacle",), 0.533),
            ("jetpak where", GTA_SA, ("Jetpack",), 0.617),
            ("doom eternal carcas", DOOM, ("Starting out in DOOM Eternal: the combat loop", "Carcass", "The Crucible"), 0.696),
            ("doom eternal balista", DOOM, ("Starting out in DOOM Eternal: the combat loop", "Ballista", "Doom Hunter"), 0.626),
        ):
            with self.subTest(question=question):
                self.assertFalse(_named_turn(question, game, notes, keyword=0.0, meaning=meaning))

    def test_a_typo_asked_with_the_games_name_typed(self):
        for question, game, notes, meaning, nogame in (
            ("barnicle hl2 in Half-Life 2", HALF_LIFE_2, ("Barnacle", "Health kit and health vial"), 0.541, 0.535),
            ("jetpak where in " + GTA_SA, GTA_SA, ("Jetpack", "Police bribes"), 0.635, 0.636),
            ("shwer hygiene in The Sims 4", SIMS, ("Staircase", "Grim Reaper", "Shower"), 0.612, 0.550),
        ):
            with self.subTest(question=question):
                self.assertFalse(
                    _named_turn(question, game, notes, keyword=0.0, meaning=meaning, nogame=nogame, text_title=game)
                )

    def test_a_spelling_from_another_country_is_the_same_word(self):
        # "armour" asked, "Body Armor" attached first; the word search scored on other words (5.91).
        self.assertFalse(
            _named_turn(
                "armour locations gta sa in " + GTA_SA, GTA_SA, ("Body Armor", "Police bribes", "Ballas"),
                keyword=5.91, meaning=0.684, nogame=0.649, text_title=GTA_SA,
            )
        )


class TwoWordsRunTogetherTests(_WithTheseNotes):
    def test_a_name_typed_without_its_space(self):
        self.assertFalse(
            _named_turn(
                "gta5 stungun", GTA_V,
                ("Starting out in GTA V", "Stun Gun", "NOOSE TRU at four and five stars"), keyword=0.0, meaning=0.587,
            )
        )

    def test_two_words_of_a_notes_own_text_typed_as_one(self):
        # "hardhat": the Worker Infected note says "A hard hat in yellow or white".
        self.assertFalse(
            _named_turn(
                "construction zombie hardhat", L4D2, ("Worker Infected", "CEDA Worker Infected"),
                keyword=0.0, meaning=0.606,
            )
        )

    def test_a_question_of_several_words_whose_one_typo_the_word_search_could_not_see(self):
        # "molerat disease dig up" names nothing by the rule (four words), so the scores decided, and
        # the word search scored nothing because of the missing space. "molerat" is the note's name.
        self.assertFalse(
            _named_turn("molerat disease dig up", FALLOUT_4, ("Mole rats", "Radscorpions", "Fat Man"), keyword=0.0, meaning=0.597)
        )
        self.assertFalse(
            _named_turn(
                "molerat disease dig up in Fallout 4", FALLOUT_4, ("Mole rats", "Radscorpions"),
                keyword=0.0, meaning=0.662, nogame=0.624, text_title=FALLOUT_4,
            )
        )

    def test_a_name_typed_as_two_words_when_the_note_writes_one(self):
        self.assertFalse(
            _named_turn("how do i get the jet pack", GTA_SA, ("Jetpack",), keyword=0.0, meaning=0.62)
        )
        # The thing the question names is still read as it was: two words, nothing invented.
        self.assertEqual(notice._question_subject_words("how do i get the jet pack", GTA_SA), {"jet", "pack"})


class AThingNoNoteNamesStillGetsTheLineTests(_WithTheseNotes):
    def test_a_made_up_name_next_to_the_same_notes(self):
        for question, game, notes in (
            ("How do I defeat the boss named Grimthak in this game", DRG, ("Glyphid Dreadnought", "Dreadnought Twins", "Mactera")),
            ("How do I beat the boss called Vortigor in this game", BLACK_MESA, ("Vortigaunt", "Alien Controller")),
            ("how do i kill the barnok", BLACK_MESA, ("Barnacle", "Crossbow")),
            ("carcosa", DOOM, ("Carcass", "The Crucible")),
        ):
            with self.subTest(question=question):
                self.assertTrue(_named_turn(question, game, notes, keyword=0.0, meaning=0.58))

    def test_a_real_word_is_not_read_as_a_typo_of_a_word_in_a_notes_text(self):
        # The tram note's text says "house". A horse is still in no note.
        self.assertTrue(
            _named_turn(
                "how do i tame a horse", BLACK_MESA, ("The opening tram ride and where it leads", "Vortigaunt"),
                keyword=0.0, meaning=0.604,
            )
        )

    def test_two_typos_in_one_word_are_too_many(self):
        # "revanent" for Revenant: a known limit, the line still shows.
        self.assertTrue(_named_turn("doom eternal revanent", DOOM, ("Revenant", "Doom Hunter"), keyword=0.0, meaning=0.651))

    def test_a_word_under_five_letters_is_never_matched_by_a_slip(self):
        self.assertTrue(_named_turn("how do i find the mace", BLACK_MESA, ("Maze", "Crossbow"), keyword=0.0, meaning=0.60))

    def test_a_different_first_letter_is_not_a_slip(self):
        # "garnacle" is one letter from "Barnacle", but people rarely miss the first letter.
        self.assertTrue(_named_turn("how do i kill the garnacle", BLACK_MESA, ("Barnacle", "Crossbow"), keyword=0.0, meaning=0.60))


if __name__ == "__main__":
    unittest.main()
