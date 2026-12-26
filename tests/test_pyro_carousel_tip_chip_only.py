"""The Pyro manager's suggestion line goes to the chip only; the AI is not told to end with it."""

import unittest
from pathlib import Path
from unittest.mock import patch

from backend.ask.ollama_ask_extras import with_pyro_carousel_tip
from backend.characters import ai_character_service
from backend.characters.ai_character_service import (
    PYRO_ASSHOLE_TIP_LINES,
    PYRO_MANAGER_TIP_LINES,
    PYRO_PRESET_ID,
)

VOICE = "CHARACTER VOICE (required for this reply): talent manager."


class PyroTipChipOnlyTests(unittest.TestCase):
    def _roll(self, preset, asshole=False, value=0.0):
        with patch("backend.ask.ollama_ask_extras.random.random", return_value=value):
            return with_pyro_carousel_tip(VOICE, preset, asshole)

    def test_no_character_text_suggests_deleting_saves(self) -> None:
        """The jokes may be bad ideas, but none that costs a player their saves."""
        source = Path(ai_character_service.__file__).read_text(encoding="utf-8").lower()
        self.assertNotIn("compatdata", source)

    def test_tip_turn_prompt_carries_neither_line_nor_instruction(self):
        for asshole, lines in ((False, PYRO_MANAGER_TIP_LINES), (True, PYRO_ASSHOLE_TIP_LINES)):
            text, inject = self._roll(PYRO_PRESET_ID, asshole)
            self.assertIsNotNone(inject)
            self.assertNotIn(inject["text"], text)
            self.assertNotIn("CAROUSEL TIP", text)
            for line in lines:
                self.assertNotIn(line, text)

    def test_tip_turn_still_hands_the_chip_the_line(self):
        _, inject = self._roll(PYRO_PRESET_ID)
        self.assertIn(inject["text"], PYRO_MANAGER_TIP_LINES)
        _, inject = self._roll(PYRO_PRESET_ID, asshole=True)
        self.assertIn(inject["text"], PYRO_ASSHOLE_TIP_LINES)

    def test_no_tip_turn_and_other_characters_unchanged(self):
        self.assertEqual(self._roll(PYRO_PRESET_ID, value=0.99), (VOICE, None))
        self.assertEqual(self._roll("tf2_spy"), (VOICE, None))
        self.assertEqual(with_pyro_carousel_tip("", PYRO_PRESET_ID, False), ("", None))


if __name__ == "__main__":
    unittest.main()
