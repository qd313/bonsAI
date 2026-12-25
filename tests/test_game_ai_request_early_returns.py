"""Title: The four early returns of run_game_ai_request keep their exact result

Purpose: run_game_ai_request ends early in four places: a typed settings command ("keyword"), a
screenshot attached while media library access is off, a question the input cleaner blocks, and
any unexpected error. Each hands the screen one result with a fixed set of fields. This pins the
full result of each so a later tidy-up cannot drop or rename a field.
Used for: ask.game_ai_request.run_game_ai_request.
Does not: reach the AI. Every case ends before it is asked.
"""

import asyncio
import unittest
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()

from backend.ask.game_ai_request import run_game_ai_request
from backend.answer.transparency_service import transparency_snapshot_for_chat_slot

ADDRESS = "127.0.0.1:11434"
NO_ANSWER_FIELDS = {
    "strategy_guide_branches": None,
    "strategy_checklist": None,
    "model_policy_disclosure": None,
    "strategy_spoiler_consent_effective": False,
    "strategy_spoiler_asked_entity": "",
    "kb_attached_notes": [],
}


class _Plugin:
    DEFAULT_REQUEST_TIMEOUT_SECONDS = 45

    def __init__(self, keyword_result=None, load_error=None):
        self._keyword_result = keyword_result
        self._load_error = load_error
        self.persisted: list = []

    async def load_settings(self):
        if self._load_error is not None:
            raise self._load_error
        return {
            "latency_timeouts_custom_enabled": False,
            "input_sanitizer_user_disabled": False,
            "capabilities": {},
        }

    async def _try_handle_sanitizer_keyword_command(self, question, app_id):
        return self._keyword_result

    async def _persist_input_transparency(self, payload):
        self.persisted.append(payload)


def _run(plugin, question, **kwargs):
    with patch("time.time", return_value=1000.0):
        return asyncio.run(run_game_ai_request(plugin, question, ADDRESS, "123", "Some Game", **kwargs))


def _refusal(plugin, response, **extra):
    """The result of an early return that refuses: no answer, every answer field empty."""
    return {
        "success": False,
        "response": response,
        "app_id": "123",
        "app_name": "Some Game",
        "app_context": "active",
        "applied": None,
        "elapsed_seconds": 0.0,
        **NO_ANSWER_FIELDS,
        **extra,
        "transparency": transparency_snapshot_for_chat_slot(plugin.persisted[0]),
    }


class EarlyReturnTests(unittest.TestCase):
    def test_keyword_command_result(self):
        plugin = _Plugin(keyword_result={"success": True, "response": "Sanitizer is now off.", "extra": 7})
        result = _run(plugin, "/sanitizer off")
        self.assertEqual(len(plugin.persisted), 1)
        self.assertEqual(
            result,
            {
                "success": True,
                "response": "Sanitizer is now off.",
                "extra": 7,
                "elapsed_seconds": 0.0,
                "app_name": "Some Game",
                **NO_ANSWER_FIELDS,
                "transparency": transparency_snapshot_for_chat_slot(plugin.persisted[0]),
            },
        )

    def test_screenshot_with_media_access_off_result(self):
        plugin = _Plugin()
        result = _run(plugin, "what is this?", attachments=[{"path": "/home/deck/shot.png"}])
        self.assertEqual(len(plugin.persisted), 1)
        self.assertEqual(
            result,
            _refusal(
                plugin,
                "To attach screenshots, turn on Screenshots and game logs in Settings, under Permissions. "
                "Then try again.",
            ),
        )

    def test_blocked_question_result(self):
        plugin = _Plugin()
        result = _run(plugin, "   ")
        self.assertEqual(len(plugin.persisted), 1)
        self.assertEqual(
            result,
            _refusal(
                plugin,
                "That message is empty after cleanup. Try a short question about your game or the Deck.",
            ),
        )

    def test_unexpected_error_result_carries_the_note_offer_field(self):
        plugin = _Plugin(load_error=RuntimeError("boom"))
        result = _run(plugin, "how do I jump?")
        self.assertEqual(len(plugin.persisted), 1)
        self.assertEqual(
            result,
            _refusal(
                plugin,
                "Something went wrong while processing your Ask. "
                "If this repeats, check the plugin log on the Deck.",
                note_offer=None,
            ),
        )

    def test_blocked_and_media_off_results_have_the_same_fields(self):
        denied = _run(_Plugin(), "what is this?", attachments=[{"path": "/x.png"}])
        blocked = _run(_Plugin(), "   ")
        self.assertEqual(list(denied), list(blocked))


if __name__ == "__main__":
    unittest.main()
