"""Title: A running game gets its notes when its name carries the file's own tags

Purpose: Pin that a game added to Steam from a file, "Yoshi's Story (USA)" or "Doom 64 (Europe)
(v1.1)", gets that game's notes, and that a bracket which may mean a different game (a year, a
hack, a demo) is left alone.
Used for: knowledge_base_game_match.py `_resolve_game_id`, the path for the name Steam reports.
Solves: Plan 114 lane YS2. The tags stayed in the name, so it equalled no title or nickname and
no notes attached, whatever was typed.
Does not: Cover punctuation (test_kb_running_game_punctuation.py does), or meaning search (no
vectors are built here).
"""

import sqlite3
import unittest

import test_kb_running_game_punctuation as punctuation
from backend.knowledge.knowledge_base_game_match import _resolve_game_id
from backend.knowledge.knowledge_base_service import retrieve_knowledge_context
from test_kb_typed_game_name_search import _HEADER_RE, _CorpusCase

SHORTCUT_APP_ID = punctuation.SHORTCUT_APP_ID

TAGGED_NAMES = {
    "Yoshi's Story (USA)": "Yoshi's Story",
    "Yoshi's Story (U) [!]": "Yoshi's Story",
    "Paper Mario - The Thousand-Year Door (USA)": "Paper Mario: The Thousand-Year Door",
    "Super Smash Bros. Melee (USA) (En,Ja)": "Super Smash Bros. Melee",
    "Pikmin 2 (En,Fr,De,Es,It)": "Pikmin 2",
    "Doom 64 (Europe) (v1.1)": "Doom 64",
    "Super Mario 64 (Japan, USA) (Virtual Console)": "Super Mario 64",
    "Mario Kart 64 (USA) (Rev 1)": "Mario Kart 64",
    "Donkey Kong 64 (E) (M3) [f1]": "Donkey Kong 64",
    "Mario Party 6 (USA) (Disc 1)": "Mario Party 6",
    "Diddy Kong Racing [U] (V1.1) [b1]": "Diddy Kong Racing",
    "OOT (PAL) (Rev A)": "The Legend of Zelda: Ocarina of Time",
}

# Brackets that can mean another game, or another cut of it. The notes may not fit, so no match.
NOT_FILE_TAGS = ("(2005)", "(Remake)", "(Demo)", "(Beta)", "(Hack)", "(Randomizer)", "[h1]", "(USA, Hack)")

FILE_TAGS = ("(USA)", "(U) [!]", "(Europe) (v1.1)", "(En,Fr,De)", "(Japan, USA) (Virtual Console)", "(Disc 1)")


class RunningGameFileTagTests(_CorpusCase):
    # The whole library with data/kb/notes/, where the Yoshi's Story boss notes live.
    with_notes_folder = True

    # Read the found game's title, and list the library's names, exactly as the punctuation tests do.
    title_found = punctuation.RunningGamePunctuationTests.title_found
    seed_names = punctuation.RunningGamePunctuationTests.seed_names

    def found_id(self, name: str):
        return _resolve_game_id(self.conn, app_id=SHORTCUT_APP_ID, app_name=name, shortcut_name="")[0]

    def test_a_boss_question_with_a_tagged_yoshis_story_running_uses_a_yoshi_note(self):
        result = retrieve_knowledge_context(
            self.settings,
            ask_mode="strategy",
            question="how do I beat Don Bongo",
            app_id=SHORTCUT_APP_ID,
            app_name="Yoshi's Story (USA)",
            domain="strategy",
            pc_ip="",
        )
        names = [m.group(1) for m in _HEADER_RE.finditer(result.text_block or "")]
        self.assertIn("Don Bongo", names)

    def test_each_tagged_name_is_recognised_as_the_running_or_shortcut_name(self):
        for name, title in TAGGED_NAMES.items():
            with self.subTest(name=name):
                self.assertEqual(self.title_found(app_name=name), title)
                self.assertEqual(self.title_found(shortcut_name=name), title)

    def test_every_library_name_with_tags_finds_its_own_game(self):
        for name, own_id in self.seed_names():
            for tag in FILE_TAGS:
                with self.subTest(name=name, tag=tag):
                    self.assertEqual(self.found_id(f"{name} {tag}"), own_id)

    def test_a_bracket_that_may_mean_another_game_is_kept(self):
        for name, _own_id in self.seed_names():
            for tag in NOT_FILE_TAGS:
                for typed in (f"{name} {tag}", f"{name} {tag} (USA)"):
                    with self.subTest(typed=typed):
                        self.assertIsNone(self.found_id(typed))

    def test_a_game_the_library_does_not_hold_stays_unrecognised_with_tags(self):
        for name in ("Yoshi's Island (USA)", "Doom (USA)", "Mario Party 4 (USA)", "Paper Mario (USA)", "(USA) [!]"):
            with self.subTest(name=name):
                self.assertIsNone(self.found_id(name))


# A file list sorts by the first real word, so the article follows the first part of the name.
ARTICLE_LAST_NAMES = {
    "Legend of Zelda, The - Ocarina of Time (USA)": "The Legend of Zelda: Ocarina of Time",
    "Legend of Zelda, The - Ocarina of Time": "The Legend of Zelda: Ocarina of Time",
    "Sims 4, The": "The Sims 4",
    "Elder Scrolls V, The - Skyrim Special Edition (Europe) (v1.1)": "The Elder Scrolls V: Skyrim Special Edition",
}


class ArticleLastTests(_CorpusCase):
    with_notes_folder = True

    title_found = punctuation.RunningGamePunctuationTests.title_found
    seed_names = punctuation.RunningGamePunctuationTests.seed_names

    def found_id(self, name: str):
        return _resolve_game_id(self.conn, app_id=SHORTCUT_APP_ID, app_name=name, shortcut_name="")[0]

    def test_a_name_with_the_article_moved_back_is_recognised(self):
        for name, title in ARTICLE_LAST_NAMES.items():
            with self.subTest(name=name):
                self.assertEqual(self.title_found(app_name=name), title)
                self.assertEqual(self.title_found(shortcut_name=name), title)

    def test_no_library_name_in_that_form_finds_another_game(self):
        for name, own_id in self.seed_names():
            words = name.split(" ", 1)
            moved = len(words) == 2 and words[0].lower() in ("the", "a", "an")
            body = words[1] if moved else name
            article = words[0] if moved else "The"
            head, colon, tail = body.partition(":")
            for typed in (f"{body}, {article}", f"{head}, {article}{' -' if colon else ''}{tail} (USA)"):
                with self.subTest(typed=typed):
                    if moved:
                        self.assertEqual(self.found_id(typed), own_id)
                    else:
                        self.assertIn(self.found_id(typed), (own_id, None))

    def test_a_game_the_library_does_not_hold_stays_unrecognised(self):
        for name in ("Legend of Zelda, The - Majora's Mask (USA)", "Legend of Zelda, The (USA)"):
            with self.subTest(name=name):
                self.assertIsNone(self.found_id(name))


class FullNameFirstTests(unittest.TestCase):
    """A made-up library holding two games told apart only by what is in the brackets."""

    def setUp(self):
        self.conn = sqlite3.connect(":memory:")
        self.conn.row_factory = sqlite3.Row
        self.addCleanup(self.conn.close)
        self.conn.execute("CREATE TABLE games (game_id INTEGER, app_id TEXT, canonical_title TEXT)")
        self.conn.execute("CREATE TABLE aliases (alias_normalized TEXT, game_id INTEGER)")
        self.conn.executemany(
            "INSERT INTO games VALUES (?, NULL, ?)",
            [(1, "Resident Evil 4"), (2, "Resident Evil 4 (2005)"), (3, "Sonic (Europe)"), (4, "Sonic"),
             (5, "Thing, The"), (6, "The Thing")],
        )

    def found_id(self, app_name: str, shortcut_name: str = ""):
        return _resolve_game_id(self.conn, app_id="", app_name=app_name, shortcut_name=shortcut_name)[0]

    def test_a_year_picks_between_two_games(self):
        self.assertEqual(self.found_id("Resident Evil 4"), 1)
        self.assertEqual(self.found_id("Resident Evil 4 (2005)"), 2)
        self.assertEqual(self.found_id("Resident Evil 4 (2005) (USA)"), 2)
        self.assertEqual(self.found_id("Resident Evil 4 (USA)"), 1)

    def test_a_title_that_really_ends_in_a_tag_keeps_its_own_match(self):
        self.assertEqual(self.found_id("Sonic (Europe)"), 3)

    def test_the_name_as_it_stands_beats_the_article_moved_to_the_front(self):
        self.assertEqual(self.found_id("Thing, The"), 5)
        self.assertEqual(self.found_id("Thing, The (USA)"), 5)

    def test_the_shortcuts_full_name_beats_the_running_name_with_its_tags_cut(self):
        self.assertEqual(self.found_id("Sonic (USA)", shortcut_name="Sonic (Europe)"), 3)


class NumberedGamesThatShareAPlainName(unittest.TestCase):
    """The US "Final Fantasy III" and "II" and the Japanese "Super Mario Bros. 2" are other games than
    the plain names. A library note for the plain name must not reach them."""

    def setUp(self):
        self.conn = sqlite3.connect(":memory:")
        self.conn.row_factory = sqlite3.Row
        self.addCleanup(self.conn.close)
        self.conn.execute("CREATE TABLE games (game_id INTEGER, app_id TEXT, canonical_title TEXT)")
        self.conn.execute("CREATE TABLE aliases (alias_normalized TEXT, game_id INTEGER)")
        self.conn.executemany(
            "INSERT INTO games VALUES (?, NULL, ?)",
            [(1, "Final Fantasy III"), (2, "Final Fantasy II"), (3, "Super Mario Bros. 2")],
        )

    def found_id(self, app_name: str):
        return _resolve_game_id(self.conn, app_id="", app_name=app_name, shortcut_name="")[0]

    def test_the_three_keep_their_tag_and_get_no_note_of_the_plain_name(self):
        for name in ("Final Fantasy III (USA)", "Final Fantasy III (U) [!]", "Final Fantasy III (USA) (Rev 1)",
                     "Final Fantasy II (USA)", "Super Mario Bros. 2 (Japan)", "Super Mario Bros. 2 (J) (V1.0)"):
            with self.subTest(name=name):
                self.assertIsNone(self.found_id(name))

    def test_the_same_tag_of_another_country_still_comes_off(self):
        for name, own_id in (("Final Fantasy III (Japan)", 1), ("Final Fantasy II (Japan)", 2),
                             ("Super Mario Bros. 2 (USA)", 3), ("Final Fantasy III", 1),
                             ("Final Fantasy III (Rev 1)", 1)):
            with self.subTest(name=name):
                self.assertEqual(self.found_id(name), own_id)


if __name__ == "__main__":
    unittest.main()
