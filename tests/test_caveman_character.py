"""Title: Caveman as a character

Purpose: Caveman is a character you can pick, with words of its own: short rough talk, while names,
numbers and warnings stay exact. Random never picks it.
Used for: Guarding `ai_character_service.py`.
Solves: The words every other character gets ("speak as X from Y") do not fit, since Caveman is from
no game. Somebody who picks Random did not ask for broken English.
Does not: Ask a model. How it sounds is checked by reading answers.
"""

import unittest
from unittest.mock import patch

from backend.characters.ai_character_service import (
    CAVEMAN_PRESET_ID,
    VALID_ACCENT_INTENSITY_IDS,
    VALID_PRESET_IDS,
    build_roleplay_system_suffix,
    build_roleplay_system_suffix_meta,
)


def _picked(intensity: str = "balanced") -> dict:
    return {
        "ai_character_enabled": True,
        "ai_character_random": False,
        "ai_character_preset_id": CAVEMAN_PRESET_ID,
        "ai_character_accent_intensity": intensity,
    }


class CavemanCharacterTests(unittest.TestCase):
    def test_caveman_can_be_picked(self) -> None:
        self.assertEqual(CAVEMAN_PRESET_ID, "caveman")
        self.assertIn(CAVEMAN_PRESET_ID, VALID_PRESET_IDS)
        self.assertEqual(build_roleplay_system_suffix_meta(_picked()).resolved_preset_id, "caveman")

    def test_it_has_its_own_words_and_keeps_names_numbers_and_warnings(self) -> None:
        for intensity in VALID_ACCENT_INTENSITY_IDS:
            with self.subTest(intensity=intensity):
                out = build_roleplay_system_suffix(_picked(intensity))
                self.assertIn("CHARACTER VOICE", out)
                self.assertIn("caveman", out.lower())
                self.assertNotIn("speak as", out.lower())
                self.assertIn("every number and unit", out)
                self.assertIn("names of games", out)
                self.assertIn("A warning", out)
                self.assertIn("who does it", out)
                self.assertIn("back it up first", out)
                self.assertIn("JSON", out)

    def test_the_strength_changes_how_thick_the_talk_is(self) -> None:
        texts = {name: build_roleplay_system_suffix(_picked(name)) for name in VALID_ACCENT_INTENSITY_IDS}
        self.assertEqual(len(set(texts.values())), len(VALID_ACCENT_INTENSITY_IDS))

    def test_strategy_mode_adds_no_audiobook_narrator(self) -> None:
        out = build_roleplay_system_suffix(_picked(), ask_mode="strategy")
        self.assertNotIn("AUDIOBOOK", out)

    def test_random_never_picks_it(self) -> None:
        offered = []

        def keep(rows):
            offered.extend(row[0] for row in rows)
            return rows[-1]

        with patch("backend.characters.ai_character_service.random.choice", keep):
            build_roleplay_system_suffix_meta({"ai_character_enabled": True, "ai_character_random": True})
        self.assertNotIn(CAVEMAN_PRESET_ID, offered)
        self.assertEqual(len(offered), len(VALID_PRESET_IDS) - 1)


if __name__ == "__main__":
    unittest.main()
