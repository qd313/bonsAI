"""Title: A game-mode note does not take the first place from the ordinary note the question names

Purpose: Pin what a player sees on a Left 4 Dead 2 question that never says "versus": "how to beat
tank" attaches the game's own Tank note first, not the note about surviving the Tank in versus. A
question that does say it (versus, vs, survival, realism, "playing as", "infected team") still gets
its versus note first, a game with no such notes is untouched, and when nothing else fits a mode note
still attaches.
Used for: `_lead_with_the_note_the_question_names` and `_question_names_a_mode` in
knowledge_base_search.py, called at the end of `_fuse_cards_by_rrf` and in the Speed-mode merge
`_merge_preferred_first_demoted` in knowledge_base_service.py.
Solves: plan 103, lane V3 (test question A-L4D2-01, "how to beat tank", Strategy); plan 104, lane V4
(the same question in Speed mode, which never reaches the blend).
Does not: Cover the word search or the notes' own words (tests/test_kb_versus_notes_search.py does).
"""

import sqlite3
import tempfile
import unittest
from unittest import mock

from backend.knowledge.knowledge_base_search import _question_names_a_mode
from backend.knowledge.knowledge_base_service import (
    KnowledgeCard,
    _fuse_cards_by_rrf,
    _merge_preferred_first_demoted,
    close_connection,
    resolve_corpus_db_path,
    retrieve_knowledge_context,
)
from kb_real_library_support import HEADER_RE, LEFT_4_DEAD_2, build_real_library

_SERVICE = "backend.knowledge.knowledge_base_service"


def _card(section_id: int, kind: str, name: str, text: str = "") -> KnowledgeCard:
    return KnowledgeCard(
        section_id, 3, "Left 4 Dead 2", kind, name, text or f"card {name}", "", "", None, None, "fallback_no_source"
    )


# The shape that was measured: the survivors' versus note leads the word list and the meaning list,
# the game's own boss note is right behind it on both.
SURVIVING = _card(1, "versus", "Surviving the Tank")
PLAYING_AS = _card(2, "versus", "Playing as the Tank")
TANK = _card(3, "boss", "Tank")
BOOMER = _card(4, "enemy", "Boomer")
QUERY_VECTOR = [1.0, 0.0]
VECTORS = {1: [1.0, 0.0], 2: [0.95, 0.31], 3: [0.9, 0.43], 4: [0.5, 0.86]}


def _fuse(question: str, cards=None, top_k: int = 3) -> list[str]:
    pool = cards if cards is not None else [SURVIVING, PLAYING_AS, TANK, BOOMER]
    return [c.name for c in _fuse_cards_by_rrf(pool, QUERY_VECTOR, VECTORS, top_k=top_k, question=question)]


class HeldBackTests(unittest.TestCase):
    def test_without_the_question_the_versus_note_leads_as_it_always_did(self):
        # The control: nothing changes for a caller that does not hand the question over.
        self.assertEqual(_fuse("")[0], "Surviving the Tank")

    def test_a_plain_tank_question_puts_the_game_s_own_note_first(self):
        self.assertEqual(_fuse("how to beat tank")[0], "Tank")

    def test_the_survivors_versus_note_about_the_same_subject_does_not_attach_beside_it(self):
        # Plan 104, lane V4: the answer used to lean on the versus note that attached second.
        self.assertEqual(_fuse("how to beat tank"), ["Tank", "Playing as the Tank", "Boomer"])

    def test_a_plain_question_gets_no_game_mode_note_about_anything_else_either(self):
        # Plan 104, lane V4 fix round: the Deck's "what is a good way to deal with a Tank when one shows
        # up" attached "Versus special infected spawn order and mixes" third; its title shares no word
        # with "Tank", so the same-subject rule let it through. Only the Tank player's note stays.
        pool = [
            TANK,
            PLAYING_AS,
            _card(20, "versus", "Versus special infected spawn order and mixes"),
            _card(21, "survival", "Holding out in Survival mode"),
            _card(22, "callout", "Dead Center versus ambush spots"),
            _card(23, "realism", "Realism Versus"),
            BOOMER,
        ]
        vectors = {**VECTORS, **{i: [0.8, 0.6] for i in (20, 21, 22, 23)}}
        fused = _fuse_cards_by_rrf(pool, QUERY_VECTOR, vectors, top_k=4, question="what is a good way to deal with a Tank when one shows up")
        self.assertEqual([c.name for c in fused], ["Tank", "Playing as the Tank", "Boomer"])

    def test_a_question_that_names_several_of_the_notes_keeps_the_team_notes(self):
        # "charger then boomer then spitter?" is about the infected team's combinations without saying so.
        pool = [
            _card(30, "enemy", "Boomer"),
            _card(31, "enemy", "Spitter"),
            _card(32, "versus", "Infected team combinations"),
            _card(33, "enemy", "Charger"),
        ]
        vectors = {30: [1.0, 0.0], 31: [0.95, 0.31], 32: [0.9, 0.43], 33: [0.8, 0.6]}
        fused = _fuse_cards_by_rrf(pool, QUERY_VECTOR, vectors, top_k=4, question="charger then boomer then spitter?")
        self.assertIn("Infected team combinations", [c.name for c in fused])

    def test_a_note_about_playing_as_the_subject_stays_for_a_plain_question(self):
        # "how to use smoker" asks for exactly this; six older test questions expect it.
        pool = [TANK, _card(7, "versus", "Surviving the Tank"), _card(8, "versus", "Playing as the Tank")]
        fused = _fuse_cards_by_rrf(pool, QUERY_VECTOR, {3: [1.0, 0.0], 7: [0.9, 0.43], 8: [0.8, 0.6]}, top_k=3, question="how to use tank")
        self.assertEqual([c.name for c in fused], ["Tank", "Playing as the Tank"])

    def test_a_versus_note_about_another_subject_does_not_attach_either(self):
        pool = [SURVIVING, TANK, _card(6, "versus", "Dead Center ambush spots"), PLAYING_AS, BOOMER]
        vectors = {**VECTORS, 6: [0.8, 0.6]}
        fused = _fuse_cards_by_rrf(pool, QUERY_VECTOR, vectors, top_k=3, question="how to beat tank")
        self.assertEqual([c.name for c in fused], ["Tank", "Playing as the Tank", "Boomer"])

    def test_a_question_that_names_a_mode_keeps_every_versus_note_about_the_subject(self):
        self.assertEqual(_fuse("how to beat tank in versus"), ["Surviving the Tank", "Playing as the Tank", "Tank"])

    def test_a_plural_in_the_question_or_the_title_still_matches(self):
        self.assertEqual(_fuse("how to beat tanks")[0], "Tank")
        hunters = [_card(1, "versus", "Surviving Hunters and Jockeys"), _card(2, "enemy", "Hunter")]
        vectors = {1: [1.0, 0.0], 2: [0.9, 0.43]}
        fused = _fuse_cards_by_rrf(hunters, QUERY_VECTOR, vectors, top_k=3, question="how to stop a hunter")
        self.assertEqual(fused[0].name, "Hunter")

    def test_a_question_that_says_versus_still_gets_its_versus_note_first(self):
        self.assertEqual(_fuse("how to beat the tank in versus")[0], "Surviving the Tank")

    def test_each_word_that_names_the_mode_or_the_side_lets_the_versus_note_lead(self):
        for question in (
            "tank vs save it",
            "tank survival tips",
            "tank in realism",
            "how to beat tank as the infected",
            "infected team and the tank",
        ):
            with self.subTest(question=question):
                self.assertEqual(_fuse(question)[0], "Surviving the Tank")

    def test_a_question_that_spells_out_the_playing_as_title_gets_that_note_first(self):
        # Plan 104, lane V4: it used to be the survivors' note; the question says exactly which one it wants.
        self.assertEqual(_fuse("playing as the tank")[0], "Playing as the Tank")

    def test_a_note_the_question_does_not_name_by_its_title_does_not_take_the_lead(self):
        self.assertEqual(_fuse("how do i survive")[0], "Surviving the Tank")

    def test_the_note_the_question_names_comes_in_from_further_down_and_the_last_one_makes_room(self):
        # The same question with the game's name typed after it ranks "Tank" fourth. It still leads.
        names = [_card(1, "versus", "Surviving the Tank"), PLAYING_AS, BOOMER, TANK]
        vectors = {1: [1.0, 0.0], 2: [0.97, 0.24], 4: [0.5, 0.86], 3: [0.95, 0.31]}
        fused = _fuse_cards_by_rrf(names, QUERY_VECTOR, vectors, top_k=3, question="how to beat tank")
        self.assertEqual([c.name for c in fused], ["Tank", "Playing as the Tank", "Boomer"])

    def test_an_ordinary_note_the_question_does_not_name_never_takes_the_lead(self):
        self.assertEqual(_fuse("how to beat the boss")[0], "Surviving the Tank")

    def test_a_game_with_no_mode_notes_is_untouched(self):
        plain = [_card(1, "boss", "Surviving the Tank"), PLAYING_AS, TANK, BOOMER]
        plain[1] = _card(2, "mechanic", "Playing as the Tank")
        self.assertEqual(_fuse("how to beat tank", plain), _fuse("", plain))

    def test_when_nothing_else_fits_a_mode_note_still_attaches_and_leads(self):
        only_modes = [SURVIVING, _card(5, "callout", "Dead Center ambush spots")]
        vectors = {1: [1.0, 0.0], 5: [0.9, 0.43]}
        fused = _fuse_cards_by_rrf(only_modes, QUERY_VECTOR, vectors, top_k=3, question="how to beat tank")
        self.assertEqual([c.name for c in fused], ["Surviving the Tank", "Dead Center ambush spots"])

    def test_all_four_kinds_are_held_back_and_nothing_else_is(self):
        for kind, held in (("versus", True), ("callout", True), ("survival", True), ("realism", True),
                           ("mechanic", False), ("boss", False), ("coop", False)):
            with self.subTest(kind=kind):
                leader = _card(1, kind, "Surviving the Tank")
                fused = _fuse_cards_by_rrf(
                    [leader, TANK], QUERY_VECTOR, {1: [1.0, 0.0], 3: [0.9, 0.43]}, top_k=2, question="how to beat tank"
                )
                self.assertEqual(fused[0].name, "Tank" if held else "Surviving the Tank")


class NamedSideLeadsTests(unittest.TestCase):
    """Plan 104, lane V4: a question that names a side or a mode and spells out a game-mode note's
    whole title ("playing as the hunter") gets that note first, not the survivors' note about the same
    special infected that the meaning search happened to like better."""

    SURVIVING_HUNTERS = _card(11, "versus", "Surviving Hunters and Jockeys")
    PLAYING_AS_HUNTER = _card(12, "versus", "Playing as the Hunter")
    HUNTER = _card(13, "enemy", "Hunter")
    VECTORS = {11: [1.0, 0.0], 12: [0.95, 0.31], 13: [0.9, 0.43]}

    def fuse(self, question: str, top_k: int = 3) -> list[str]:
        pool = [self.SURVIVING_HUNTERS, self.PLAYING_AS_HUNTER, self.HUNTER]
        return [c.name for c in _fuse_cards_by_rrf(pool, QUERY_VECTOR, self.VECTORS, top_k=top_k, question=question)]

    def test_playing_as_the_hunter_leads_a_question_that_says_so(self):
        for question in ("tips for playing as the hunter in versus", "tips for playing as the hunter"):
            with self.subTest(question=question):
                self.assertEqual(self.fuse(question)[0], "Playing as the Hunter")

    def test_the_other_notes_keep_their_order_behind_it(self):
        self.assertEqual(
            self.fuse("tips for playing as the hunter in versus"),
            ["Playing as the Hunter", "Surviving Hunters and Jockeys", "Hunter"],
        )

    def test_a_side_and_a_word_only_one_playing_as_note_holds_puts_that_note_first(self):
        # Plan 107, lane KA (this pinned the opposite until then): "pouncing" is in no title, but of
        # the notes about playing a special infected only the Hunter's text holds the pounce, and the
        # question says which side the player is on. The infected-team notes' titles had crowded it out.
        self.assertEqual(
            self.fuse_described("any tips for pouncing well when I'm on the infected team")[0], "Playing as the Hunter"
        )

    def test_the_other_notes_keep_their_order_behind_the_note_the_question_describes(self):
        names = self.fuse_described("any tips for pouncing well when I'm on the infected team", top_k=4)
        self.assertEqual(
            names, ["Playing as the Hunter", "Infected team combinations", "Scavenge as the infected team", "Playing as the Tank"]
        )

    def test_a_word_two_playing_as_notes_hold_names_neither(self):
        # "claw" is in the Hunter's and the Tank's notes: nothing says which one, so the blend's order stands.
        self.assertEqual(
            self.fuse_described("any tips for clawing well when I'm on the infected team")[0], "Infected team combinations"
        )

    def test_two_notes_that_each_hold_a_word_of_their_own_leave_the_order_alone(self):
        # "pounc" is only the Hunter's, "rocks" only the Tank's: the question describes both, so neither leads.
        self.assertEqual(
            self.fuse_described("pouncing and rocks when I'm on the infected team")[0], "Infected team combinations"
        )

    def test_a_word_two_notes_hold_does_not_count_against_a_word_only_one_holds(self):
        # "claw" is in the Hunter's and the Tank's text, "tongue" only in the Smoker's: the Smoker's note leads.
        smoker = _card(24, "versus", "Playing as the Smoker", "Stay out of sight and pull a survivor away with the tongue.")
        names = self.fuse_described("clawing and tongue when I'm on the infected team", extra=(smoker,))
        self.assertEqual(names[0], "Playing as the Smoker")

    def test_a_word_no_playing_as_note_holds_changes_nothing(self):
        self.assertEqual(
            self.fuse_described("any tips for sneaking well when I'm on the infected team")[0], "Infected team combinations"
        )

    def test_a_mode_word_without_a_side_changes_nothing(self):
        # "versus" names a mode, not the player's side; "infected team", "as the infected" and
        # "playing as" are the phrases that do.
        self.assertEqual(self.fuse_described("versus pounce tips")[0], "Infected team combinations")

    def test_a_survivor_asking_about_the_infected_team_is_not_on_its_side(self):
        # "infected team" as the thing being fought: the Hunter's note is not what they asked for.
        self.assertEqual(
            self.fuse_described("how can I trick the infected team when they pounce")[0], "Infected team combinations"
        )

    def test_without_a_side_the_word_alone_changes_nothing(self):
        # No "infected team", no "playing as": a question about pouncing could be asked by a survivor.
        self.assertEqual(self.fuse_described("any tips for pouncing well")[0], "Infected team combinations")

    def test_the_words_that_name_the_side_are_never_the_word_that_picks_the_note(self):
        # "infected" and "team" sit in the Hunter's text and in no other Playing-as note's text here,
        # and in no title; they say the side, not the special, so they must not pick a note.
        pool = [_card(20, "versus", "Dead Center ambush spots", "Wait in the water."),
                _card(31, "versus", "Playing as the Tank", "Charge in and pound the lead survivor."),
                _card(32, "versus", "Playing as the Hunter", "Pick off the straggler on the infected team.")]
        vectors = {20: [1.0, 0.0], 31: [0.9, 0.43], 32: [0.8, 0.6]}
        fused = _fuse_cards_by_rrf(pool, QUERY_VECTOR, vectors, top_k=3, question="any tips when I'm on the infected team")
        self.assertEqual(fused[0].name, "Dead Center ambush spots")

    def test_a_title_only_partly_spelled_out_changes_nothing(self):
        self.assertEqual(self.fuse("how do survivors deal with a hunter in versus")[0], "Surviving Hunters and Jockeys")

    # The same notes with their own words (shortened from the library), for the questions that
    # describe a note without spelling its title out.
    TEAM_COMBOS = _card(20, "versus", "Infected team combinations", "Coordinating their attacks is the most important thing for the infected side.")
    SCAVENGE = _card(21, "versus", "Scavenge as the infected team", "A plain claw or punch only delays it, and a pounce also makes them drop the can.")
    DESCRIBED_HUNTER = _card(22, "versus", "Playing as the Hunter", "Pounce damage scales with distance. The melee claw reads as horde damage.")
    DESCRIBED_TANK = _card(23, "versus", "Playing as the Tank", "Throw rocks, then charge. A swing of the claw sends a survivor flying.")
    DESCRIBED_VECTORS = {20: [1.0, 0.0], 21: [0.95, 0.31], 22: [0.8, 0.6], 23: [0.7, 0.71]}

    def fuse_described(self, question: str, top_k: int = 3, extra=()) -> list[str]:
        pool = [self.TEAM_COMBOS, self.SCAVENGE, self.DESCRIBED_HUNTER, self.DESCRIBED_TANK, *extra]
        vectors = {**self.DESCRIBED_VECTORS, **{c.section_id: [0.6, 0.8] for c in extra}}
        fused = _fuse_cards_by_rrf(pool, QUERY_VECTOR, vectors, top_k=top_k, question=question)
        return [c.name for c in fused]


class SpeedMergeTests(unittest.TestCase):
    """Speed mode does no meaning search and never reaches the blend: it keeps the word order and
    cuts to one note. The same rule applies there (plan 104, lane V4)."""

    WORD_ORDER = [SURVIVING, BOOMER, TANK, PLAYING_AS]

    def speed(self, question: str, cards=None, top_k: int = 1) -> list[str]:
        merged = _merge_preferred_first_demoted(cards or self.WORD_ORDER, [], set(), top_k=top_k, question=question)
        return [c.name for c in merged]

    def test_without_the_question_the_word_order_stands(self):
        self.assertEqual(self.speed(""), ["Surviving the Tank"])

    def test_a_plain_tank_question_attaches_the_game_s_own_note(self):
        self.assertEqual(self.speed("how to beat tank"), ["Tank"])

    def test_a_question_that_names_the_mode_keeps_the_versus_note(self):
        self.assertEqual(self.speed("how to beat the tank in versus"), ["Surviving the Tank"])

    def test_the_note_is_found_even_when_it_sits_far_down_the_word_list(self):
        filler = [_card(10 + i, "item", f"Item {i}") for i in range(12)]
        self.assertEqual(self.speed("how to beat tank", [SURVIVING, *filler, TANK]), ["Tank"])


class QuestionNamesAModeTests(unittest.TestCase):
    def test_words_and_phrases_that_name_a_mode_or_a_side(self):
        for question in (
            "tips for playing as the hunter in versus",
            "tank vs save it",
            "best survival spot",
            "realism rules",
            "dead center callouts",
            "how do we play as the infected",
            "infected team combos",
        ):
            with self.subTest(question=question):
                self.assertTrue(_question_names_a_mode(question))

    def test_a_plain_question_about_a_character_names_neither(self):
        for question in ("how to beat tank", "hunter pounce spots for full damage", "what does the special infected do", ""):
            with self.subTest(question=question):
                self.assertFalse(_question_names_a_mode(question))


class AskPathTests(unittest.TestCase):
    """The question from the Ask box, through the real library and the blend, with the meaning
    search's numbers made up (the survivors' note is the best meaning match, like on the PC)."""

    @classmethod
    def setUpClass(cls):
        cls._tmp = tempfile.TemporaryDirectory()
        cls.settings = build_real_library(cls._tmp.name)
        with sqlite3.connect(resolve_corpus_db_path(cls.settings)) as db:
            rows = db.execute("SELECT section_id, name FROM sections WHERE game_id = 3").fetchall()
        # Boomer's note shares words with the question but not its meaning (the PC's numbers: 15th of 24).
        favourites = {
            "Surviving the Tank": [1.0, 0.0], "Playing as the Tank": [0.97, 0.24], "Tank": [0.95, 0.31], "Boomer": [-1.0, 0.0],
            # The Strategy Hunter question measured on the PC: the survivors' note ahead of the player's.
            "Surviving Hunters and Jockeys": [1.0, 0.0], "Playing as the Hunter": [0.6, 0.8], "Hunter": [0.8, 0.6],
            # The Deck's third note on a plain Tank question (plan 104, block D1).
            "Versus special infected spawn order and mixes": [0.9, 0.43],
        }
        cls.vectors = {sid: favourites.get(name, [0.0, 1.0]) + [0.0] * 766 for sid, name in rows}

    @classmethod
    def tearDownClass(cls):
        close_connection(resolve_corpus_db_path(cls.settings))
        cls._tmp.cleanup()

    def attached(self, question: str) -> list[str]:
        with mock.patch(f"{_SERVICE}.nomic_embed_available", return_value=True), mock.patch(
            f"{_SERVICE}.corpus_has_usable_section_vectors", return_value=True
        ), mock.patch(f"{_SERVICE}.corpus_embedding_compatible", return_value=True), mock.patch(
            f"{_SERVICE}.embed_texts", return_value=[[1.0, 0.0] + [0.0] * 766]
        ), mock.patch(f"{_SERVICE}._vector_recall_sections", return_value=([], self.vectors)):
            result = retrieve_knowledge_context(
                {**self.settings, "rag_hybrid_retrieval_enabled": True},
                ask_mode="strategy",
                question=question,
                app_id=LEFT_4_DEAD_2,
                app_name="",
                text_resolved_title="",
                domain="strategy",
                pc_ip="127.0.0.1:11434",
            )
        self.assertEqual(result.retrieval_method, "hybrid")
        return [m.group(1) for m in HEADER_RE.finditer(result.text_block or "")]

    def test_how_to_beat_tank_attaches_the_tank_note_first(self):
        names = self.attached("how to beat tank")
        self.assertEqual(names[0], "Tank")
        self.assertNotIn("Surviving the Tank", names)

    def test_a_plain_tank_question_attaches_no_versus_note_but_the_tank_players(self):
        names = self.attached("what is a good way to deal with a Tank when one shows up")
        self.assertEqual(names[0], "Tank")
        self.assertNotIn("Versus special infected spawn order and mixes", names)
        self.assertNotIn("Holding out in Survival mode", names)

    def test_a_hunter_question_from_the_infected_side_attaches_playing_as_the_hunter_first(self):
        names = self.attached("tips for playing as the hunter in versus")
        self.assertEqual(names[0], "Playing as the Hunter")

    def test_the_same_question_with_versus_in_it_attaches_the_versus_note_first(self):
        self.assertEqual(self.attached("how to beat tank in versus")[0], "Surviving the Tank")

    def test_a_pouncing_question_from_the_infected_team_attaches_playing_as_the_hunter_first(self):
        # Plan 107, lane KA: the Deck's question. The infected-team notes' titles held the first three.
        names = self.attached("any tips for pouncing well when I'm on the infected team")
        self.assertEqual(names[0], "Playing as the Hunter")


if __name__ == "__main__":
    unittest.main()
