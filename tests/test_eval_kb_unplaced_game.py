"""Title: The search test attaches nothing for a game it cannot place

Purpose: Pin that scripts/kb/eval_kb_embed_models.py scores a question the way a player gets it:
when the running game is not in the library, no game note attaches, by any way of searching that
the script has.
Used for: scripts/kb/eval_kb_embed_models.py `_keyword_retrieve`, `_hybrid_retrieve` and
`_vector_only_for_case`, held against knowledge_base_service.py `retrieve_knowledge_context`.
Solves: The script searching every game's notes when it could not place one, so a score counted
hits a player never gets.
Does not: Touch Ollama. The meaning vectors here are made up; only which notes are searched matters.
"""

import sqlite3
import sys
import tempfile
import unittest

from backend.knowledge.knowledge_base_service import (
    close_connection,
    resolve_corpus_db_path,
    retrieve_knowledge_context,
)
from kb_keyword_corpus_support import build_keyword_corpus
from script_loader import load_script

LEFT_4_DEAD_2 = 3
QUESTION = "how do I beat the tank"
UNCOVERED = "Some Game Nobody Wrote Notes For"


class UnplacedGameAttachesNothingTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        # Cleanups run last in, first out: the connections close before the folder is removed.
        folder = tempfile.TemporaryDirectory()
        cls.addClassCleanup(folder.cleanup)
        cls.settings = build_keyword_corpus(folder, (LEFT_4_DEAD_2,))
        library = resolve_corpus_db_path(cls.settings)
        cls.addClassCleanup(close_connection, library)
        cls.conn = sqlite3.connect(library)
        cls.conn.row_factory = sqlite3.Row
        cls.addClassCleanup(cls.conn.close)
        cls.mod = load_script("eval_kb_embed_models", register=True)
        cls.addClassCleanup(sys.modules.pop, "eval_kb_embed_models", None)

    def _case(self, shortcut: str):
        return self.mod.QueryCase(
            case_id="c1",
            query=QUESTION,
            ask_mode="strategy",
            domain="strategy",
            app_id="",
            shortcut=shortcut,
            expect_topic="",
            expect_section="Tank",
            suite="s",
        )

    def _hybrid(self, shortcut: str, *, with_recall: bool):
        return self.mod._hybrid_retrieve(
            self.conn,
            self._case(shortcut),
            query_vector=[1.0, 0.0],
            vectors_by_id=self.mod.DomainVectors(compat={}, strategy={}),
            fts_k=12,
            top_k=3,
            with_recall=with_recall,
        )

    def test_the_plugin_attaches_nothing(self):
        result = retrieve_knowledge_context(
            self.settings,
            ask_mode="strategy",
            question=QUESTION,
            app_id="",
            app_name=UNCOVERED,
            shortcut_name=UNCOVERED,
            domain="strategy",
            pc_ip="",
        )
        self.assertFalse(result.attached)

    def test_the_word_search_of_the_script_attaches_nothing(self):
        cards = self.mod._keyword_retrieve(self.conn, self._case(UNCOVERED), fts_k=3, top_k=3)
        self.assertEqual([c.name for c in cards], [])

    def test_the_blend_of_the_script_attaches_nothing(self):
        for with_recall in (True, False):
            with self.subTest(with_recall=with_recall):
                cards = self._hybrid(UNCOVERED, with_recall=with_recall)
                self.assertEqual([c.name for c in cards], [])

    def test_a_placed_game_still_finds_its_note(self):
        word_search = self.mod._keyword_retrieve(self.conn, self._case("Left 4 Dead 2"), fts_k=3, top_k=3)
        for cards in (word_search, self._hybrid("Left 4 Dead 2", with_recall=True)):
            self.assertTrue(cards)
            self.assertEqual({c.game_id for c in cards}, {LEFT_4_DEAD_2})


if __name__ == "__main__":
    unittest.main()
