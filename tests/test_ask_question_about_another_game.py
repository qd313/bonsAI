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

import re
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

    chat: dict = {"origin_app_name": "Hollow Knight", "turns": []}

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


HK_ID, HK = "367520", "Hollow Knight"
HK_NOTE = "Soul Master guards"


def outside_covers(text: str) -> str:
    """What a person reads without opening a cover."""
    return re.sub(r"```bonsai-spoiler\n.*?\n```", "", text, flags=re.DOTALL)


class GodOfWarBesideHollowKnight(AnotherGameAskSetup, unittest.IsolatedAsyncioTestCase):
    QUESTION = "How do I beat the boss in the Soul Sanctum in God of War?"

    async def test_no_hollow_knight_note_is_sent_and_the_line_says_so(self) -> None:
        result, sent = await self._ask(self.QUESTION, HK_ID, HK)

        self.assertNotIn(HK_NOTE, str(sent.get("proton_log_attachment")))
        self.assertIn("this question is about God of War", sent["proton_log_attachment"])
        self.assertEqual((sent["args"][2], sent["args"][3]), ("", ""), "the AI is not told Hollow Knight is running")
        self.assertIn(LINE, result["response"])
        self.assertEqual(result["kb_attached_notes"], [])

    async def test_the_boss_of_the_running_game_stays_covered_live_and_finished(self) -> None:
        result, sent = await self._ask(self.QUESTION, HK_ID, HK)

        self.assertIn("Soul Master", result["response"])
        self.assertNotIn("Soul Master", outside_covers(result["response"]))
        self.assertIn("Soul Master", sent["names_to_cover"], "the live cover is handed the same name")
        self.assertEqual(sent["strategy_title_profile"], "protect_progression")
        self.assertTrue(sent["strategy_domain_guidance"])

    async def test_a_game_with_no_story_running_still_counts_the_turn_as_a_story_turn(self) -> None:
        _result, sent = await self._ask(
            TROLL, "2321470", "Deep Rock Galactic: Survivor", ask_mode="speed",
        )

        self.assertEqual(sent["strategy_title_profile"], "protect_progression")
        self.assertTrue(sent["strategy_domain_guidance"])

    async def test_hide_less_still_wins(self) -> None:
        result, sent = await self._ask(self.QUESTION, HK_ID, HK, settings={"spoiler_tier": "open"})

        self.assertEqual(sent["strategy_title_profile"], "open_tier")
        self.assertNotIn("bonsai-spoiler", result["response"])

    async def test_a_button_under_that_answer_keeps_the_game(self) -> None:
        result, sent = await self._ask(
            "Tell me more", HK_ID, HK,
            reply_followup={"chip_id": "more", "parent_question": self.QUESTION, "parent_answer": "Jump."},
        )

        self.assertNotIn(HK_NOTE, str(sent.get("proton_log_attachment")))
        self.assertIn(LINE, result["response"])

    async def test_the_next_question_without_a_name_is_about_the_running_game_again(self) -> None:
        await self._ask(self.QUESTION, HK_ID, HK)
        result, sent = await self._ask("How do I beat the boss in the Soul Sanctum?", HK_ID, HK)

        self.assertIn(HK_NOTE, sent["proton_log_attachment"])
        self.assertEqual(sent["args"][3], HK)
        self.assertNotIn(LINE, result["response"])

    async def test_a_word_that_only_sounds_like_a_game_changes_nothing(self) -> None:
        for question in (
            "How do I beat the god of war statue boss in the Soul Sanctum?",
            "Is there a boss in the Soul Sanctum like the ones in Dark Souls?",
            "Is the Soul Master boss harder than anything in Hollow Knight or in Elden Ring?",
        ):
            with self.subTest(question=question):
                result, sent = await self._ask(question, HK_ID, HK)
                self.assertEqual(sent["args"][3], HK)
                self.assertNotIn(LINE, result["response"])


if __name__ == "__main__":
    unittest.main()
