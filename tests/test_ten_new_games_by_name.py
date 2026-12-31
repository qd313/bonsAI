"""Title: Each of the ten games of December 2026 is found by the names players use, and only that game

Purpose: Several of the new names sit inside, or beside, the name of a game the library already had: "Hollow Knight:
Silksong", "Grand Theft Auto VI", "Slay the Spire 2". A question typed with nothing running, and a shortcut's name, must
land on the right one.
Used for: the `games` and `aliases` lists of the new files in data/kb/notes/ and the story table in
backend/spoilers/spoiler_title_profiles.py.
Solves: "How do I beat Lace in Hollow Knight: Silksong" was answered from the first Hollow Knight's notes.
Does not: Test which note comes up (tests/fixtures/kb_eval/).
"""

from __future__ import annotations

import shutil
import sqlite3
import tempfile
import unittest

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from kb_real_library_support import build_real_library  # noqa: E402

from backend.knowledge.knowledge_base_game_match import _resolve_game_id, resolve_title_from_question  # noqa: E402
from backend.knowledge.knowledge_base_schema import resolve_corpus_db_path  # noqa: E402
from backend.spoilers.spoiler_title_profiles import protected_title_named_in_question  # noqa: E402

ASKED = {
    "How do I beat Lace in Hollow Knight: Silksong?": "Hollow Knight: Silksong",
    "silksong: how do i heal": "Hollow Knight: Silksong",
    "how do i beat the false knight in hollow knight": "Hollow Knight",
    "best weapon in gta 6": "Grand Theft Auto VI",
    "GTA VI how do I lose the cops": "Grand Theft Auto VI",
    "how do i make money in Grand Theft Auto VI": "Grand Theft Auto VI",
    "how do i make money in gta 5": "Grand Theft Auto V",
    "gta iv: how do i take a taxi": "Grand Theft Auto IV",
    "Slay the Spire 2 ironclad tips": "Slay the Spire 2",
    "sts2 best relics": "Slay the Spire 2",
    "how do i kill a griffin in the witcher 3": "The Witcher 3: Wild Hunt",
    "witcher 3 how does quen work": "The Witcher 3: Wild Hunt",
    "monster hunter world anjanath weakness": "Monster Hunter: World",
    "Anjanath in Monster Hunter: World": "Monster Hunter: World",
    "elden ring margit help": "Elden Ring",
    "stardew how do i fish": "Stardew Valley",
    "vampire survivors evolutions": "Vampire Survivors",
    "dave the diver giant squid": "Dave the Diver",
    "cult of the lamb how do sermons work": "Cult of the Lamb",
}
# What a shortcut or Steam may call them.
RUNNING = {
    "Grand Theft Auto VI": "Grand Theft Auto VI",
    "GTA 6": "Grand Theft Auto VI",
    "GTA VI": "Grand Theft Auto VI",
    "GTA6": "Grand Theft Auto VI",
    "ELDEN RING": "Elden Ring",
    "MONSTER HUNTER: WORLD": "Monster Hunter: World",
    "Hollow Knight: Silksong": "Hollow Knight: Silksong",
    "DAVE THE DIVER": "Dave the Diver",
}


class TheTenGamesByName(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.root = tempfile.mkdtemp(prefix="ten-games-")
        cls.addClassCleanup(shutil.rmtree, cls.root, ignore_errors=True)
        cls.settings = build_real_library(cls.root)

    def test_a_typed_name_finds_its_own_game(self) -> None:
        for question, title in ASKED.items():
            with self.subTest(question):
                self.assertEqual(resolve_title_from_question(self.settings, question), title)

    def test_a_running_name_finds_its_own_game(self) -> None:
        conn = sqlite3.connect(resolve_corpus_db_path(self.settings))
        conn.row_factory = sqlite3.Row
        self.addCleanup(conn.close)
        titles = dict(conn.execute("SELECT game_id, canonical_title FROM games").fetchall())
        for name, title in RUNNING.items():
            with self.subTest(name):
                game_id, _how = _resolve_game_id(conn, app_id="", app_name=name, shortcut_name="")
                self.assertEqual(titles.get(game_id), title)

    def test_the_story_table_names_silksong_and_not_the_first_game(self) -> None:
        self.assertEqual(protected_title_named_in_question("Lace in Hollow Knight: Silksong"), "hollow knight: silksong")
        self.assertEqual(protected_title_named_in_question("the bosses of hollow knight"), "hollow knight")


if __name__ == "__main__":
    unittest.main()
