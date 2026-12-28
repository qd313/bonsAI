"""Title: Asking for the list of bosses, on the real ask path

Purpose: One question asked of the whole shipped library with a stand-in AI that answers piece by piece.
Used for: test_boss_list_answer.py and test_boss_list_unnoted.py.
Solves: Both built the same library and asked in the same words.
Does not: Hold a test of its own.
"""

from __future__ import annotations

import shutil
import tempfile
import time
import unittest

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from kb_real_library_support import build_real_library  # noqa: E402
from no_ai_here import stand_in_for_side_questions  # noqa: E402
from plugin_settings_file_harness import PluginSettingsFileMixin  # noqa: E402
from test_held_back_notes_cover_the_live_answer import RID, ask_piece_by_piece  # noqa: E402

from backend.knowledge import kb_followup_memory  # noqa: E402
from backend.knowledge.knowledge_base_service import close_connection, resolve_corpus_db_path  # noqa: E402


class AsksTheLibrary(PluginSettingsFileMixin, unittest.IsolatedAsyncioTestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.root = tempfile.mkdtemp(prefix="boss-list-")
        cls.library = build_real_library(cls.root)

    @classmethod
    def tearDownClass(cls) -> None:
        close_connection(resolve_corpus_db_path(cls.library))
        shutil.rmtree(cls.root, ignore_errors=True)

    def setUp(self) -> None:
        stand_in_for_side_questions(self)
        self.addCleanup(kb_followup_memory.forget)
        kb_followup_memory.forget()

    async def _ask(self, question: str, answer: str, game: dict, step: int = 1, ask: dict | None = None, **settings):
        self.start_plugin_with_settings_file()
        self._write_settings({
            "latency_timeouts_custom_enabled": False, "input_sanitizer_user_disabled": False, "capabilities": {},
            **self.library, **settings,
        })
        self.plugin._background_state = {"status": "pending", "request_id": RID, "started_at": time.time()}
        self.plugin._reset_partial_stream_snapshot(RID)
        polls, result, _sent = await ask_piece_by_piece(
            self.plugin, question, answer, "I list them.", step=step, **game, **(ask or {})
        )
        return [str(poll.get("partial_response") or "") for poll in polls], result
