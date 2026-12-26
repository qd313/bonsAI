"""Plan 110, lane S1: "auto" is a saved value of the ask_mode setting, and nothing else learns of it.

The real path is main.py's ``Plugin._sanitize_settings``, so these tests go through it rather
than through a copy of its arguments. They fail if main.py stops handing the sanitizer the
saved-mode set, which would turn a person's choice of Auto back into Speed on every reload.
"""

import json
import tempfile
import unittest
from pathlib import Path

# Stubs so `from main import Plugin` works standalone (same header as test_ollama_ask_budgets).
from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()

from backend.ask.ask_payload import (
    AUTO_ASK_MODE,
    DEFAULT_ASK_MODE,
    SAVED_ASK_MODES,
    VALID_ASK_MODES,
    parse_ask_payload,
)
from backend.settings.settings_service import load_settings, save_settings
from main import Plugin


class _Logger:
    def warning(self, *_args, **_kwargs):
        return None

    def exception(self, *_args, **_kwargs):
        return None


def _saved_then_loaded(patch: dict) -> tuple[dict, dict]:
    """What lands in settings.json after saving ``patch`` over a fresh install, and what a restart loads back."""
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / "settings.json"
        logger = _Logger()
        current = load_settings(str(path), Plugin._sanitize_settings, logger)
        save_settings(str(path), tmp, patch, current, Plugin._sanitize_settings, logger)
        on_disk = json.loads(path.read_text(encoding="utf-8"))
        return on_disk, load_settings(str(path), Plugin._sanitize_settings, logger)


def _loaded_from_old_file(old: dict) -> dict:
    """What the plugin loads from a settings file written before plan 110."""
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / "settings.json"
        path.write_text(json.dumps(old), encoding="utf-8")
        return load_settings(str(path), Plugin._sanitize_settings, _Logger())


class AutoSavedModeTests(unittest.TestCase):
    def test_auto_is_saved_but_is_not_one_of_the_three_answer_modes(self) -> None:
        self.assertEqual(AUTO_ASK_MODE, "auto")
        self.assertEqual(VALID_ASK_MODES, {"speed", "strategy", "expert"})
        self.assertEqual(SAVED_ASK_MODES, {"speed", "strategy", "expert", "auto"})

    def test_plugin_settings_keep_auto(self) -> None:
        """The line a person sees: pick Auto, reopen the panel, the mode is still Auto."""
        self.assertEqual(Plugin._sanitize_settings({"ask_mode": "auto"})["ask_mode"], "auto")

    def test_auto_survives_a_save_and_a_load_from_disk(self) -> None:
        on_disk, reloaded = _saved_then_loaded({"ask_mode": "auto"})
        self.assertEqual(on_disk["ask_mode"], "auto")
        self.assertEqual(reloaded["ask_mode"], "auto")

    def test_hostile_ask_modes_fall_back_to_speed(self) -> None:
        for bad in ("AUTO", " auto", "auto ", "Auto", "autos", "", None, True, 1, ["auto"], {"auto": 1}, "bogus"):
            with self.subTest(value=bad):
                self.assertEqual(Plugin._sanitize_settings({"ask_mode": bad})["ask_mode"], DEFAULT_ASK_MODE)

    def test_the_three_old_modes_and_the_legacy_deep_still_work(self) -> None:
        for mode in ("speed", "strategy", "expert"):
            self.assertEqual(Plugin._sanitize_settings({"ask_mode": mode})["ask_mode"], mode)
        self.assertEqual(Plugin._sanitize_settings({"ask_mode": "deep"})["ask_mode"], "expert")

    def test_a_settings_file_from_before_plan_110_loads_unchanged(self) -> None:
        old = {"ask_mode": "strategy", "reply_verbosity": "detailed", "tab_resume_mode": "always_main"}
        loaded = _loaded_from_old_file(old)
        self.assertEqual(loaded["ask_mode"], "strategy")
        self.assertEqual(loaded["reply_verbosity"], "detailed")
        self.assertEqual(loaded["tab_resume_mode"], "always_main")

    def test_a_new_install_stays_on_speed(self) -> None:
        self.assertEqual(Plugin._sanitize_settings({})["ask_mode"], "speed")

    def test_until_the_question_path_learns_auto_a_question_sent_as_auto_is_a_speed_question(self) -> None:
        """Nothing past the start of a question sees "auto" (brief rule 1)."""
        parsed = parse_ask_payload({"question": "hi", "ask_mode": "auto"}, "")
        self.assertEqual(parsed[5], "speed")


class ScreenshotNoticeSwitchTests(unittest.TestCase):
    """``screenshot_notice_enabled``: the switch for the notice after a Steam screenshot (pick d2-off)."""

    def test_a_new_install_has_it_off(self) -> None:
        self.assertIs(Plugin._sanitize_settings({})["screenshot_notice_enabled"], False)

    def test_only_a_real_true_turns_it_on(self) -> None:
        self.assertIs(Plugin._sanitize_settings({"screenshot_notice_enabled": True})["screenshot_notice_enabled"], True)
        for bad in ("true", "True", "yes", "1", 1, 1.0, [True], {"on": True}, None, False, 0, ""):
            with self.subTest(value=bad):
                self.assertIs(Plugin._sanitize_settings({"screenshot_notice_enabled": bad})["screenshot_notice_enabled"], False)

    def test_a_settings_file_from_before_plan_110_loads_it_off_and_touches_nothing_else(self) -> None:
        old = {"ask_mode": "expert", "reply_verbosity": "detailed"}
        loaded = _loaded_from_old_file(old)
        self.assertIs(loaded["screenshot_notice_enabled"], False)
        self.assertEqual(loaded["ask_mode"], "expert")
        self.assertEqual(loaded["reply_verbosity"], "detailed")

    def test_on_survives_a_save_and_a_load_from_disk(self) -> None:
        on_disk, reloaded = _saved_then_loaded({"screenshot_notice_enabled": True})
        self.assertIs(on_disk["screenshot_notice_enabled"], True)
        self.assertIs(reloaded["screenshot_notice_enabled"], True)


if __name__ == "__main__":
    unittest.main()
