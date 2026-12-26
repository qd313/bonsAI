"""Title: Asking about a Deep Rock Galactic: Survivor class by name finds the Classes note

Purpose: Pin what a player sees: with the game running, "gunner or scout" attaches the Classes note
first and the answer carries no "No close match" line. The note names the four classes; before, it
named none, so it shared no word with the question.
Used for: the Classes note of data/kb/strategy_seed.json, read by the plugin's word search and by
kb_not_in_notes_notice.py `should_show_no_close_match_notice_for_turn`.
Solves: A right note that reads as a wrong one because it never says the names players use.
Does not: Cover meaning search (no vectors are built here), or say anything about what each class
is good at; the note holds the names only.
"""

import json
import re
import tempfile
import unittest
from pathlib import Path

from backend.knowledge.kb_not_in_notes_notice import should_show_no_close_match_notice_for_turn
from backend.knowledge.knowledge_base_service import (
    close_connection,
    resolve_corpus_db_path,
    retrieve_knowledge_context,
)
from kb_keyword_corpus_support import build_keyword_corpus

DRG_APP_ID = "2321470"
DRG = "Deep Rock Galactic: Survivor"
_SEED = json.loads(
    (Path(__file__).resolve().parent.parent / "data" / "kb" / "strategy_seed.json").read_text(encoding="utf-8")
)
_DRG_ID = next(g["game_id"] for g in _SEED["games"] if g["app_id"] == DRG_APP_ID)
_CARDS = {s["name"]: s["card"] for s in _SEED["sections"] if s["game_id"] == _DRG_ID}
_HEADER_RE = re.compile(r"^\[.*: (.*?)\].*\(trust: [^)]+\)\s*$", re.M)


class ClassNamesFindTheClassesNoteTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls._tmp = tempfile.TemporaryDirectory()
        cls.settings = build_keyword_corpus(cls._tmp)

    @classmethod
    def tearDownClass(cls):
        close_connection(resolve_corpus_db_path(cls.settings))
        cls._tmp.cleanup()

    def _ask(self, question: str):
        """The notes one Strategy question attaches, and whether the line shows under its answer."""
        result = retrieve_knowledge_context(
            self.settings,
            ask_mode="strategy",
            question=question,
            app_id=DRG_APP_ID,
            app_name="",
            domain="strategy",
            pc_ip="",
        )
        names = [m.group(1) for m in _HEADER_RE.finditer(result.text_block or "")]
        line = should_show_no_close_match_notice_for_turn(
            ask_mode="strategy",
            kb_transparency={
                "kb_attached": True,
                "kb_domain": "strategy",
                "kb_best_meaning": None,
                "kb_top_card_keyword_score": result.top_card_keyword_score,
                "kb_notes": f"app_id:{DRG_APP_ID}",
                "kb_sources": [{"title": f"{DRG} — {n}"} for n in names],
            },
            kb_coverage_transparency={"kb_coverage_status": "sections"},
            text_resolved_title="",
            question_for_kb_search=question,
            kb_attached_notes=[{"name": n, "card": _CARDS[n], "game_title": DRG} for n in names],
        )
        return names, line

    def test_two_class_names_find_the_classes_note_with_no_line(self):
        for question in ("gunner or scout", "engineer or driller"):
            with self.subTest(question=question):
                names, line = self._ask(question)
                self.assertEqual(names[:1], ["Classes"])
                self.assertFalse(line)

    def test_each_class_name_alone_finds_the_classes_note(self):
        for name in ("gunner", "scout", "engineer", "driller"):
            with self.subTest(name=name):
                names, _ = self._ask(name)
                self.assertIn("Classes", names)


if __name__ == "__main__":
    unittest.main()
