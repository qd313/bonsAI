"""Title: Ollama service tests, where the extra blocks sit in the system prompt

Purpose: Checks host setup, early context, library notes placement, model policy and the power grounding.
Used for: the order of the blocks build_system_prompt (backend/ask/ollama_service.py) puts together.
Does not: Call Ollama; the prompt is only built, never sent. Shared stand-ins are in tests/ollama_service_support.py.
"""

import unittest

from backend.ask.ollama_service import (
    append_deck_tdp_sysfs_grounding,
    build_system_prompt,
    user_asks_ollama_bonsai_host_or_latency,
    user_wants_power_or_performance_topic,
)
from ollama_service_support import OllamaServiceHelpers


class OllamaServicePromptPlacementTests(OllamaServiceHelpers, unittest.TestCase):
    """Service tests for where the extra blocks sit in the system prompt: host setup, early context, library notes, model policy and the power grounding."""

    def test_build_system_prompt_slow_ollama_uses_host_setup_not_deck_performance(self):
        """Preset / paraphrases about Ollama latency get bonsAI Connection guidance, not QAM/TDP focus."""

        def lookup_app_name(_app_id: str) -> str:
            return ""

        def lookup_vdf(_path: str) -> dict:
            return {}

        prompt = build_system_prompt(
            question="Diagnose a slow Ollama response",
            app_id="123",
            app_name="Deep Rock Galactic: Survivor",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            ask_mode="speed",
        )
        self.assertIn("OLLAMA / bonsAI (host & inference)", prompt)
        self.assertIn("**AI tab**", prompt)
        self.assertIn("Hardware appendix (Deck TDP/GPU JSON): **Skipped for this topic**", prompt)
        self.assertNotIn("DECK TROUBLESHOOTING (game in focus)", prompt)
        self.assertNotIn("IMPORTANT: When you recommend or apply a TDP or GPU clock change", prompt)
        i_ollama = prompt.index("OLLAMA / bonsAI (host & inference)")
        i_skip = prompt.index("Hardware appendix (Deck TDP/GPU JSON): **Skipped for this topic**")
        self.assertLess(i_ollama, i_skip)

    def test_build_system_prompt_early_context_suffix_before_hardware_appendix(self):
        """Proton-style excerpts splice after identity and before the TDP/JSON tail."""

        def lookup_app_name(_app_id: str) -> str:
            return ""

        def lookup_vdf(_path: str) -> dict:
            return {}

        marker = "SYNTHETIC_PROTON_EXCERPT_FOR_ORDER_TEST"
        prompt = build_system_prompt(
            question="Hello",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            ask_mode="speed",
            early_context_suffix=marker,
        )
        i_id = prompt.index("You are bonsAI")
        i_mark = prompt.index(marker)
        i_hw = prompt.index("Hardware appendix (apply only when relevant)")
        self.assertLess(i_id, i_mark)
        self.assertLess(i_mark, i_hw)

    def _kb_prompt_with_mode_inject(self, *, knowledge_block_placement: str = "early") -> str:
        """Speed-mode prompt with an attached card and a real mode inject + the hardware
        appendix, so early vs late placement can be told apart by where the KB block lands."""

        def lookup_app_name(_app_id: str) -> str:
            return ""

        def lookup_vdf(_path: str) -> dict:
            return {}

        return build_system_prompt(
            question="Explain the model policy tiers",
            app_id="2321470",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            ask_mode="speed",
            early_context_suffix="--- Local knowledge base ---\nFocus the weak points.",
            knowledge_block_placement=knowledge_block_placement,
        )

    def test_build_system_prompt_knowledge_block_placement_defaults_early(self):
        """D46 follow-up: today's shipped order, still the default — cards splice in right
        after identity, ahead of every mode inject and the hardware appendix."""
        prompt = self._kb_prompt_with_mode_inject()
        i_kb = prompt.index("KNOWLEDGE BASE (offline corpus)")
        i_mode = prompt.index("MODEL LICENCES (bonsAI)")
        i_hw = prompt.index("Hardware appendix (apply only when relevant)")
        self.assertLess(i_kb, i_mode)
        self.assertLess(i_mode, i_hw)

    def test_build_system_prompt_knowledge_block_placement_late_moves_after_mode_inject(self):
        """Late placement puts the cards as close to the question as the system prompt allows —
        after the mode injects, still ahead of the hardware appendix tail."""
        prompt = self._kb_prompt_with_mode_inject(knowledge_block_placement="late")
        i_kb = prompt.index("KNOWLEDGE BASE (offline corpus)")
        i_mode = prompt.index("MODEL LICENCES (bonsAI)")
        i_hw = prompt.index("Hardware appendix (apply only when relevant)")
        self.assertLess(i_mode, i_kb)
        self.assertLess(i_kb, i_hw)

    def test_build_system_prompt_knowledge_block_placement_late_strategy_mode(self):
        """Same order rule on the strategy branch, which builds its tail differently."""
        prompt = build_system_prompt(
            question="Where do I go next?",
            app_id="2321470",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lambda _app_id: "",
            lookup_screenshot_vdf_metadata=lambda _path: {},
            ask_mode="strategy",
            early_context_suffix="--- Local knowledge base ---\nFocus the weak points.",
            knowledge_block_placement="late",
        )
        i_kb = prompt.index("KNOWLEDGE BASE (offline corpus)")
        i_mode = prompt.index("STRATEGY GUIDE MODE (active")
        self.assertLess(i_mode, i_kb)

    def test_the_open_source_only_suggestion_gets_the_licence_facts(self):
        """The suggestion's words are the switch's name, so the facts must come with them."""
        prompt = build_system_prompt(
            question="What does “Open source only” allow?",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lambda _app_id: "",
            lookup_screenshot_vdf_metadata=lambda _path: {},
            ask_mode="speed",
        )
        self.assertIn("MODEL LICENCES (bonsAI)", prompt)

    def test_build_system_prompt_includes_model_policy_tiers_explainer(self):
        """Chip / paraphrases about Model policy get tier + FOSS vs open-weight vs proprietary guidance."""

        def lookup_app_name(_app_id: str) -> str:
            return ""

        def lookup_vdf(_path: str) -> dict:
            return {}

        prompt = build_system_prompt(
            question="Explain the model policy tiers",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            ask_mode="speed",
        )
        self.assertIn("MODEL LICENCES (bonsAI)", prompt)
        self.assertIn("“Open source only”", prompt)
        self.assertIn("“Use models bonsAI does not know”, under Advanced", prompt)
        self.assertNotRegex(prompt, r"Tier [123]")
        self.assertIn("open-weight", prompt)
        self.assertIn("**only** about model policy", prompt)

    def test_build_system_prompt_model_policy_explainer_in_strategy_allows_normal_reply(self):
        def lookup_app_name(_app_id: str) -> str:
            return ""

        def lookup_vdf(_path: str) -> dict:
            return {}

        prompt = build_system_prompt(
            question="Explain the model policy tiers",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            ask_mode="strategy",
        )
        self.assertIn("MODEL LICENCES (bonsAI)", prompt)
        self.assertIn("```bonsai-strategy-branches```", prompt)
        self.assertIn("normal explanation", prompt)

    def test_append_deck_tdp_sysfs_grounding_noop(self):
        self.assertEqual(
            append_deck_tdp_sysfs_grounding("base", grounding_requested=False),
            "base",
        )

    def test_append_deck_tdp_sysfs_grounding_read_tdp(self):
        out = append_deck_tdp_sysfs_grounding("sys", read_tdp=True, cap_w=7, grounding_requested=True)
        self.assertTrue(out.startswith("sys"))
        self.assertIn("7W", out)
        self.assertIn("ON-DEVICE TDP", out)
        self.assertIn("usual voice", out)

    def test_append_deck_tdp_sysfs_grounding_tuning(self):
        out = append_deck_tdp_sysfs_grounding("sys", read_tdp=False, cap_w=12, grounding_requested=True)
        self.assertIn("12W", out)
        self.assertIn("baseline", out)

    def test_append_deck_tdp_sysfs_grounding_unavailable(self):
        out = append_deck_tdp_sysfs_grounding("sys", read_tdp=False, cap_w=None, grounding_requested=True)
        self.assertIn("could not be read", out)

    def test_user_asks_ollama_host_detects_latency_diagnose(self):
        self.assertTrue(user_asks_ollama_bonsai_host_or_latency("Diagnose a slow Ollama response"))

    def test_fps_wants_power_not_ollama_host(self):
        self.assertTrue(user_wants_power_or_performance_topic("What is my fps?"))
        self.assertFalse(user_asks_ollama_bonsai_host_or_latency("What is my fps?"))


if __name__ == "__main__":
    unittest.main()
