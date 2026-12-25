"""Title: Ollama service tests, the reply length and reply language blocks

Purpose: Checks the reply-length and reply-language blocks of the system prompt.
Used for: the reply-length and reply-language blocks that build_system_prompt (backend/ask/ollama_service.py) adds.
Does not: Call Ollama; the prompt is only built, never sent. Shared stand-ins are in tests/ollama_service_support.py.
"""

import unittest

from backend.ask.ollama_service import (
    build_system_prompt,
)
from backend.prompts.ollama_prompts import (
    build_reply_language_block,
    build_reply_verbosity_block,
    user_asks_for_detail_depth,
)
from ollama_service_support import OllamaServiceHelpers


class OllamaServiceVerbosityTests(OllamaServiceHelpers, unittest.TestCase):
    """Service tests for the reply-length and reply-language blocks of the system prompt."""

    def test_build_system_prompt_speed_strategy_domain_injects_compact_constitution(self):
        lookup_app_name, lookup_vdf = self._verbosity_lookup_helpers()
        prompt = build_system_prompt(
            question="Where should I go?",
            app_id="1145360",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            ask_mode="speed",
            strategy_domain_guidance=True,
            early_context_suffix="--- Local knowledge base ---\nWalk north.",
        )
        self.assertIn("STRATEGY SPOILER CONSTITUTION (knowledge-base coaching)", prompt)
        self.assertIn("This is not a Strategy Guide branch turn", prompt)

    def test_build_system_prompt_balanced_omits_reply_verbosity_block(self):
        lookup_app_name, lookup_vdf = self._verbosity_lookup_helpers()
        prompt = build_system_prompt(
            question="How do I fix stutter?",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            reply_verbosity="balanced",
        )
        self.assertNotIn("REPLY VERBOSITY", prompt)

    def test_build_system_prompt_caveman_includes_reply_verbosity_block(self):
        lookup_app_name, lookup_vdf = self._verbosity_lookup_helpers()
        prompt = build_system_prompt(
            question="Quick tip?",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            reply_verbosity="caveman",
        )
        self.assertIn("REPLY VERBOSITY", prompt)
        self.assertIn("CAVEMAN REPLY STYLE", prompt)
        self.assertNotIn("SHORT REPLY STYLE", prompt)
        self.assertNotIn("overrides", prompt.lower())

    def test_build_system_prompt_legacy_short_aliases_to_caveman(self):
        lookup_app_name, lookup_vdf = self._verbosity_lookup_helpers()
        prompt = build_system_prompt(
            question="Quick tip?",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            reply_verbosity="short",
        )
        self.assertIn("CAVEMAN REPLY STYLE", prompt)
        self.assertNotIn("SHORT REPLY STYLE", prompt)

    def test_build_system_prompt_detailed_includes_override_clause(self):
        lookup_app_name, lookup_vdf = self._verbosity_lookup_helpers()
        prompt = build_system_prompt(
            question="Explain Proton",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            reply_verbosity="detailed",
        )
        self.assertIn("DETAILED REPLY STYLE", prompt)
        self.assertIn("this block overrides", prompt.lower())

    def test_build_system_prompt_strategy_detailed_keeps_branch_fence(self):
        lookup_app_name, lookup_vdf = self._verbosity_lookup_helpers()
        prompt = build_system_prompt(
            question="Stuck in dungeon",
            app_id="",
            app_name="Zelda",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            ask_mode="strategy",
            reply_verbosity="detailed",
        )
        self.assertIn("bonsai-strategy-branches", prompt)
        self.assertIn("DETAILED REPLY STYLE", prompt)

    def test_build_system_prompt_caveman_fps_still_has_triple_resolution(self):
        lookup_app_name, lookup_vdf = self._verbosity_lookup_helpers()
        prompt = build_system_prompt(
            question="What are the best settings for 60fps?",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            ask_mode="speed",
            reply_verbosity="caveman",
        )
        self.assertIn("DISPLAY TARGETS: This ask is about graphics", prompt)
        self.assertIn("CAVEMAN REPLY STYLE", prompt)

    def test_caveman_skipped_when_character_roleplay_on(self):
        block = build_reply_verbosity_block(
            "caveman",
            question="quick fps tip?",
            ask_mode="speed",
            character_roleplay_on=True,
        )
        self.assertEqual(block, "")

    def test_user_asks_for_detail_depth_and_caveman_relax_clause(self):
        self.assertTrue(user_asks_for_detail_depth("Give me a step by step walkthrough"))
        block = build_reply_verbosity_block(
            "caveman",
            question="step by step please",
            ask_mode="speed",
        )
        self.assertIn("one short extra section", block)
        self.assertIn("CAVEMAN REPLY STYLE", block)

    def test_user_asks_for_detail_depth_false_for_short_question(self):
        self.assertFalse(user_asks_for_detail_depth("quick fps tip?"))

    def test_build_reply_language_block_english_empty(self):
        self.assertEqual(build_reply_language_block("english"), "")

    def test_build_system_prompt_japanese_includes_language_block(self):
        lookup_app_name, lookup_vdf = self._verbosity_lookup_helpers()
        prompt = build_system_prompt(
            question="How do I fix stutter?",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            reply_language="japanese",
        )
        self.assertIn("REPLY LANGUAGE", prompt)
        self.assertIn("Japanese", prompt)
        self.assertIn("fence names", prompt)


if __name__ == "__main__":
    unittest.main()
