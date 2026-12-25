"""Title: What the back end says uses the names on the screen

Purpose: A person who reads a refusal or an error line must find the tab, section and switch it names. This file
checks the back end's sentences against those names.

Used for: py_modules/backend and main.py. The switch names are read from the screen's own list
(src/features/permissions/permissionDeepLink.ts), so renaming a switch there fails here until the sentences follow.

Solves: The tabs became Search, bonsAI, AI and Settings, and Permissions moved inside Settings, while messages
still sent people to "the Permissions tab".

Does not: Judge log lines a person never sees, or the screen's own words (screen tests do).
"""

import ast
import re
import unittest
from pathlib import Path

from backend.answer.context_chip_builders import kb_coverage_detail_bullets
from backend.core.capabilities import DOWNLOADS_OFF_REASON
from backend.prompts.ask_topic_instructions import OLLAMA_BONSAI_SETUP_LINE

ROOT = Path(__file__).resolve().parent.parent


def switch_names() -> dict[str, str]:
    """Each permission switch's name as the screen draws it, keyed by the screen's own id."""
    ts = (ROOT / "src" / "features" / "permissions" / "permissionDeepLink.ts").read_text(encoding="utf-8")
    block = ts[ts.index("PERMISSION_TOGGLE_LABELS") :]
    block = block[block.index("= {") + 3 : block.index("};")]
    return dict(re.findall(r'(\w+):\s*"([^"]+)"', block))


def back_end_strings() -> list[tuple[str, str]]:
    """(where, text) for every string in the back end that is not a docstring."""
    out: list[tuple[str, str]] = []
    for path in [ROOT / "main.py", *sorted((ROOT / "py_modules" / "backend").rglob("*.py"))]:
        tree = ast.parse(path.read_text(encoding="utf-8"))
        notes = {
            id(node.value)
            for node in ast.walk(tree)
            if isinstance(node, ast.Expr) and isinstance(node.value, ast.Constant)
        }
        for node in ast.walk(tree):
            if isinstance(node, ast.Constant) and isinstance(node.value, str) and id(node) not in notes:
                out.append((f"{path.relative_to(ROOT).as_posix()}:{node.lineno}", node.value))
    return out


class NoOldPlaceNames(unittest.TestCase):
    def assert_no_sentence_says(self, *old: str) -> None:
        found = [f"{where}: {text!r}" for where, text in back_end_strings() if any(o in text for o in old)]
        self.assertEqual(found, [])

    def test_permissions_is_a_part_of_settings_and_not_a_tab(self) -> None:
        self.assert_no_sentence_says("Permissions tab", "in Permissions")

    def test_no_sentence_uses_an_old_switch_name(self) -> None:
        self.assert_no_sentence_says(
            "Voice input (microphone)",
            "Read game & screenshot context",
            "Media library access is",
            "Filesystem writes are",
            "filesystem permission",
        )


class TheAiTab(NoOldPlaceNames):
    def test_no_sentence_sends_anyone_to_the_ollama_tab(self) -> None:
        self.assert_no_sentence_says("Ollama tab", "Ollama \u2192", "Ollama ->", "AI & models")

    def test_no_sentence_names_a_run_switch_that_is_not_there(self) -> None:
        self.assert_no_sentence_says("Ollama on this Deck\u00bb")


class WhatTheAiIsToldAboutControls(unittest.TestCase):
    """The setup block the AI reads when asked about a slow or unreachable AI: true today, and short."""

    def test_the_sections_it_names_are_on_the_ai_tab(self) -> None:
        folds = (ROOT / "src" / "features" / "ai-connection" / "ollamaTabFolds.ts").read_text(encoding="utf-8")
        titles = re.findall(r'id: "(?:where|tuning)", title: "([^"]+)"', folds)
        self.assertEqual(len(titles), 2)
        for title in titles:
            self.assertIn(f"**{title}**", OLLAMA_BONSAI_SETUP_LINE)

    def test_the_run_switch_it_names_is_on_screen(self) -> None:
        screen = (ROOT / "src" / "features" / "ai-connection" / "OllamaWhereAiRunsSection.tsx").read_text(encoding="utf-8")
        self.assertIn('label="Run AI on this Deck"', screen)
        self.assertIn("**Run AI on this Deck**", OLLAMA_BONSAI_SETUP_LINE)

    def test_it_claims_nothing_about_modes_changing_the_models(self) -> None:
        self.assertNotIn("Ask mode", OLLAMA_BONSAI_SETUP_LINE)
        self.assertNotIn("fallback chains", OLLAMA_BONSAI_SETUP_LINE)

    def test_it_is_no_longer_than_before(self) -> None:
        self.assertLessEqual(len(OLLAMA_BONSAI_SETUP_LINE), 1268)


class TheGameNotes(NoOldPlaceNames):
    """The section is called Game notes now, so what a person reads about it says so too."""

    def test_no_sentence_calls_them_by_an_old_name(self) -> None:
        self.assert_no_sentence_says(
            "Local knowledge base is",
            "Knowledge base (skipped)",
            "Knowledge base coverage",
            "Knowledge base download already",
            "Knowledge base install path",
            "This knowledge base",
            "the knowledge base again",
            "the knowledge base manifest",
            "knowledge library is",
            "knowledge library has",
            "knowledge library could",
            "knowledge library's",
            "The knowledge base offers",
        )

    def test_show_details_says_where_to_turn_them_on(self) -> None:
        self.assertEqual(
            kb_coverage_detail_bullets(status="kb_off"),
            ["Game notes are off. Turn on Use the game notes on the AI tab."],
        )


class SwitchNamesAsDrawn(unittest.TestCase):
    def test_a_refusal_names_its_switch_and_where_it_is(self) -> None:
        names = switch_names()
        said = {
            "game_context_read": [w for _, w in back_end_strings() if "To attach screenshots" in w]
            + [w for _, w in back_end_strings() if w.startswith(("Proton log not read", "Screenshot capture is off", "Screenshots and game logs is off"))],
            "filesystem_write": [w for _, w in back_end_strings() if w.startswith("Saving files is off")],
            "microphone_access": [w for _, w in back_end_strings() if "to use the microphone" in w.lower()],
            "internet_downloads": [DOWNLOADS_OFF_REASON],
        }
        for switch, sentences in said.items():
            with self.subTest(switch):
                self.assertTrue(sentences)
                for words in sentences:
                    if switch != "internet_downloads":  # its own name is the start of the sentence
                        self.assertIn(names[switch], words)
                    self.assertIn("in Settings, under Permissions", words)


if __name__ == "__main__":
    unittest.main()
