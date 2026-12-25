"""Title: The game's log is read for an everyday crash question

Purpose: Checks the log step of a question (py_modules/backend/ask/ask_game_logs.py) at the level a
person sees it: the lines "Show details" is given, for everyday crash questions, for questions that
have nothing to do with a crash, and for a button under an earlier answer. Also checks the answer the
screen gets when it asks whether to offer the permission first.
Used for: The Deck checks with a light game running: five crash questions with the switch on each say
"Read Proton log tail", and with the switch off the card shows once.
Solves: With the switch on, "Why did my game crash?" was answered without the log.
Does not: Read a real log (test_proton_troubleshooting_logs.py) or judge wording on its own
(test_log_question_rule.py).
"""

import json
import types
import unittest
from pathlib import Path
from unittest.mock import patch

from plugin_settings_file_harness import PluginSettingsFileMixin

from backend.answer.context_chip_builders import proton_logs_chip
from backend.ask import ask_game_logs
from backend.prompts.reply_followup_blocks import build_reply_followup_context_block

LISTS = json.loads(
    (Path(__file__).resolve().parent / "fixtures" / "log_question_lists.json").read_text(encoding="utf-8")
)
ON = {"capabilities": {"steam_logs_read": True}}
OFF = {"capabilities": {"steam_logs_read": False}}
LOG = {"text": "err: missing DLL", "sources": [{"path": "steam-548430.log"}], "warnings": []}


class LogStepTests(unittest.IsolatedAsyncioTestCase):
    async def _ask(self, question: str, settings: dict = ON, app_id: str = "548430") -> tuple[str, str]:
        """The log text for the AI, and the line about logs in "Show details" ("" for none)."""
        with patch.object(ask_game_logs, "collect_proton_troubleshooting_logs", return_value=LOG):
            logs = await ask_game_logs.collect_game_logs(
                object(), settings, question, app_id, "Deep Rock Galactic", "expert", None,
                types.SimpleNamespace(resolved_preset_id=""),
            )
        chip = proton_logs_chip(dict(logs.transparency), 1)
        return logs.text, chip["label"] if chip else ""

    async def test_show_details_says_the_log_was_read_for_everyday_crash_questions(self):
        for question in LISTS["crash_yes"]:
            with self.subTest(question=question):
                text, details = await self._ask(question)
                self.assertIn("missing DLL", text)
                self.assertEqual(details, "Read Proton log tail")

    async def test_no_log_for_game_power_and_slow_answer_questions(self):
        for question in LISTS["everyday_no"]:
            for settings in (ON, OFF):
                with self.subTest(question=question, settings=settings):
                    self.assertEqual(await self._ask(question, settings), ("", ""))

    async def test_switch_off_says_skipped_and_no_game_says_nothing(self):
        self.assertEqual(await self._ask("Why did my game crash?", OFF), ("", "Proton logs (skipped)"))
        self.assertEqual(await self._ask("Why did my game crash?", app_id=""), ("", ""))

    async def test_a_button_under_an_answer_goes_by_the_question_and_not_the_old_answer(self):
        def shorter(question: str, answer: str) -> str:
            return build_reply_followup_context_block("too_long", question, answer) + "\nThat was too long"

        boss = shorter("How do I beat the Dreadnought?", "It crashes into the wall, then freezes up. Wait for it.")
        self.assertEqual((await self._ask(boss))[0], "")
        crash = shorter("Why did my game crash?", "A file is missing.")
        self.assertIn("missing DLL", (await self._ask(crash))[0])


if __name__ == "__main__":
    unittest.main()
