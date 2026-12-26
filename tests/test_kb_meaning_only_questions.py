"""Title: The meaning-only test questions really are ones the word search cannot answer

Purpose: Hold the search test's rows marked `meaning_only` to their promise: there are at least
thirty of them, none shares a content word with its note's name or text, and the word search alone
does not put the note in the first three.
Used for: the question files read by scripts/lib/kb_eval_fixture.py.
Solves: A note gaining the words its question uses, so that a row meant to measure the meaning
search alone starts measuring the word search too, with nothing to say so.
Does not: Run the meaning search or score it (scripts/kb/eval_kb_embed_models.py does).
"""

import re
import tempfile
import unittest

from backend.knowledge.kb_not_in_notes_notice import _content_words, _word_stems
from backend.knowledge.knowledge_base_service import (
    close_connection,
    resolve_corpus_db_path,
    retrieve_knowledge_context,
)
from build_rag_db_loader import load_build_rag_db
from kb_keyword_corpus_support import build_keyword_corpus
from script_loader import load_script

_HEADER_RE = re.compile(r"^\[.*: (.*?)\].*\(trust: [^)]+\)\s*$", re.M)
# A joining word one older question shares with its note; it names nothing the question is about.
_JOINING_WORDS = _word_stems({"while"})


def _marked_rows() -> list[dict]:
    rows = load_script("kb_eval_fixture").load_eval_fixture()["queries"]
    return [r for r in rows if r.get("meaning_only")]


class MeaningOnlyQuestionTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.rows = _marked_rows()
        seed = load_build_rag_db().load_strategy_seed()
        cls.games, cls.aliases, cls.sections = seed["games"], seed["aliases"], seed["sections"]
        cls._tmp = tempfile.TemporaryDirectory()
        cls.settings = build_keyword_corpus(cls._tmp, with_notes_folder=True)

    @classmethod
    def tearDownClass(cls):
        close_connection(resolve_corpus_db_path(cls.settings))
        cls._tmp.cleanup()

    def _game_id(self, row: dict) -> int:
        """The game a row is asked in: by AppID, else by the name its shortcut carries."""
        app_id, shortcut = row.get("app_id") or "", row.get("shortcut") or ""
        for game in self.games:
            if (app_id and game["app_id"] == app_id) or game["canonical_title"] == shortcut:
                return game["game_id"]
        for alias in self.aliases:
            if alias["alias"] == shortcut.lower():
                return alias["game_id"]
        raise AssertionError(f"{row['id']}: no game for app_id {app_id!r} / shortcut {shortcut!r}")

    def test_there_are_at_least_thirty_of_them(self):
        self.assertGreaterEqual(len(self.rows), 30)

    def test_none_shares_a_content_word_with_its_note(self):
        for row in self.rows:
            with self.subTest(row=row["id"]):
                game_id = self._game_id(row)
                notes = [
                    s
                    for s in self.sections
                    if s["game_id"] == game_id and s["name"] == row["expect_section"]
                ]
                self.assertTrue(notes, "the row's note does not exist")
                note_words = _content_words(" ".join(f"{s['name']} {s['card']}" for s in notes))
                shared = _word_stems(_content_words(row["query"])) & _word_stems(note_words)
                self.assertEqual(shared - _JOINING_WORDS, set())

    def test_the_word_search_alone_does_not_find_the_note(self):
        for row in self.rows:
            with self.subTest(row=row["id"]):
                shortcut = row.get("shortcut") or ""
                result = retrieve_knowledge_context(
                    self.settings,
                    ask_mode="strategy",
                    question=row["query"],
                    app_id=row.get("app_id") or "",
                    app_name=shortcut,
                    shortcut_name=shortcut,
                    domain="strategy",
                    pc_ip="",
                )
                first_three = _HEADER_RE.findall(result.text_block or "")[:3]
                self.assertNotIn(row["expect_section"], first_three)


if __name__ == "__main__":
    unittest.main()
