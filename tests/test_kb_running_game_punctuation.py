"""Title: A running game gets its notes when its name has punctuation in it

Purpose: Pin that a non-Steam game started under its real name, "Yoshi's Story", gets the
Yoshi's Story notes, and that the library's other punctuated titles are recognised from the
running name too.
Used for: knowledge_base_game_match.py `_resolve_game_id`, the path for the name Steam reports.
Solves: Plan 114 lane YS. The running name had its punctuation removed and the library's title did
not, so the two never matched and no notes attached, whatever was typed.
Does not: Cover a game named only in the question (test_kb_typed_game_name_search.py does), or
meaning search (no vectors are built here).
"""

import re
import unittest

from backend.knowledge.knowledge_base_game_match import _resolve_game_id
from backend.knowledge.knowledge_base_schema import normalize_alias
from backend.knowledge.knowledge_base_service import retrieve_knowledge_context
from test_kb_typed_game_name_search import _HEADER_RE, _CorpusCase

# A non-Steam shortcut's AppID is a large number Steam makes up; the library cannot know it.
SHORTCUT_APP_ID = "3000000000"

PUNCTUATED_TITLES = (
    "Yoshi's Story",
    "Baldur's Gate 3",
    "The Elder Scrolls V: Skyrim Special Edition",
    "Grand Theft Auto: San Andreas - The Definitive Edition",
    "Grand Theft Auto III - The Definitive Edition",
)


class RunningGamePunctuationTests(_CorpusCase):
    # The whole library with data/kb/notes/, where the Yoshi's Story boss notes live.
    with_notes_folder = True

    def title_found(self, app_name: str = "", shortcut_name: str = "") -> str:
        game_id, _ = _resolve_game_id(
            self.conn, app_id=SHORTCUT_APP_ID, app_name=app_name, shortcut_name=shortcut_name
        )
        if game_id is None:
            return ""
        row = self.conn.execute("SELECT canonical_title FROM games WHERE game_id = ?", (game_id,)).fetchone()
        return row["canonical_title"]

    def test_a_boss_question_with_yoshis_story_running_uses_a_yoshi_note(self):
        result = retrieve_knowledge_context(
            self.settings,
            ask_mode="strategy",
            question="how do I beat Don Bongo",
            app_id=SHORTCUT_APP_ID,
            app_name="Yoshi's Story",
            domain="strategy",
            pc_ip="",
        )
        names = [m.group(1) for m in _HEADER_RE.finditer(result.text_block or "")]
        self.assertIn("Don Bongo", names)

    def test_each_punctuated_title_is_recognised_as_the_running_name(self):
        for title in PUNCTUATED_TITLES:
            with self.subTest(title=title):
                self.assertEqual(self.title_found(app_name=title), title)

    def test_each_punctuated_title_is_recognised_as_the_shortcut_name(self):
        for title in PUNCTUATED_TITLES:
            with self.subTest(title=title):
                self.assertEqual(self.title_found(shortcut_name=title), title)

    def test_a_curly_apostrophe_or_a_missing_colon_makes_no_difference(self):
        self.assertEqual(self.title_found(app_name="Yoshi\u2019s Story"), "Yoshi's Story")
        self.assertEqual(
            self.title_found(app_name="The Elder Scrolls V Skyrim Special Edition"),
            "The Elder Scrolls V: Skyrim Special Edition",
        )

    def test_a_game_the_library_does_not_hold_stays_unrecognised(self):
        for name in ("Ys", "Ys VIII: Lacrimosa of DANA", "Yoshi's Island"):
            with self.subTest(name=name):
                self.assertEqual(self.title_found(app_name=name), "")

    def seed_names(self):
        """Every title and nickname in the library, with the game it belongs to."""
        return [
            (row[0], row[1])
            for row in self.conn.execute(
                "SELECT canonical_title, game_id FROM games "
                "UNION ALL SELECT alias_normalized, game_id FROM aliases"
            )
        ]

    def test_no_two_games_share_a_name_once_punctuation_is_gone(self):
        owners: dict[str, set] = {}
        for name, game_id in self.seed_names():
            for plain in (normalize_alias(name), normalize_alias(re.sub(r"[^\w\s]", "", name))):
                owners.setdefault(plain, set()).add(game_id)
        self.assertEqual({plain: ids for plain, ids in owners.items() if len(ids) > 1}, {})

    def test_no_name_in_the_library_finds_another_game(self):
        for name, own_id in self.seed_names():
            for typed in (name, re.sub(r"[^\w\s]", "", name), re.sub(r"[^\w\s]", " ", name)):
                with self.subTest(typed=typed):
                    found, _ = _resolve_game_id(
                        self.conn, app_id=SHORTCUT_APP_ID, app_name=typed, shortcut_name=""
                    )
                    self.assertIn(found, (own_id, None))


if __name__ == "__main__":
    unittest.main()
