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

from backend.answer.context_chip_builders import kb_coverage_detail_bullets, model_chip, reply_verbosity_chip
from backend.core.capabilities import DOWNLOADS_OFF_REASON
from backend.prompts.answer_depth_blocks import EXPERT_DEPTH_BLOCK
from backend.prompts.ask_topic_instructions import MODEL_POLICY_TIERS_LINE, OLLAMA_BONSAI_SETUP_LINE
from backend.spoilers.spoiler_risk_service import spoiler_risk_detail_bullets

ROOT = Path(__file__).resolve().parent.parent


# The list the AI alone reads to tell a wish about a setting from a question. Its wording is the measured one, no
# answer repeats it, and what the AI replies is turned into the setting's own id, so these names never reach a person.
ONLY_THE_AI_READS = ("py_modules/backend/settings/settings_wish.py",)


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
        found = [
            f"{where}: {text!r}"
            for where, text in back_end_strings()
            if any(o in text for o in old)
            and not any(file in where and "Use the game notes" in text for file in ONLY_THE_AI_READS)
        ]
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
        self.assertIn('label="Run the AI on this Deck"', screen)
        self.assertIn("**Run the AI on this Deck**", OLLAMA_BONSAI_SETUP_LINE)

    def test_it_claims_nothing_about_modes_changing_the_models(self) -> None:
        self.assertNotIn("Ask mode", OLLAMA_BONSAI_SETUP_LINE)
        self.assertNotIn("fallback chains", OLLAMA_BONSAI_SETUP_LINE)

    def test_it_is_no_longer_than_before(self) -> None:
        self.assertLessEqual(len(OLLAMA_BONSAI_SETUP_LINE), 1268)


class TheKnowledgeBase(NoOldPlaceNames):
    """The section is called Knowledge base, so what a person reads about it says so too."""

    def test_no_sentence_calls_it_by_another_name(self) -> None:
        self.assert_no_sentence_says(
            "Game notes are",
            "Game notes (skipped)",
            "Game notes coverage",
            "Use the game notes",
            "No game notes",
            "The game notes",
            "These game notes",
            "the game notes again",
            "the game notes'",
            "knowledge library is",
            "knowledge library has",
            "knowledge library could",
            "knowledge library's",
        )

    def test_show_details_says_where_to_turn_it_on(self) -> None:
        self.assertEqual(
            kb_coverage_detail_bullets(status="kb_off"),
            ["The knowledge base is off. Turn on Use the knowledge base on the AI tab."],
        )


class WhatTheAiIsToldAboutModesAndModels(NoOldPlaceNames):
    def test_no_instruction_names_a_mode_a_person_cannot_pick_on_the_ask_screen(self) -> None:
        self.assert_no_sentence_says(
            "Speed mode", "Strategy mode)", "Expert mode", "an Expert answer", "(Strategy first turn)", "MODEL POLICY TIERS"
        )

    def test_the_fuller_answer_block_names_no_deep_and_is_no_longer(self) -> None:
        self.assertNotIn("Deep", EXPERT_DEPTH_BLOCK)
        self.assertLessEqual(len(EXPERT_DEPTH_BLOCK), 593)

    def test_the_licence_block_names_the_two_switches_and_where_they_are(self) -> None:
        for words in ("**AI models**, on the **AI tab**", "“Open source only”", "“Use models bonsAI does not know”"):
            self.assertIn(words, MODEL_POLICY_TIERS_LINE)
        self.assertNotIn("Strategy Guide mode", MODEL_POLICY_TIERS_LINE)
        self.assertLessEqual(len(MODEL_POLICY_TIERS_LINE), 1406)


class ShowDetails(unittest.TestCase):
    """The lines under an answer use the words a person can pick, never the code's own."""

    def test_the_short_answer_reads_quick(self) -> None:
        chip = reply_verbosity_chip({"reply_verbosity": "glance"}, 1)
        self.assertEqual((chip["label"], chip["short_label"]), ("Reply style: quick", "Quick"))
        self.assertEqual(chip["body"]["bullets"], ["Active style: quick"])

    def test_the_way_of_answering_has_the_developer_tabs_name(self) -> None:
        bullets = spoiler_risk_detail_bullets("low", {"ask_mode": "strategy"})
        self.assertIn("Answer style: strategy", bullets)
        self.assertNotIn("Ask mode", " ".join(bullets))

    def test_no_model_line_shows_a_numbered_tier(self) -> None:
        disclosure = {"source_class": "open_weight", "model": "gemma3:4b", "tier": 2}
        chip = model_chip({"model_policy_disclosure": disclosure, "ollama_model": "gemma3:4b"}, 1)
        self.assertEqual(chip["label"], "Routed gemma3:4b")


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
