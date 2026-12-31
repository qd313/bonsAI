"""Title: One whole Ask in a test, up to what is sent to the AI

Purpose: Runs a question through the real background Ask (``start_background_game_ai``), the real
prompt builder and the real Ollama service, and keeps every request that would have gone to the AI:
its messages, its thinking switch and its room for words.
Used for: ``test_ask_text_unchanged.py`` (twelve questions, letter for letter) and
``test_answer_plan_whole_ask.py`` (what Auto, Quick and Deep send).
Solves: Most tests stand in for the prompt or for the model call, so none of them saw the whole
text a question sends. Here only the network, the list of installed models and the memory reading
are stood in.
Does not: Test the answer. The stand-in AI always writes the same short line.
"""

from __future__ import annotations

import json
import os
import shutil
import tempfile
import unittest
from typing import Any, Optional
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from backend.ask import auto_mode_join as join  # noqa: E402
from backend.chats.chat_slot_service import create_slot, load_slot  # noqa: E402
from backend.ollama import ollama_memory_guard as guard  # noqa: E402
from backend.ollama.graphics_memory import GraphicsReading  # noqa: E402
from fake_ollama_stream import one_line_reply  # noqa: E402
from main import Plugin  # noqa: E402
from no_ai_here import stand_in_for_side_questions  # noqa: E402

DECK = "127.0.0.1:11434"
MODEL = "gemma4:e2b-it-qat"
GAME = {"appId": "2321470", "appName": "Deep Rock Galactic: Survivor"}


def _health() -> dict[str, Any]:
    return {"version": "0", "models": [MODEL], "model_sizes": {MODEL: 4336 * 1024 * 1024}, "ps_loaded": []}


class WholeAskHarness(unittest.IsolatedAsyncioTestCase):
    """One plugin with a temporary chat folder. ``self.settings`` is what a saved file would hold."""

    async def asyncSetUp(self) -> None:
        self.root = self.tmp = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.root, True)
        join.reset_for_tests()
        self.addCleanup(join.reset_for_tests)
        guard.reset_for_tests()
        self.addCleanup(guard.reset_for_tests)
        os.environ.pop(guard.MEMORY_LIMIT_ENV, None)
        self.sent: list[dict[str, Any]] = []
        self.settings: dict[str, Any] = {}
        self.answer = "Hit the weak spot."
        self.plugin = Plugin()

        async def load_settings() -> dict[str, Any]:
            # The new settings pass the clean-up only once it knows them, so they are laid on top.
            return {**Plugin._sanitize_settings(dict(self.settings)), **self.settings}

        async def no_log(*_a: Any, **_k: Any) -> None:
            return None

        self.plugin.load_settings = load_settings
        self.plugin._maybe_app_log = no_log

        def open_chat(request: Any, *_a: Any, **_k: Any) -> Any:
            self.sent.append(json.loads(request.data.decode("utf-8")))
            return one_line_reply(self.answer)

        service = "backend.ask.ollama_ask_service"
        for target in (
            patch.object(Plugin, "_chat_slots_settings_dir", side_effect=lambda: self.tmp),
            patch("backend.ask.ollama_chat_stream.open_reporting_socket", side_effect=open_chat),
            # Any other network call fails: a test must never reach a real AI on this PC.
            patch("urllib.request.urlopen", side_effect=OSError("no network in this test")),
            patch(f"{service}.list_installed_ollama_tags", return_value=[MODEL]),
            patch(f"{service}.probe_ollama_http_ok", return_value=True),
            patch.object(guard, "read_available_mb", return_value=12000),
            patch.object(guard, "read_graphics_memory", return_value=GraphicsReading()),
            patch.object(guard, "probe_ollama_health", side_effect=lambda *a, **k: _health()),
            patch("backend.chats.chat_memory_step.choose_window_tokens", return_value=32768),
            patch("backend.ask.ollama_service.choose_window_tokens", return_value=32768),
            patch("main.spawn_ollama_stop_thread"),
        ):
            target.start()
            self.addCleanup(target.stop)
        stand_in_for_side_questions(self)

    def new_chat(self) -> str:
        """A fresh chat in a fresh folder, so a long test never meets the ten-chat limit."""
        self.tmp = tempfile.mkdtemp(dir=self.root)
        return create_slot(self.tmp, label="chat")["id"]

    def saved_answers(self, chat_id: str) -> list[dict[str, Any]]:
        slot = load_slot(self.tmp, chat_id)
        assert slot is not None
        return [turn for turn in slot["turns"] if turn["role"] == "assistant"]

    async def ask(self, question: str, *, chat: str = "", game: Optional[dict] = None, **payload: Any) -> dict[str, Any]:
        """Ask one question and give back the accept reply, the finished status and the one request sent."""
        body = {"question": question, "PcIp": DECK, **(GAME if game is None else game), **payload}
        if chat:
            body["chat_slot_id"] = chat
        before = len(self.sent)
        accept = await self.plugin.start_background_game_ai(body)
        assert self.plugin._background_task is not None, accept
        await self.plugin._background_task
        done = await self.plugin.get_background_game_ai_status()
        requests = self.sent[before:]
        assert len(requests) == 1, (accept, done, len(requests))
        return {"accept": accept, "done": done, "request": requests[0]}

    async def letter_by_letter(
        self, question: str, game: dict, chat: str, answer: str, thinking: str = "", **how: Any
    ) -> tuple[list[dict], dict]:
        """One Ask whose answer and thinking arrive a letter at a time. What each poll showed, and the end.
        With no ``how`` it is asked in Quick."""
        polls: list[dict] = []
        plugin = self.plugin

        def speaks(*_args: Any, **kw: Any) -> dict[str, Any]:
            for end in range(1, max(len(answer), len(thinking)) + 1):
                kw["on_delta"](answer[:end], end >= len(answer), reasoning_partial=thinking[:end])
                polls.append(plugin._merge_partial_into_background_status(dict(plugin._background_state)))
            return {"success": True, "status": 200, "model": "gemma4:e2b-it-qat", "response": answer,
                    "assistant_raw": answer}

        body = {"question": question, "PcIp": DECK, "chat_slot_id": chat, **(how or {"answer_control": "quick"}),
                **game}
        with (
            patch.object(type(plugin), "PARTIAL_RESPONSE_FLUSH_INTERVAL_S", 0),
            patch("backend.ask.ollama_chat_stream.OLLAMA_DELTA_PARSE_INTERVAL_S", 0),
            patch("backend.ask.ollama_ask_service.post_ollama_chat", side_effect=speaks),
        ):
            await plugin.start_background_game_ai(body)
            await plugin._background_task
            done = await plugin.get_background_game_ai_status()
        return polls, done
