"""With a random character, one question has one character: the voice the AI is given, the Spy's
confession and "Show details" all follow the same pick (found 2026-12-27, plan 118).

The character was picked when the question was accepted and picked again just before the AI was
asked. The answer was written by the second pick while everything else went by the first, so a Spy
who only came up second left his closing confession standing in the answer.

The real ``run_game_ai_request`` and ``run_ask_ollama`` run; only the model call and the dice are
stood in. The dice give a different character each time they are rolled.
"""

import asyncio
import unittest
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from backend.ask.game_ai_request import run_game_ai_request  # noqa: E402
from backend.characters import ai_character_service as characters  # noqa: E402
from backend.knowledge import kb_followup_memory  # noqa: E402
from test_game_ai_request_courtesy_reply import _ModelStubbedPlugin, _settings  # noqa: E402

_REPLY = "Go left at the fork.\n<bonsai-spy-lies>\nleft is the safe way\n</bonsai-spy-lies>"


def _row(preset_id: str):
    return next(row for row in characters._RANDOM_ROWS if row[0] == preset_id)


_OTHER = next(row for row in characters._RANDOM_ROWS if row[0] != characters.SPY_PRESET_ID)
_SPY = _row(characters.SPY_PRESET_ID)


def _dice(*rows):
    rolls = list(rows)

    def _choice(seq):
        if seq is characters._RANDOM_ROWS:
            return rolls.pop(0)
        return seq[0]

    return patch.object(characters.random, "choice", side_effect=_choice)


class _Plugin(_ModelStubbedPlugin):
    """Keeps what "Show details" is handed."""

    saved_details: list

    async def _persist_input_transparency(self, payload):
        self.saved_details.append(payload)


class OneCharacterPerQuestionTests(unittest.TestCase):
    def setUp(self):
        kb_followup_memory.forget()

    def tearDown(self):
        kb_followup_memory.forget()

    def _turn(self, first, second, *, accepted_first: bool):
        """One question. ``accepted_first``: the character is picked when the question is accepted,
        the way the screen's own path does it."""
        settings = {
            **_settings(),
            "use_local_knowledge_base": False,
            "ai_character_enabled": True,
            "ai_character_random": True,
            "ai_character_accent_intensity": "heavy",
        }
        plugin = _Plugin(settings, [])
        plugin.saved_details = []
        plugin.reply_text = _REPLY
        with _dice(first, second):
            extra = {}
            if accepted_first:
                extra["roleplay_meta"] = characters.build_roleplay_system_suffix_meta(settings, "speed")
            result = asyncio.run(run_game_ai_request(
                plugin, "where do i go now", "127.0.0.1:11434", app_id="", app_name="",
                ask_mode="speed", **extra,
            ))
        return plugin, result

    def test_a_spy_who_only_the_second_roll_would_give_does_not_write_the_answer(self):
        for accepted_first in (True, False):
            with self.subTest(accepted_first=accepted_first):
                plugin, result = self._turn(_OTHER, _SPY, accepted_first=accepted_first)
                self.assertIn(_OTHER[2], plugin.system_prompts[-1])
                self.assertNotIn("bonsai-spy-lies", plugin.system_prompts[-1])
                shown = plugin.saved_details[-1]
                self.assertIn(_OTHER[2], str(shown))
                self.assertNotIn(_SPY[2], str(shown))

    def test_the_spys_confession_comes_out_of_the_answer_he_wrote(self):
        for accepted_first in (True, False):
            with self.subTest(accepted_first=accepted_first):
                plugin, result = self._turn(_SPY, _OTHER, accepted_first=accepted_first)
                self.assertIn("bonsai-spy-lies", plugin.system_prompts[-1])
                self.assertNotIn("bonsai-spy-lies", result["response"])
                self.assertEqual(result["spy_lies"], ["left is the safe way"])


if __name__ == "__main__":
    unittest.main()
