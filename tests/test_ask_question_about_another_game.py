"""Title: A question that names another game gets none of this game's notes

Purpose: Ask, through the real ask path, about a game that is not the one on screen or in the chat, against the small
real library of test_game_ai_request_story_game_named.py. What is checked is what a person gets: the notes the AI is
sent, the line under the answer, and whether a boss of the running game stays covered.
Used for: question_about_another_game.py, game_ai_request.py and kb_other_game_named.py.
Solves: "How do I beat the first troll in God of War?" asked beside Hollow Knight was answered with Hollow Knight's
first boss (seen on the Deck).
Does not: Test which sentences count, word by word (test_kb_other_game_named.py does), or what the AI knows.

How it works: a fake model records what it was sent and answers with a fixed text that names a Hollow Knight boss.
"""

from __future__ import annotations

import unittest
from typing import Any

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from test_game_ai_request_story_game_named import SmallLibraryAskSetup, _FakePlugin  # noqa: E402

from backend.ask.game_ai_request import run_game_ai_request  # noqa: E402

LINE = "No notes for this game — this answer is from the model's own knowledge."
TROLL = "How do I beat the first troll in God of War?"
_REPLY = "Watch how the troll swings. It is like the Soul Master, so strike right after he misses."


class _ChatPlugin(_FakePlugin):
    """The fake plugin with one saved Hollow Knight chat."""

    chat: dict = {"id": "c1", "origin_app_name": "Hollow Knight", "turns": []}

    def chat_for_request(self, request_id: Any) -> dict:
        return self.chat


class AnotherGameAskSetup(SmallLibraryAskSetup):
    async def _ask(self, question: str, app_id: str = "", app_name: str = "", **more: Any) -> tuple[dict, dict]:
        plugin = _ChatPlugin({**self.settings, **more.pop("settings", {})})
        plugin.reply = _REPLY
        result = await run_game_ai_request(
            plugin, question, "127.0.0.1:11434", app_id=app_id, app_name=app_name,
            ask_mode=more.pop("ask_mode", "strategy"), **more,
        )
        return result, plugin.ask_calls[-1]


class GodOfWarWithNothingRunning(AnotherGameAskSetup, unittest.IsolatedAsyncioTestCase):
    async def test_a_hollow_knight_chat_sends_no_hollow_knight_note_and_says_so(self) -> None:
        result, sent = await self._ask(TROLL)

        self.assertNotIn("Soul Master guards", str(sent.get("proton_log_attachment")))
        self.assertIn(LINE, result["response"])


if __name__ == "__main__":
    unittest.main()
