"""Title: A boss of a held-back note is covered while the answer is still being written

Purpose: Ask, through the real ask path, about a boss no note knows. The found note is held back from the AI, and
the AI names that note's boss from its own knowledge. The name must never be readable, in the answer and in the
thinking, in what a person sees after each piece and at the end.
Used for: the names game_ai_request.py hands down to build_live_spoiler_cover (backend/answer/response_verify.py).
Solves: The live cover read the names out of the text sent to the AI only, and a held-back note is not in it. The
finished answer was covered, the arriving one was not.
Does not: Test which notes are held back (test_game_ai_request_notes_held_back.py) or draw anything.

How it works: the notes come from the small real library of test_game_ai_request_story_game_named.py. A fake model call speaks through the real on_delta, piece by piece, and the live state is polled after
each piece the way the screen polls it.
"""

from __future__ import annotations

import json
import time
import unittest
from pathlib import Path
from typing import Any
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from plugin_settings_file_harness import PluginSettingsFileMixin  # noqa: E402
from test_game_ai_request_spoiler_cover import _text_outside_spoiler_fences  # noqa: E402
from test_game_ai_request_story_game_named import SmallLibraryAskSetup  # noqa: E402

from backend.ask.game_ai_request import run_game_ai_request  # noqa: E402
from backend.chats.chat_slot_service import _normalize_kb_attached_notes  # noqa: E402

RID = 9
# Shared with heldBackNotesNames.test.ts, which checks what the screen does with these entries.
CONTRACT = Path(__file__).resolve().parent / "contracts" / "held-back-notes-names.json"
QUESTION = "How do I defeat the boss named Grimthak in this game"
ANSWER = "I have no notes on that. The Soul Master is close to it, so jump his dive. Then heal."
THINKING = "Grimthak is unknown. Maybe the Soul Master is meant. I answer in general."


async def ask_piece_by_piece(
    plugin: Any, question: str, answer: str, thinking: str, step: int = 4, **ask: Any
) -> tuple[list[dict], dict, dict]:
    """One Ask through the real path, the model's words and thinking arriving a few letters at a time.
    Hands back what each poll showed, the finished result, and the arguments of the call to the AI."""
    polls: list[dict] = []
    sent: dict = {}

    def speaks(*args: Any, **kw: Any) -> dict[str, Any]:
        sent.update(kw, positional=args)
        for end in range(step, len(answer) + step, step):
            kw["on_delta"](answer[:end], end >= len(answer), reasoning_partial=thinking[:end])
            pending = {"status": "pending", "request_id": RID, "started_at": time.time()}
            polls.append(plugin._merge_partial_into_background_status(pending))
        return {"success": True, "status": 200, "model": "gemma4:e2b-it-qat", "response": answer,
                "assistant_raw": answer}

    service = "backend.ask.ollama_ask_service"
    with (
        # The plugin waits between two texts it hands the screen; with no wait every piece is a frame of its own.
        patch.object(type(plugin), "PARTIAL_RESPONSE_FLUSH_INTERVAL_S", 0),
        patch("backend.ask.ollama_chat_stream.OLLAMA_DELTA_PARSE_INTERVAL_S", 0),
        patch(f"{service}.list_installed_ollama_tags", return_value=["gemma4:e2b-it-qat"]),
        patch(f"{service}.probe_ollama_http_ok", return_value=True),
        patch(f"{service}.post_ollama_chat", side_effect=speaks),
    ):
        result = await run_game_ai_request(
            plugin, question, "127.0.0.1:11434", ask_mode="strategy", token_stream_request_id=RID, **ask
        )
    return polls, result, sent


class HeldBackNotesCoverTheLiveAnswer(PluginSettingsFileMixin, SmallLibraryAskSetup, unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self) -> None:
        self.start_plugin_with_settings_file()
        self._write_settings(self.settings)
        self.plugin._reset_partial_stream_snapshot(RID)

    async def _ask(self, **more: Any) -> tuple[list[dict], dict, dict]:
        return await ask_piece_by_piece(
            self.plugin, QUESTION, ANSWER, THINKING, app_id="367520", app_name="Hollow Knight", **more
        )

    async def test_the_boss_is_never_readable_in_the_answer_or_the_thinking(self) -> None:
        polls, result, sent = await self._ask()

        self.assertNotIn("Soul Master", repr(sent), "the held-back note, or its name, reached the AI")
        self.assertGreater(len(polls), 10)
        for poll in polls:
            answer = str(poll.get("partial_response") or "")
            self.assertNotIn("Soul", _text_outside_spoiler_fences(answer + "\n```\n"), answer)
            self.assertNotIn("Soul", str(poll.get("reasoning_partial") or ""))
        self.assertIn("Soul Master", str(polls[-1].get("partial_response")), "covered, not dropped")
        self.assertIn("[hidden]", str(polls[-1].get("reasoning_partial")))
        self.assertNotIn("Soul Master", _text_outside_spoiler_fences(str(result["response"])))

    async def test_a_yes_to_spoilers_still_covers_nothing(self) -> None:
        polls, _result, _sent = await self._ask(spoiler_consent=True)

        self.assertIn(ANSWER, str(polls[-1].get("partial_response")))

    async def test_the_screen_is_handed_the_names_of_the_held_back_notes_and_a_saved_chat_keeps_them(self) -> None:
        with open(CONTRACT, encoding="utf-8") as f:
            expected = json.load(f)["notes"]
        _polls, result, _sent = await self._ask()

        self.assertEqual(result["kb_attached_notes"], expected)
        self.assertEqual(result["transparency"]["kb_attached_notes"], expected)
        saved = _normalize_kb_attached_notes(expected)
        self.assertEqual(
            [(n["name"], n.get("spoiler_protected"), n.get("names_only")) for n in saved],
            [(n["name"], True, True) for n in expected],
        )


if __name__ == "__main__":
    unittest.main()
