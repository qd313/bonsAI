"""Title: A library that holds only the troubleshooting tips

Purpose: Build a word-search library from the real tips file alone, and ask it a question the way the plugin does, so a test can read what the AI would be sent.
Used for: tests/test_compat_patterns_mods.py and tests/test_deck_runs_hot.py.
Solves: They need the same set-up, without game notes and without Ollama: the builder is told there is no model, so nothing is embedded.
Does not: Hold a test itself. Not discovered as a test file (no test_ prefix).
"""

import json
import shutil
import tempfile
import unittest
from pathlib import Path

from backend.knowledge.knowledge_base_service import (
    close_connection,
    resolve_corpus_db_path,
    retrieve_knowledge_context,
    should_retrieve_knowledge,
)
from build_rag_db_loader import load_build_rag_db

TIPS_FILE = Path(__file__).resolve().parents[1] / "data" / "kb" / "compat_patterns.json"


class TipsOnlyLibraryTestCase(unittest.TestCase):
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

    def attached_text(self, question: str, ask_mode: str = "speed", *, app_id: str = "", app_name: str = "") -> str:
        """What the AI would be sent for this question, with no game running unless one is given."""
        should_run, domain = should_retrieve_knowledge(
            use_local_knowledge_base=True, ask_mode=ask_mode, question=question, app_id=app_id, app_name=app_name
        )
        self.assertTrue(should_run, question)
        self.assertEqual(domain, "compat", question)
        result = retrieve_knowledge_context(
            self.settings,
            ask_mode=ask_mode,
            question=question,
            app_id=app_id,
            app_name=app_name,
            text_resolved_title="",
            domain=domain,
            pc_ip="",
        )
        return result.text_block or ""
