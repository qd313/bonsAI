"""
Title: "My Deck runs hot" reaches the heat tips

Purpose: The tip sheet has tips for a Deck that runs hot, but no rule listed the word "hot", so
         "my Deck runs hot" searched the game notes and never saw them.
Used for: py_modules/backend/knowledge/compat_topic_router.py, plan 118 package 9.
Solves: Pins both directions: the Deck's own heat reaches the tips, and hot things inside a game
        (lava, a card deck on a winning streak) do not.
Does not: Judge the AI's answer, or try to tell a card deck from the Steam Deck.
"""

import json
import re
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
for _entry in (str(REPO_ROOT / "py_modules"), str(REPO_ROOT / "tests")):
    if _entry not in sys.path:
        sys.path.insert(0, _entry)

from backend.knowledge.compat_topic_router import (  # noqa: E402
    match_compat_corpus_topics,
    question_targets_compat_corpus,
)
from backend.knowledge.knowledge_base_service import (  # noqa: E402
    close_connection,
    resolve_corpus_db_path,
    retrieve_knowledge_context,
    should_retrieve_knowledge,
)
from build_rag_db_loader import load_build_rag_db  # noqa: E402

TIPS_FILE = REPO_ROOT / "data" / "kb" / "compat_patterns.json"
HEAT_TIP_WORDS = "Deck feels hot or the fan is loud"

HOT_DECK = (
    "My Deck runs hot",
    "my deck gets really hot",
    "why does my Steam Deck get so hot",
    "how hot does the Deck get",
    "my deck's running hot in Elden Ring",
    "the handheld is getting very warm",
    "my deck keeps heating up",
    "the back of my deck feels warm",
    "is the deck supposed to get this hot",
    "my deck got really hot",
    "my deck is burning hot",
    "does the deck normally run this hot",
)

NOT_THE_DECKS_HEAT = (
    "how do I get past the hot lava on the second floor",
    "is my deck good enough for the hot springs boss",
    "my deck is on a hot streak, what should I cut",
    "my deck is hot garbage, how do I fix it",
    "the deck of the ship is hot, where do I go",
    "my fire deck has a hot hand",
)


class HotDeckRoutesTests(unittest.TestCase):
    def test_the_decks_own_heat_reaches_the_tips_with_and_without_a_game(self):
        for question in HOT_DECK:
            for game in (False, True):
                with self.subTest(question=question, game_in_context=game):
                    self.assertIn("performance", match_compat_corpus_topics(question))
                    self.assertTrue(question_targets_compat_corpus(question, game_in_context=game))

    def test_hot_things_in_a_game_stay_game_questions(self):
        for question in NOT_THE_DECKS_HEAT:
            with self.subTest(question=question):
                self.assertNotIn("performance", match_compat_corpus_topics(question))
                self.assertFalse(question_targets_compat_corpus(question, game_in_context=True))


class HotDeckAttachesTheHeatTipTests(unittest.TestCase):
    """The level the Deck check looks at: the tip that goes along with the question."""

    @classmethod
    def setUpClass(cls):
        cls._tmp = tempfile.TemporaryDirectory()
        root = Path(cls._tmp.name)
        data_dir = root / "kb_data"
        data_dir.mkdir()
        (data_dir / "strategy_seed.json").write_text(
            json.dumps({"games": [], "aliases": [], "sections": [], "genre_patterns": []}), encoding="utf-8"
        )
        shutil.copy(TIPS_FILE, data_dir / "compat_patterns.json")
        builder = load_build_rag_db()
        builder.KB_DATA_DIR = data_dir
        builder._list_installed_ollama_tags = lambda *args, **kwargs: []  # never reach Ollama
        builder.build_corpus(root / "out", seed=True, allow_missing_embeddings=True)
        cls.settings = {
            "use_local_knowledge_base": True,
            "rag_hybrid_retrieval_enabled": False,
            "rag_corpus_path": str(root / "out"),
        }

    @classmethod
    def tearDownClass(cls):
        close_connection(resolve_corpus_db_path(cls.settings))
        cls._tmp.cleanup()

    def _attached(self, question: str, app_id: str, app_name: str) -> str:
        should_run, domain = should_retrieve_knowledge(
            use_local_knowledge_base=True, ask_mode="speed", question=question, app_id=app_id, app_name=app_name
        )
        self.assertTrue(should_run, question)
        self.assertEqual(domain, "compat", question)
        result = retrieve_knowledge_context(
            self.settings,
            ask_mode="speed",
            question=question,
            app_id=app_id,
            app_name=app_name,
            text_resolved_title="",
            domain=domain,
            pc_ip="",
        )
        return re.sub(r"\s+", " ", result.text_block or "")

    def test_my_deck_runs_hot_gets_the_heat_tip(self):
        for app_id, app_name in (("", ""), ("367520", "Hollow Knight")):
            for question in ("My Deck runs hot", "why does my Steam Deck get so hot"):
                with self.subTest(question=question, game=app_name):
                    self.assertIn(HEAT_TIP_WORDS, self._attached(question, app_id, app_name))


if __name__ == "__main__":
    unittest.main()
