"""The saved settings added for 0.7.0: what a file from 0.6.0 turns into, and what stays.

The one-line rules (which old value reads as which new one) are cases in
`tests/contracts/settings-hostile-inputs.json`, which both languages run. This file holds what a
single clean-up cannot show: a real file on disk, started twice, saved, and damaged.
"""

import json
import logging
import os
import tempfile
import unittest
from typing import Any

from backend.ask.ask_payload import SAVED_ASK_MODES
from backend.settings.settings_service import load_settings, sanitize_settings, save_settings

NEW_NAMES = ("answer_control", "tune_mode", "tune_length", "tune_thinking", "suggestion_chips", "log_question_off")

# What a person on 0.6.0 might have on disk.
OLD_FILE = {
    "ask_mode": "expert",
    "reply_verbosity": "caveman",
    "ask_think_effort": "low",
    "preset_single_chip": True,
    "capabilities": {
        "filesystem_write": False,
        "internet_downloads": False,
        "media_library_access": False,
        "microphone_access": False,
        "steam_logs_read": False,
    },
}

OLD_NAMES = ("ask_mode", "reply_verbosity", "ask_think_effort", "preset_single_chip")


def _sanitize(data: Any) -> dict:
    return sanitize_settings(
        data,
        default_latency_warning_seconds=60,
        default_request_timeout_seconds=180,
        min_latency_warning_seconds=5,
        max_latency_warning_seconds=300,
        min_request_timeout_seconds=10,
        max_request_timeout_seconds=600,
        valid_persistence_modes={"persist_all", "persist_search_only", "no_persist"},
        default_persistence_mode="no_persist",
        valid_ask_modes=SAVED_ASK_MODES,
        default_ask_mode="speed",
    )


class NewSavedSettingsFileTests(unittest.TestCase):
    def setUp(self) -> None:
        self._dir = tempfile.TemporaryDirectory()
        self.addCleanup(self._dir.cleanup)
        self.path = os.path.join(self._dir.name, "settings.json")
        self.logger = logging.getLogger("test_settings_new_choices")

    def _write(self, text: str) -> None:
        with open(self.path, "w", encoding="utf-8") as f:
            f.write(text)

    def _on_disk(self) -> str:
        with open(self.path, "r", encoding="utf-8") as f:
            return f.read()

    def _load(self) -> dict:
        return load_settings(self.path, _sanitize, self.logger)

    def _save(self, incoming: dict) -> dict:
        return save_settings(self.path, self._dir.name, incoming, self._load(), _sanitize, self.logger)

    def test_an_old_file_gives_the_new_choices_and_keeps_the_old_values(self) -> None:
        self._write(json.dumps(OLD_FILE))
        loaded = self._load()
        self.assertEqual(loaded["answer_control"], "auto")
        self.assertEqual(loaded["suggestion_chips"], "one")
        self.assertEqual({name: loaded[name] for name in OLD_NAMES}, {name: OLD_FILE[name] for name in OLD_NAMES})

    def test_the_old_values_are_still_in_the_saved_file(self) -> None:
        self._write(json.dumps(OLD_FILE))
        self._save({})
        saved = json.loads(self._on_disk())
        self.assertEqual({name: saved[name] for name in OLD_NAMES}, {name: OLD_FILE[name] for name in OLD_NAMES})
        for name in NEW_NAMES:
            self.assertIn(name, saved)

    def test_a_second_start_changes_nothing(self) -> None:
        self._write(json.dumps(OLD_FILE))
        first = self._load()
        self.assertEqual(self._load(), first)
        self._save({})
        written = self._on_disk()
        self.assertEqual(self._load(), first)
        self._save({})
        self.assertEqual(self._on_disk(), written)

    def test_a_new_choice_is_not_undone_by_the_old_one_at_the_next_start(self) -> None:
        self._write(json.dumps(OLD_FILE))
        self._save({"answer_control": "auto", "suggestion_chips": "off"})
        loaded = self._load()
        self.assertEqual((loaded["answer_control"], loaded["suggestion_chips"]), ("auto", "off"))

    def test_a_caveman_style_becomes_the_character_once(self) -> None:
        self._write(json.dumps(OLD_FILE))
        loaded = self._load()
        self.assertEqual((loaded["ai_character_enabled"], loaded["ai_character_preset_id"]), (True, "caveman"))
        self._save({"ai_character_enabled": False})
        again = self._load()
        self.assertFalse(again["ai_character_enabled"])
        self.assertEqual(again["reply_verbosity"], "caveman")

    def test_a_damaged_file_gives_the_defaults(self) -> None:
        defaults = _sanitize({})
        for text in ("{not json", "[1, 2, 3]", '"a sentence"', ""):
            with self.subTest(text=text):
                self._write(text)
                with self.assertLogs("test_settings_new_choices", level="WARNING"):
                    loaded = self._load()
                for name in NEW_NAMES:
                    self.assertEqual(loaded[name], defaults[name])

    def test_turning_the_logs_permission_on_clears_not_now_in_the_file(self) -> None:
        self._write(json.dumps(OLD_FILE))
        self.assertTrue(self._save({"log_question_off": True})["log_question_off"])
        caps = {**OLD_FILE["capabilities"], "steam_logs_read": True}
        self.assertFalse(self._save({"capabilities": caps})["log_question_off"])
        self.assertFalse(json.loads(self._on_disk())["log_question_off"])
        # Off again later: the question may be asked again.
        caps = {**caps, "steam_logs_read": False}
        self.assertFalse(self._save({"capabilities": caps})["log_question_off"])


if __name__ == "__main__":
    unittest.main()
